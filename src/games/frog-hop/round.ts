import { pickPattern } from "#/domain/challenges/pattern";
import type { Random } from "#/domain/challenges/random";
import type { TypingSession } from "#/domain/typing/session";
import {
	FIRST_STEP,
	type Level,
	type Mode,
	nextStep,
} from "#/games/shared/difficulty";

export type Pad = {
	/** Empty for the one the frog starts on. */
	letter: string;
	/** A leaf can sink. A flower ends a wave, and never sinks. */
	kind: "leaf" | "flower";
	/** The first of a short pattern, a little further from the one before. */
	startsPattern: boolean;
};

export const WAVES = 5;
export const WAVE_SIZE = 16;
export const RELAXED_HOPS = 40;

/**
 * Each step up changes the speed or the number in view, never both. `sinkMs`
 * is how long a leaf holds the frog.
 */
export const STEPS = [
	{ sinkMs: 5000, shown: 3, longest: 2 },
	{ sinkMs: 3500, shown: 3, longest: 2 },
	{ sinkMs: 3500, shown: 4, longest: 3 },
	{ sinkMs: 2500, shown: 4, longest: 3 },
	{ sinkMs: 2500, shown: 5, longest: 3 },
];
const RELAXED_STEP = 2;

/** How long the frog is in the water. It can hop on from there at any time. */
export const SWIM_MS = 1200;
/** Time to see the last hop. */
const END_MS = 1200;
/** As many letters as the longest blocked word. */
const READ_TOGETHER = 7;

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
	/** Called when the frog reaches the flower that starts a new wave. */
	onWave?: (wave: number) => void;
	onSplash?: () => void;
};

export type FrogRound = ReturnType<typeof createFrogRound>;

/** The rules of Frog Hop. Call `advance` on each frame. */
export function createFrogRound({
	session,
	mode,
	level = "easy",
	learned,
	weak,
	random,
	now,
	onWave,
	onSplash,
}: RoundOptions) {
	const relaxed = mode === "relaxed";
	const pads: Pad[] = [{ letter: "", kind: "flower", startsPattern: false }];
	let place = 0;
	let wave = 1;
	let step = relaxed ? RELAXED_STEP : FIRST_STEP[level];
	let stoodMs = 0;
	let swimLeftMs = 0;
	/** A leaf sinks once. After that it holds for as long as it takes. */
	let hasSunk = false;
	let endLeftMs = END_MS;
	let waveCorrect = 0;
	let waveMistakes = 0;

	session.on((event) => {
		if (event.type === "correct") waveCorrect += 1;
		if (event.type === "mistake") waveMistakes += 1;
		if (event.type === "targetCompleted") hop();
	});

	addPads();
	offerNext();

	function addPads() {
		const end = pads.length + (relaxed ? RELAXED_HOPS : WAVE_SIZE);
		while (pads.length < end) {
			const pattern = pickPattern({
				keys: learned,
				weak,
				longest: STEPS[step].longest,
				previous: pads
					.slice(-READ_TOGETHER)
					.map(({ letter }) => letter)
					.join(""),
				random,
			});
			for (const [index, letter] of [...pattern].entries()) {
				if (pads.length === end) break;
				pads.push({
					letter,
					kind: pads.length === end - 1 ? "flower" : "leaf",
					startsPattern: index === 0,
				});
			}
		}
	}

	/** Only the next pad can be typed, so there is always one right key. */
	function offerNext() {
		const next = pads[place + 1];
		if (next) session.addTarget({ id: String(place + 1), text: next.letter });
	}

	function hop() {
		place += 1;
		stoodMs = 0;
		swimLeftMs = 0;
		hasSunk = false;
		if (place === pads.length - 1 && !relaxed && wave < WAVES) {
			step = nextStep(step, waveCorrect, waveMistakes);
			wave += 1;
			waveCorrect = 0;
			waveMistakes = 0;
			addPads();
			onWave?.(wave);
		}
		offerNext();
	}

	return {
		/** All pads so far, with the first one first. */
		getPads(): readonly Readonly<Pad>[] {
			return pads;
		},

		/** Which pad the frog is on. */
		getPlace: () => place,

		/** How many pads ahead to show. */
		getShown: () => STEPS[step].shown,

		/** How far the frog's pad has sunk, from 0 to 1. */
		getSunk: () => {
			if (swimLeftMs > 0) return 1;
			return hasSunk ? 0 : Math.min(stoodMs / STEPS[step].sinkMs, 1);
		},

		isSwimming: () => swimLeftMs > 0,

		/** Moves the round on. Does nothing unless the session is running. */
		advance(ms: number) {
			if (session.getState().status !== "running") return;
			if (place === pads.length - 1) {
				endLeftMs -= ms;
				if (endLeftMs <= 0) session.finish(now());
				return;
			}
			if (swimLeftMs > 0) {
				swimLeftMs = Math.max(swimLeftMs - ms, 0);
				return;
			}
			if (relaxed || hasSunk || pads[place].kind === "flower") return;
			stoodMs += ms;
			if (stoodMs < STEPS[step].sinkMs) return;
			hasSunk = true;
			swimLeftMs = SWIM_MS;
			onSplash?.();
		},
	};
}
