import { pick, type Random } from "#/domain/challenges/random";
import { pickSingle } from "#/domain/challenges/single";
import type { TypingSession } from "#/domain/typing/session";
import {
	FIRST_STEP,
	type Level,
	type Mode,
	nextStep,
} from "#/games/shared/difficulty";

export type Thing = {
	id: string;
	/** A rock bumps the ship. An energy cell mends it. The robot waits. */
	kind: "rock" | "cell" | "robot";
	text: string;
	/** Above the ship, level with it, or below it. */
	lane: -1 | 0 | 1;
	/** From 0, just out of sight, to 1, at the ship. */
	progress: number;
};

export const WAVES = 4;
export const WAVE_SIZE = 6;
export const RELAXED_WORDS = 12;
export const MAX_SHIELDS = 3;

/**
 * Each step up changes the speed or the number of words, never both. `crossMs`
 * is how long a word can be typed for.
 */
export const STEPS = [
	{ crossMs: 20_000, words: 1, longest: 3 },
	{ crossMs: 20_000, words: 2, longest: 4 },
	{ crossMs: 16_000, words: 2, longest: 5 },
	{ crossMs: 16_000, words: 3, longest: 5 },
	{ crossMs: 12_000, words: 3, longest: 6 },
];

/** How far a thing has come once its whole word can be read. */
export const READABLE = 0.23;
/** Where things wait that never reach the ship. */
export const WAITING = 0.5;
/** Things hurry into view, so that nobody stares at an empty sky. */
const ENTER_MS = 1200;
/** With no shields left, the ship and everything else slows down for this. */
export const SLOW_MS = 4000;
const SLOW_SPEED = 0.4;

const LANES = [-1, 0, 1] as const;
const RELAXED_LONGEST = 5;
const ROBOT_LONGEST = 6;
const RECENT = 8;
const NEXT_WORD_MS = 400;
/** Long enough to see the last one go and read what comes next. */
const BREAK_MS = 1500;

type RoundOptions = {
	/** Should ignore case. The round adds the targets and ends the session. */
	session: TypingSession;
	mode: Mode;
	/** For adventures only. */
	level?: Level;
	/** Every key the learner has reached. */
	learned: string;
	/** Learned keys that are often missed. */
	weak: string;
	random: Random;
	now: () => number;
	/** Called when a wave after the first begins its short break. */
	onWave?: (wave: number) => void;
	/** Called when the robot is on its way, and again when it is safe. */
	onRobot?: (robot: "coming" | "safe") => void;
	/** Called when the number of shields changes, or a rock hits without any. */
	onShields?: (shields: number, bumped: boolean) => void;
};

export type RescueRound = ReturnType<typeof createRescueRound>;

