import { expect, test, vi } from "vitest";
import { createRandom } from "#/domain/challenges/random";
import { lessons } from "#/domain/curriculum/lessons";
import { createTypingSession } from "#/domain/typing/session";
import { FIRST_STEP, type Level, type Mode } from "#/games/shared/difficulty";
import {
	createRescueRound,
	MAX_SHIELDS,
	READABLE,
	RELAXED_WORDS,
	SLOW_MS,
	STEPS,
	WAITING,
	WAVE_SIZE,
	WAVES,
} from "./round";

const FRAME = 50;
const ALL_KEYS = lessons[16].keys;

function play({
	mode = "adventure" as Mode,
	level = undefined as Level | undefined,
	learned = ALL_KEYS,
	seed = 1,
} = {}) {
	let time = 0;
	const session = createTypingSession({ ignoreCase: true });
	const onWave = vi.fn();
	const onRobot = vi.fn();
	const onShields = vi.fn();
	const round = createRescueRound({
		session,
		mode,
		level,
		learned,
		weak: "",
		random: createRandom(seed),
		now: () => time,
		onWave,
		onRobot,
		onShields,
	});
	const wait = (ms: number) => {
		for (let left = ms; left > 0; left -= FRAME) {
			time += FRAME;
			round.advance(FRAME);
		}
	};
	const until = (isDone: () => boolean) => {
		for (let i = 0; i < 20_000 && !isDone(); i += 1) wait(FRAME);
		expect(isDone()).toBe(true);
	};
	const status = () => session.getState().status;
	const targets = () => session.getState().targets;
	const type = (text: string) => {
		for (const char of text) session.press(char, time);
	};
	/** Types the first word that can be typed, and returns what it was. */
	const clear = () => {
		until(() => targets().length > 0);
		const thing = round.getThings().find(({ id }) => id === targets()[0].id);
		type(targets()[0].text);
		return thing;
	};
	/** Lets things fly past until a rock hits, and says how many shields are left. */
	const bump = () => {
		const calls = onShields.mock.calls.length;
		until(() => onShields.mock.calls.length > calls);
		return round.getShields();
	};
	session.start();
	return {
		session,
		round,
		wait,
		until,
		status,
		targets,
		type,
		clear,
		bump,
		onWave,
		onRobot,
		onShields,
	};
}

test("an adventure is four waves and then a robot", () => {
	const { clear, status, until, session, onWave, onRobot } = play();
	for (let i = 0; i < WAVES * WAVE_SIZE; i += 1) {
		expect(onRobot).not.toHaveBeenCalled();
		expect(clear()?.kind).not.toBe("robot");
	}
	expect(onRobot.mock.calls).toEqual([["coming"]]);
	expect(clear()?.kind).toBe("robot");
	expect(onRobot.mock.calls).toEqual([["coming"], ["safe"]]);
	expect(status()).toBe("running");
	until(() => status() === "finished");
	expect(session.finish(0).completedTargets).toBe(WAVES * WAVE_SIZE + 1);
	expect(onWave.mock.calls).toEqual([[2], [3], [4]]);
});

test("a relaxed round shows one word at a time, and it waits", () => {
	const { round, clear, wait, until, status, onShields } = play({
		mode: "relaxed",
	});
	wait(120_000);
	expect(round.getThings()).toHaveLength(1);
	expect(round.getThings()[0].progress).toBe(WAITING);
	for (let i = 0; i < RELAXED_WORDS; i += 1) expect(clear()?.kind).toBe("rock");
	expect(clear()?.kind).toBe("robot");
	until(() => status() === "finished");
	expect(onShields).not.toHaveBeenCalled();
});

test("waves pass without typing, and then the robot waits", () => {
	const { round, until, wait, status, session } = play();
	until(() => round.getThings()[0]?.kind === "robot");
	wait(120_000);
	expect(round.getThings()).toHaveLength(1);
	expect(status()).toBe("running");
	expect(session.getState().mistakes).toBe(0);
});

test("a rock takes a shield, and a finished word gives one back", () => {
	const { round, bump, clear } = play();
	expect(bump()).toBe(MAX_SHIELDS - 1);
	clear();
	expect(round.getShields()).toBe(MAX_SHIELDS);
	clear();
	expect(round.getShields()).toBe(MAX_SHIELDS);
});

