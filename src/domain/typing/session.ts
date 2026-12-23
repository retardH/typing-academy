/** Longest gap between keys that counts as typing time. */
export const MAX_GAP_MS = 5000;

export type Target = {
	id: string;
	text: string;
	/** Higher wins when several targets match the same key. Defaults to 0. */
	priority?: number;
};

export type TypingEvent =
	| { type: "started" }
	| { type: "correct"; targetId: string; char: string; typed: number }
	/** `expected` is null when several different keys would have been right. */
	| { type: "mistake"; char: string; expected: string | null }
	| { type: "targetLocked"; targetId: string }
	| { type: "targetReleased"; targetId: string }
	| { type: "targetCompleted"; targetId: string }
	| { type: "targetRemoved"; targetId: string }
	| { type: "paused" }
	| { type: "resumed" }
	| { type: "finished"; result: SessionResult };

/**
 * For each expected key, in order: was it right on the first try?
 * Counting first tries stops one burst of wrong keys from swamping the history.
 */
export type KeyAttempts = Record<string, boolean[]>;

export type SessionResult = {
	correct: number;
	mistakes: number;
	completedTargets: number;
	activeMs: number;
	keyAttempts: KeyAttempts;
};

export type SessionStatus = "ready" | "running" | "paused" | "finished";

export type TypingSession = ReturnType<typeof createTypingSession>;

type ActiveTarget = {
	id: string;
	text: string;
	priority: number;
	typed: number;
};

type Options = {
	/** Treat "F" and "f" as the same key. */
	ignoreCase?: boolean;
};

export function createTypingSession({ ignoreCase = false }: Options = {}) {
	// A Map keeps insertion order, which breaks priority ties in favour of the oldest.
	const targets = new Map<string, ActiveTarget>();
	const listeners = new Set<(event: TypingEvent) => void>();
	const queue: TypingEvent[] = [];
	const keyAttempts = new Map<string, boolean[]>();

	let status: SessionStatus = "ready";
	let lockedId: string | null = null;
	let missedChar: string | null = null;
	let correct = 0;
	let mistakes = 0;
	let completedTargets = 0;
	let result: SessionResult | null = null;
	let emitting = false;

	let activeMs = 0;
	/** Null until the first key. */
	let clockFrom: number | null = null;
	let gapLeft = MAX_GAP_MS;

	const normalize = (char: string) => (ignoreCase ? char.toLowerCase() : char);
	const nextChar = (target: ActiveTarget) =>
		normalize(target.text[target.typed]);

	// Queued, so a listener that adds a target or finishes the session
	// cannot make other listeners see events out of order.
	function emit(...events: TypingEvent[]) {
		queue.push(...events);
		if (emitting) return;
		emitting = true;
		try {
			for (let next = queue.shift(); next; next = queue.shift()) {
				for (const listener of [...listeners]) listener(next);
			}
		} finally {
			emitting = false;
		}
	}

	function countTimeUntil(atMs: number) {
		if (clockFrom === null) return;
		const elapsed = Math.min(Math.max(0, atMs - clockFrom), gapLeft);
		activeMs += elapsed;
		gapLeft -= elapsed;
		clockFrom = atMs;
	}

	function candidates(): ActiveTarget[] {
		const locked = lockedId === null ? undefined : targets.get(lockedId);
		return locked ? [locked] : [...targets.values()];
	}

	function recordAttempt(char: string) {
		const attempts = keyAttempts.get(char) ?? [];
		attempts.push(missedChar !== char);
		keyAttempts.set(char, attempts);
	}

	return {
		on(listener: (event: TypingEvent) => void) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},

		getState() {
			return {
				status,
				lockedId,
				correct,
				mistakes,
				targets: [...targets.values()].map((target) => ({ ...target })),
			};
		},

		addTarget({ id, text, priority = 0 }: Target) {
			if (status === "finished") return;
			if (text === "") throw new Error(`Target "${id}" has no text`);
			if (targets.has(id)) throw new Error(`Target "${id}" already exists`);
			targets.set(id, { id, text, priority, typed: 0 });
		},

		removeTarget(id: string) {
			if (status === "finished" || !targets.delete(id)) return;
			if (lockedId === id) lockedId = null;
			emit({ type: "targetRemoved", targetId: id });
		},

		setPriority(id: string, priority: number) {
			const target = targets.get(id);
			if (target) target.priority = priority;
		},

		/** Accept keys. The clock itself waits for the first key. */
		start() {
			if (status !== "ready") return;
			status = "running";
			emit({ type: "started" });
		},

		press(char: string, atMs: number) {
			if (status !== "running" || char.length !== 1) return;
			const options = candidates();
			if (options.length === 0) return;

			if (clockFrom === null) clockFrom = atMs;
			countTimeUntil(atMs);
			gapLeft = MAX_GAP_MS;

			const key = normalize(char);
			const expectedChars = new Set(options.map(nextChar));
			const expected = expectedChars.size === 1 ? [...expectedChars][0] : null;

			let match: ActiveTarget | undefined;
			for (const option of options) {
				if (nextChar(option) !== key) continue;
				if (!match || option.priority > match.priority) match = option;
			}

			if (!match) {
				mistakes += 1;
				if (expected !== null) missedChar = expected;
				emit({ type: "mistake", char, expected });
				return;
			}

			correct += 1;
			match.typed += 1;
			// With several possible keys only successes could be recorded,
			// which would hide weak keys, so those presses are left out.
			if (expected !== null) recordAttempt(key);
			missedChar = null;

			const { id: targetId, typed } = match;
			const completed = typed === match.text.length;
			const newlyLocked = !completed && lockedId === null;
			if (completed) {
				targets.delete(targetId);
				lockedId = null;
				completedTargets += 1;
			} else {
				lockedId = targetId;
			}

			const events: TypingEvent[] = [
				{ type: "correct", targetId, char, typed },
			];
			if (newlyLocked) events.push({ type: "targetLocked", targetId });
			if (completed) events.push({ type: "targetCompleted", targetId });
			emit(...events);
		},

		/** Let go of the locked target. Its text starts again from the beginning. */
		release() {
			const locked = lockedId === null ? undefined : targets.get(lockedId);
			if (status !== "running" || !locked) return;
			locked.typed = 0;
			lockedId = null;
			missedChar = null;
			emit({ type: "targetReleased", targetId: locked.id });
		},

		pause(atMs: number) {
			if (status !== "running") return;
			countTimeUntil(atMs);
			status = "paused";
			emit({ type: "paused" });
		},

		resume(atMs: number) {
			if (status !== "paused") return;
			if (clockFrom !== null) clockFrom = atMs;
			status = "running";
			emit({ type: "resumed" });
		},

		finish(atMs: number): SessionResult {
			if (result) return result;
			if (status === "running") countTimeUntil(atMs);
			status = "finished";
			result = {
				correct,
				mistakes,
				completedTargets,
				activeMs,
				keyAttempts: Object.fromEntries(keyAttempts),
			};
			emit({ type: "finished", result });
			return result;
		},
	};
}