/** The rules of Cosmic Rescue. Call `advance` on each frame. */
export function createRescueRound({
	session,
	mode,
	level = "easy",
	learned,
	weak,
	random,
	now,
	onWave,
	onRobot,
	onShields,
}: RoundOptions) {
	const relaxed = mode === "relaxed";
	const things = new Map<string, Thing>();
	const recent: string[] = [];
	let made = 0;
	let wave = 1;
	let step = FIRST_STEP[level];
	/** The robot comes after the last wave, and ends the round. */
	let stage: "words" | "robot" | "over" = "words";
	/** Words still to come in this wave, or in a relaxed round. */
	let toMake = relaxed ? RELAXED_WORDS : WAVE_SIZE;
	/** Which of a wave's words is the energy cell. */
	let cellAt = pickCell();
	let sinceLastMs = Number.POSITIVE_INFINITY;
	let breakLeftMs = 0;
	let slowLeftMs = 0;
	let shields = MAX_SHIELDS;
	let waveCorrect = 0;
	let waveMistakes = 0;

	session.on((event) => {
		if (event.type === "correct") waveCorrect += 1;
		if (event.type === "mistake") waveMistakes += 1;
		if (event.type !== "targetCompleted") return;
		const thing = things.get(event.targetId);
		if (!thing) return;
		things.delete(thing.id);
		setShields(thing.kind === "cell" ? MAX_SHIELDS : shields + 1);
		endWaveIfDone();
	});

	/** Never the first, when there is nothing to mend yet. */
	function pickCell() {
		return 1 + Math.floor(random() * (WAVE_SIZE - 1));
	}

	function setShields(value: number, bumped = false) {
		const next = Math.min(Math.max(value, 0), MAX_SHIELDS);
		if (next === shields && !bumped) return;
		shields = next;
		onShields?.(shields, bumped);
	}

	function endWaveIfDone() {
		if (toMake > 0 || things.size > 0) return;
		breakLeftMs = BREAK_MS;
		sinceLastMs = Number.POSITIVE_INFINITY;
		if (stage === "robot") {
			stage = "over";
			onRobot?.("safe");
		} else if (relaxed || wave === WAVES) {
			stage = "robot";
			toMake = 1;
			onRobot?.("coming");
		} else {
			step = nextStep(step, waveCorrect, waveMistakes);
			wave += 1;
			toMake = WAVE_SIZE;
			cellAt = pickCell();
			waveCorrect = 0;
			waveMistakes = 0;
			onWave?.(wave);
		}
	}

	function makeThing() {
		const shown = [...things.values()];
		const isRobot = stage === "robot";
		const isCell = !relaxed && !isRobot && WAVE_SIZE - toMake === cellAt;
		const longest = relaxed ? RELAXED_LONGEST : STEPS[step].longest;
		const text = pickSingle({
			keys: learned,
			weak,
			longest: isRobot ? ROBOT_LONGEST : longest,
			shown: shown.map((thing) => thing.text),
			recent,
			random,
		});
		recent.push(text);
		if (recent.length > RECENT) recent.shift();
		made += 1;
		toMake -= 1;
		sinceLastMs = 0;
		const id = String(made);
		const lanes = LANES.filter(
			(lane) => !shown.some((thing) => thing.lane === lane),
		);
		things.set(id, {
			id,
			kind: isRobot ? "robot" : isCell ? "cell" : "rock",
			text,
			lane: isRobot ? 0 : pick(lanes, random),
			progress: 0,
		});
	}

	function fly(ms: number) {
		for (const thing of things.values()) {
			const before = thing.progress;
			if (before < READABLE) {
				thing.progress = Math.min(
					before + (ms / ENTER_MS) * READABLE,
					READABLE,
				);
				if (thing.progress === READABLE)
					session.addTarget({ id: thing.id, text: thing.text });
				continue;
			}
			thing.progress += (ms / STEPS[step].crossMs) * (1 - READABLE);
			if (relaxed || thing.kind === "robot")
				thing.progress = Math.min(thing.progress, WAITING);
			session.setPriority(thing.id, thing.progress);
			if (thing.progress >= 1) arrive(thing);
		}
	}

	function arrive({ id, kind }: Thing) {
		things.delete(id);
		session.removeTarget(id);
		// An energy cell floats past at no cost.
		if (kind === "rock") {
			setShields(shields - 1, true);
			if (shields === 0) slowLeftMs = SLOW_MS;
		}
		endWaveIfDone();
	}

	return {
		getThings(): readonly Readonly<Thing>[] {
			return [...things.values()];
		},

		getShields: () => shields,

		isSlow: () => slowLeftMs > 0,

		/** Moves the round on. Does nothing unless the session is running. */
		advance(ms: number) {
			if (session.getState().status !== "running") return;
			if (breakLeftMs > 0) {
				breakLeftMs -= ms;
				if (breakLeftMs <= 0 && stage === "over") session.finish(now());
				return;
			}
			const speed = slowLeftMs > 0 ? SLOW_SPEED : 1;
			slowLeftMs = Math.max(slowLeftMs - ms, 0);
			fly(ms * speed);
			// The last one may just have arrived.
			if (breakLeftMs > 0) return;
			sinceLastMs += ms * speed;
			const { crossMs, words } = STEPS[step];
			const isDue =
				things.size === 0
					? sinceLastMs >= NEXT_WORD_MS
					: !relaxed && things.size < words && sinceLastMs >= crossMs / words;
			if (toMake > 0 && isDue) makeThing();
		},
	};
}
