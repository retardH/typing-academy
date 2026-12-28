import { expect, test, vi } from "vitest";
import { hasBlockedLetters } from "#/domain/challenges/blocked";
import { createRandom } from "#/domain/challenges/random";
import { lessons } from "#/domain/curriculum/lessons";
import { createTypingSession } from "#/domain/typing/session";
import { FIRST_STEP, type Level, type Mode } from "#/games/shared/difficulty";
import {
	createFrogRound,
	RELAXED_HOPS,
	STEPS,
	SWIM_MS,
	WAVE_SIZE,
	WAVES,
} from "./round";

const FRAME = 50;

function play({
	mode = "adventure" as Mode,
	level = undefined as Level | undefined,
	learned = lessons[16].keys,
	seed = 1,
} = {}) {
	let time = 0;
	const session = createTypingSession({ ignoreCase: true });
	const onWave = vi.fn();
	const onSplash = vi.fn();
	const round = createFrogRound({
		session,
		mode,
		level,
		learned,
		weak: "",
		random: createRandom(seed),
		now: () => time,
		onWave,
		onSplash,
	});
	const wait = (ms: number) => {
		for (let left = ms; left > 0; left -= FRAME) {
			time += FRAME;
			round.advance(FRAME);
		}
	};
	const status = () => session.getState().status;
	const hop = (times = 1) => {
		for (let i = 0; i < times; i += 1)
			session.press(round.getPads()[round.getPlace() + 1].letter, time);
	};
	session.start();
	return { session, round, wait, status, hop, onWave, onSplash };
}

test("every right key hops at once, however fast they come", () => {
	const { round, hop } = play();
	hop();
	expect(round.getPlace()).toBe(1);
	hop(10);
	expect(round.getPlace()).toBe(11);
});

test("a wrong key leaves the frog where it is, and is recorded", () => {
	const { round, session, hop } = play();
	const { letter } = round.getPads()[1];
	session.press("1", 0);
	expect(round.getPlace()).toBe(0);
	hop();
	expect(session.finish(0).keyAttempts[letter]).toEqual([false]);
});

test("an adventure is five waves, each ending on a flower", () => {
	const { round, hop, wait, status, session, onWave, onSplash } = play();
	hop(WAVES * WAVE_SIZE);
	expect(status()).toBe("running");
	wait(2000);
	expect(status()).toBe("finished");
	expect(session.finish(0).completedTargets).toBe(WAVES * WAVE_SIZE);
	expect(onWave.mock.calls).toEqual([[2], [3], [4], [5]]);
	expect(onSplash).not.toHaveBeenCalled();
	const flowers = [...round.getPads().entries()]
		.filter(([, { kind }]) => kind === "flower")
		.map(([index]) => index);
	expect(flowers).toEqual([0, 16, 32, 48, 64, 80]);
});

test("a leaf sinks once, then holds the frog for as long as it takes", () => {
	const { round, hop, wait, onSplash } = play();
	hop();
	wait(STEPS[0].sinkMs / 2);
	expect(round.getSunk()).toBeCloseTo(0.5);
	wait(STEPS[0].sinkMs / 2);
	expect(round.isSwimming()).toBe(true);
	wait(SWIM_MS);
	expect(round.isSwimming()).toBe(false);
	expect(round.getSunk()).toBe(0);
	wait(60_000);
	expect(onSplash).toHaveBeenCalledTimes(1);
	expect(round.getPlace()).toBe(1);
});

test("the frog can hop straight out of the water onto a fresh leaf", () => {
	const { round, hop, wait } = play();
	hop();
	wait(STEPS[0].sinkMs);
	expect(round.isSwimming()).toBe(true);
	hop();
	expect(round.getPlace()).toBe(2);
	expect(round.isSwimming()).toBe(false);
	expect(round.getSunk()).toBe(0);
});

test("flowers never sink", () => {
	const { round, hop, wait, onSplash } = play();
	wait(60_000);
	hop(WAVE_SIZE);
	wait(60_000);
	expect(round.getSunk()).toBe(0);
	expect(onSplash).not.toHaveBeenCalled();
});

test("nothing sinks in a relaxed round", () => {
	const { round, hop, wait, status, onSplash } = play({ mode: "relaxed" });
	hop();
	wait(120_000);
	expect(round.getSunk()).toBe(0);
	hop(RELAXED_HOPS - 1);
	wait(2000);
	expect(status()).toBe("finished");
	expect(onSplash).not.toHaveBeenCalled();
});

test("nothing sinks while the game is paused", () => {
	const { round, session, hop, wait } = play();
	hop();
	wait(1000);
	const before = round.getSunk();
	session.pause(0);
	wait(60_000);
	expect(round.getSunk()).toBe(before);
});

test.each<Level>([
	"easy",
	"medium",
	"hard",
])("%s starts at its own step", (level) => {
	const { round } = play({ level });
	expect(round.getShown()).toBe(STEPS[FIRST_STEP[level]].shown);
});

test("one step changes the speed or the number in view, never both", () => {
	for (const [index, step] of STEPS.slice(1).entries()) {
		const before = STEPS[index];
		const changes = [
			step.sinkMs !== before.sinkMs,
			step.shown !== before.shown,
		];
		expect(changes.filter(Boolean)).toHaveLength(1);
		expect(step.longest).toBeGreaterThanOrEqual(before.longest);
	}
});

test("it uses only learned keys and never spells a blocked word", () => {
	for (const { keys } of lessons.slice(1))
		for (let seed = 0; seed < 10; seed += 1) {
			const { round, hop } = play({ learned: keys, level: "hard", seed });
			hop(WAVES * WAVE_SIZE);
			const letters = round.getPads().map(({ letter }) => letter);
			expect(letters).toHaveLength(WAVES * WAVE_SIZE + 1);
			for (const letter of letters.slice(1)) {
				expect(letter).not.toBe(" ");
				expect(keys).toContain(letter);
			}
			expect(hasBlockedLetters(letters.join(""))).toBe(false);
		}
});
