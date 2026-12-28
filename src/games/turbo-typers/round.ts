import { generateLines } from "#/domain/challenges/generate";
import { PHRASES } from "#/domain/challenges/phrases";
import { pick, type Random } from "#/domain/challenges/random";
import type { TypingSession } from "#/domain/typing/session";
import {
	FIRST_STEP,
	type Level,
	type Mode,
	nextStep,
} from "#/games/shared/difficulty";

export const LAPS = 3;
export const LAP_LINES = 3;
export const RELAXED_LINES = 6;

/** Each step up changes the speed or the number of cars, never both. */
export const STEPS = [
	{ wpm: 6, cars: 1, longest: 3, lineLength: 12 },
	{ wpm: 6, cars: 2, longest: 4, lineLength: 12 },
	{ wpm: 9, cars: 2, longest: 5, lineLength: 16 },
	{ wpm: 9, cars: 3, longest: 5, lineLength: 16 },
	{ wpm: 13, cars: 3, longest: 6, lineLength: 20 },
];
const RELAXED_STEP = 2;

/** Each of the other cars has its own pace, and drifts round it over time. */
const DRIVERS = [
	{ pace: 1, drift: 0.35, driftMs: 1900 },
	{ pace: 0.85, drift: 0.45, driftMs: 1300 },
	{ pace: 1.15, drift: 0.4, driftMs: 2600 },
];
/** In laps. This far ahead, a car drives at half its pace. */
const EASE_AHEAD = 0.06;
/** However far ahead, a car never drives slower than this share of its pace. */
const SLOWEST = 0.25;
/** In laps. This far behind, a car drives at twice its pace. */
const EASE_BEHIND = 0.05;
/** In laps. Where a car that joins later comes from, out of sight. */
const JOIN_BEHIND = 0.15;

const PHRASE_SHARE = 1 / 3;
/** Long enough to see the line go by and read what comes next. */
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
	/** Called when a lap after the first begins its short break. */
	onLap?: (lap: number) => void;
};

export type TurboRound = ReturnType<typeof createTurboRound>;

/**
 * The rules of Turbo Typers. Places on the road are in laps: 1.5 is halfway
 * round the second. Call `advance` on each frame.
 */
export function createTurboRound({
	session,
	mode,
	level = "easy",
	learned,
	weak,
	random,
	now,
	onLap,
}: RoundOptions) {
	const relaxed = mode === "relaxed";
	const laps = relaxed ? 1 : LAPS;
	const usedPhrases = new Set<string>();
	let step = relaxed ? RELAXED_STEP : FIRST_STEP[level];
	/** Laps done. */
	let done = 0;
	let made = 0;
	let lines = makeLines();
	/** Which of the lap's lines is being typed. */
	let current = 0;
	let typed = 0;
	let breakLeftMs = 0;
	let others = startCars();
	let drivenMs = 0;
	let lapCorrect = 0;
	let lapMistakes = 0;

	offerLine();

	session.on((event) => {
		if (event.type === "mistake") lapMistakes += 1;
		if (event.type === "correct") {
			lapCorrect += 1;
			typed = event.typed;
		}
		if (event.type !== "targetCompleted") return;
		current += 1;
		typed = 0;
		if (current < lines.length) offerLine();
		else endLap();
	});

	function makeLines() {
		const { longest, lineLength } = STEPS[step];
		const words = generateLines({
			kind: "words",
			keys: learned,
			focus: weak,
			lines: relaxed ? RELAXED_LINES : LAP_LINES,
			seed: Math.floor(random() * 1_000_000),
			wordLength: [2, longest],
			lineLength,
		});
		return words.map((line) => {
			const phrases = PHRASES.filter(
				(phrase) =>
					!usedPhrases.has(phrase) &&
					phrase.length <= lineLength &&
					[...phrase].every((char) => learned.includes(char)),
			);
			if (phrases.length === 0 || random() >= PHRASE_SHARE) return line;
			const phrase = pick(phrases, random);
			usedPhrases.add(phrase);
			return phrase;
		});
	}

	/** Cars that are already out keep their places. */
	function startCars(before: number[] = []) {
		const cars = relaxed ? 0 : STEPS[step].cars;
		return Array.from(
			{ length: cars },
			(_, index) => before[index] ?? done - (done > 0 ? JOIN_BEHIND : 0),
		);
	}

	function offerLine() {
		made += 1;
		session.addTarget({ id: String(made), text: lines[current] });
	}

	function endLap() {
		done += 1;
		breakLeftMs = BREAK_MS;
		if (done === laps) return;
		step = nextStep(step, lapCorrect, lapMistakes);
		lapCorrect = 0;
		lapMistakes = 0;
		current = 0;
		lines = makeLines();
		others = startCars(others);
		onLap?.(done + 1);
	}

	const lapLength = () => lines.join("").length;

	function getPlace() {
		if (done === laps) return laps;
		return (
			done + (lines.slice(0, current).join("").length + typed) / lapLength()
		);
	}

	/** Faster when it is behind the learner and slower when ahead, never still. */
	function paceFor(gap: number) {
		if (gap < 0) return 1 + (gap / EASE_BEHIND) ** 2;
		return Math.max(1 / (1 + (gap / EASE_AHEAD) ** 2), SLOWEST);
	}

	function driveOthers(ms: number) {
		const place = getPlace();
		// They set off with the learner.
		if (place === 0) return;
		drivenMs += ms;
		const lapsPerMs = (STEPS[step].wpm * 5) / 60_000 / lapLength();
		others = others.map((other, index) => {
			const { pace, drift, driftMs } = DRIVERS[index];
			const mood = 1 + drift * Math.sin(drivenMs / driftMs);
			return other + lapsPerMs * ms * pace * mood * paceFor(other - place);
		});
	}

	return {
		laps,

		/** Null between laps, and after the last. */
		getLine() {
			if (breakLeftMs > 0 || done === laps) return null;
			return { text: lines[current], typed, next: lines[current + 1] ?? null };
		},

		/** The first line of the next lap, during the break before it. */
		getComing: () => (breakLeftMs > 0 && done < laps ? lines[0] : null),

		getPlace,

		/** Where the other cars are. They may be past the last lap. */
		getOthers: (): readonly number[] => others,

		/** Moves the round on. Does nothing unless the session is running. */
		advance(ms: number) {
			if (session.getState().status !== "running") return;
			driveOthers(ms);
			if (breakLeftMs <= 0) return;
			breakLeftMs -= ms;
			if (breakLeftMs > 0) return;
			if (done === laps) session.finish(now());
			else offerLine();
		},
	};
}