test("with no shields left everything slows for a moment, and play goes on", () => {
	const { round, bump, wait, until, status } = play({ seed: 3 });
	while (round.getShields() > 0) bump();
	expect(round.isSlow()).toBe(true);
	wait(SLOW_MS);
	expect(round.isSlow()).toBe(false);
	expect(status()).toBe("running");
	until(() => round.getThings().length > 0);
});

test("an energy cell mends every shield, and costs nothing if missed", () => {
	for (let seed = 0; seed < 10; seed += 1) {
		const missed = play({ seed });
		missed.until(() => missed.round.getThings()[0]?.kind === "cell");
		const [cell] = missed.round.getThings();
		const before = missed.round.getShields();
		expect(before).toBeLessThan(MAX_SHIELDS);
		missed.until(() => !missed.round.getThings().some((t) => t.id === cell.id));
		expect(missed.round.getShields()).toBe(before);

		const caught = play({ seed });
		caught.until(() => caught.round.getThings()[0]?.kind === "cell");
		caught.clear();
		expect(caught.round.getShields()).toBe(MAX_SHIELDS);
	}
});

test("a word can be typed only once all of it can be read", () => {
	const { round, wait, targets } = play({ level: "hard" });
	for (let i = 0; i < 2000; i += 1) {
		wait(FRAME);
		const readable = round
			.getThings()
			.filter(({ progress }) => progress >= READABLE)
			.map(({ id }) => id);
		expect(targets().map(({ id }) => id)).toEqual(readable);
	}
});

test("words on screen start with different letters and fill different lanes", () => {
	for (let seed = 0; seed < 20; seed += 1) {
		const { round, wait } = play({ level: "hard", seed });
		for (let i = 0; i < 100; i += 1) {
			wait(500);
			const things = round.getThings();
			expect(new Set(things.map(({ text }) => text[0])).size).toBe(
				things.length,
			);
			expect(new Set(things.map(({ lane }) => lane)).size).toBe(things.length);
		}
	}
});

test("letting go of a word leaves it to be typed again", () => {
	const { session, targets, type, until } = play({ level: "medium" });
	until(() => targets().length === 2);
	const [first, second] = targets();
	type(first.text[0]);
	expect(session.getState().lockedId).toBe(first.id);
	session.release();
	type(second.text);
	expect(targets()).toMatchObject([{ id: first.id, typed: 0 }]);
});

test.each<Level>([
	"easy",
	"medium",
	"hard",
])("%s starts at its own step", (level) => {
	const { round, wait } = play({ level });
	const { words, longest } = STEPS[FIRST_STEP[level]];
	let most = 0;
	for (let i = 0; i < 28; i += 1) {
		wait(500);
		const things = round.getThings();
		most = Math.max(most, things.length);
		for (const { text } of things)
			expect(text.length).toBeLessThanOrEqual(longest);
	}
	expect(most).toBe(words);
});

test("one step changes the speed or the number of words, never both", () => {
	for (const [index, step] of STEPS.slice(1).entries()) {
		const before = STEPS[index];
		const changes = [
			step.crossMs !== before.crossMs,
			step.words !== before.words,
		];
		expect(changes.filter(Boolean)).toHaveLength(1);
		expect(step.longest).toBeGreaterThanOrEqual(before.longest);
	}
});

test("nothing moves while the game is paused", () => {
	const { round, wait, session } = play();
	wait(3000);
	const before = round.getThings().map((thing) => ({ ...thing }));
	expect(before).toHaveLength(1);
	session.pause(0);
	wait(3000);
	expect(round.getThings()).toEqual(before);
});

test("it can be finished with the keys of every lesson from the fourth on", () => {
	for (const { keys } of lessons.slice(3)) {
		const { clear, until, status } = play({ learned: keys, level: "hard" });
		for (let i = 0; i < WAVES * WAVE_SIZE + 1; i += 1)
			for (const char of clear()?.text ?? " ") expect(keys).toContain(char);
		until(() => status() === "finished");
	}
});
