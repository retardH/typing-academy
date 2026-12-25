import { hasBlockedLetters } from "#/domain/challenges/blocked";
import { pick, type Random } from "#/domain/challenges/random";
import type { TypingSession } from "#/domain/typing/session";

export type Mode = "relaxed" | "adventure";
export type Level = "easy" | "medium" | "hard";

export type Balloon = {
	id: string;
	/** One key, as lessons write it. */
	char: string;
	/** Across the sky, from 0 on the left to 1 on the right. */
	x: number;
	/** From 0, just below the sky, to 1, just above it. */
	height: number;
};

export const WAVES = 5;
export const WAVE_SIZE = 8;
export const RELAXED_POPS = 30;
export const RELAXED_BALLOONS = 3;

/** Each step up changes the speed or the number of balloons, never both. */
export const STEPS = [
	{ crossMs: 12_000, balloons: 3 },
	{ crossMs: 12_000, balloons: 4 },
	{ crossMs: 9_000, balloons: 4 },
	{ crossMs: 9_000, balloons: 6 },
	{ crossMs: 6_000, balloons: 6 },
];

/** Where an adventure starts in `STEPS`. It moves on from there as usual. */
export const FIRST_STEP: Record<Level, number> = {
	easy: 0,
	medium: 2,
	hard: 4,
};

/** How high a balloon is once its letter can be read. */
export const READABLE_HEIGHT = 0.14;

const RELAXED_HEIGHT = 0.55;
const RELAXED_PLACES = [0.2, 0.5, 0.8];
const ADVENTURE_PLACES = [0, 1, 2, 3, 4, 5].map((place) => (place + 0.5) / 6);
const NEXT_BALLOON_MS = 1200;
const NEXT_RELAXED_MS = 400;
/** Long enough to see the last balloon pop and read which wave is next. */
const WAVE_BREAK_MS = 1500;
const STEP_UP_ACCURACY = 0.95;
const STEP_DOWN_ACCURACY = 0.8;
const WEAK_SHARE = 1 / 3;

type RoundOptions = {
	/** Should ignore case. The round adds the targets and ends the session. */
	session: TypingSession;
	mode: Mode;
	/** For adventures only. */
	level?: Level;
	/** Every key the learner has reached. Space is left out. */
	learned: string;
	/** Learned keys that are often missed. */
	weak: string;
	random: Random;
	now: () => number;
	/** Called when a wave after the first begins its short break. */
	onWave?: (wave: number) => void;
};

export type BalloonRound = ReturnType<typeof createBalloonRound>;

/** The rules of Balloon Pop. Call `advance` on each frame. */
export function createBalloonRound({
	session,
	mode,
	level = "easy",
	learned,
	weak,
	random,
	now,
	onWave,
}: RoundOptions) {
	const letters = [...learned].filter((key) => key !== " ");
	if (letters.length === 0) throw new Error("A round needs at least one key");
	const weakLetters = letters.filter((key) => weak.includes(key));
	const relaxed = mode === "relaxed";
	const places = relaxed ? RELAXED_PLACES : ADVENTURE_PLACES;

	const balloons = new Map<string, Balloon>();
	let made = 0;
	let wave = 1;
	let step = FIRST_STEP[level];
	/** Balloons still to come in this wave, or in a relaxed round. */
	let toMake = relaxed ? RELAXED_POPS : WAVE_SIZE;
	let sinceLastMs = Number.POSITIVE_INFINITY;
	let breakLeftMs = 0;
	let waveCorrect = 0;
	let waveMistakes = 0;

	session.on((event) => {
		if (event.type === "correct") waveCorrect += 1;
		if (event.type === "mistake") waveMistakes += 1;
		if (event.type !== "targetCompleted") return;
		balloons.delete(event.targetId);
		if (balloons.size === 0 && toMake === 0) endWave();
	});

	function endWave() {
		breakLeftMs = WAVE_BREAK_MS;
		if (isLastWave()) return;
		const score = waveCorrect / (waveCorrect + waveMistakes);
		if (score >= STEP_UP_ACCURACY) step = Math.min(step + 1, STEPS.length - 1);
		if (score < STEP_DOWN_ACCURACY) step = Math.max(step - 1, 0);
		wave += 1;
		toMake = WAVE_SIZE;
		waveCorrect = 0;
		waveMistakes = 0;
		sinceLastMs = Number.POSITIVE_INFINITY;
		onWave?.(wave);
	}

	const isLastWave = () => relaxed || wave === WAVES;
	const isOver = () => toMake === 0 && balloons.size === 0;

	function mostBalloons() {
		if (relaxed) return RELAXED_BALLOONS;
		// With only F and J, more than three would be a wall of repeats.
		return Math.min(STEPS[step].balloons, letters.length + 1);
	}

	function makeBalloon() {
		const taken = [...balloons.values()].map(({ x }) => x);
		const x = pick(
			places.filter((place) => !taken.includes(place)),
			random,
		);
		made += 1;
		const balloon: Balloon = {
			id: String(made),
			char: pickLetter(x),
			x,
			height: relaxed ? RELAXED_HEIGHT : 0,
		};
		balloons.set(balloon.id, balloon);
		toMake -= 1;
		sinceLastMs = 0;
		if (relaxed) aimAt(balloon);
	}

	function pickLetter(x: number) {
		const shown = [...balloons.values()];
		// The balloons can be read as a word, from left to right.
		const isKind = (char: string) =>
			!hasBlockedLetters(
				[...shown, { char, x }]
					.sort((a, b) => a.x - b.x)
					.map((balloon) => balloon.char)
					.join(""),
			);
		const kind = letters.filter(isKind);
		const fresh = kind.filter(
			(char) => !shown.some((balloon) => balloon.char === char),
		);
		const freshWeak = fresh.filter((char) => weakLetters.includes(char));
		if (freshWeak.length > 0 && random() < WEAK_SHARE)
			return pick(freshWeak, random);
		const best = fresh.length > 0 ? fresh : kind;
		return pick(best.length > 0 ? best : letters, random);
	}

	function aimAt({ id, char, height }: Balloon) {
		session.addTarget({ id, text: char, priority: height });
	}

	function rise(ms: number) {
		for (const balloon of balloons.values()) {
			const before = balloon.height;
			balloon.height += ms / STEPS[step].crossMs;
			if (balloon.height >= 1) {
				// It comes back from below, and can be read again soon.
				session.removeTarget(balloon.id);
				balloon.height = 0;
			} else if (before < READABLE_HEIGHT) {
				if (balloon.height >= READABLE_HEIGHT) aimAt(balloon);
			} else {
				session.setPriority(balloon.id, balloon.height);
			}
		}
	}

	return {
		mode,

		getBalloons(): readonly Readonly<Balloon>[] {
			return [...balloons.values()];
		},

		/** Moves the round on. Does nothing unless the session is running. */
		advance(ms: number) {
			if (session.getState().status !== "running") return;
			if (breakLeftMs > 0) {
				breakLeftMs -= ms;
				if (breakLeftMs <= 0 && isOver()) session.finish(now());
				return;
			}
			if (!relaxed) rise(ms);
			sinceLastMs += ms;
			const isDue =
				balloons.size === 0 ||
				sinceLastMs >= (relaxed ? NEXT_RELAXED_MS : NEXT_BALLOON_MS);
			if (toMake > 0 && isDue && balloons.size < mostBalloons()) makeBalloon();
		},
	};
}
