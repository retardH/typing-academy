import { expect, test, vi } from "vitest";
import { PHRASES } from "#/domain/challenges/phrases";
import { createRandom } from "#/domain/challenges/random";
import { lessons } from "#/domain/curriculum/lessons";
import { createTypingSession } from "#/domain/typing/session";
import { FIRST_STEP, type Level, type Mode } from "#/games/shared/difficulty";
import {
	createTurboRound,
	LAP_LINES,
	LAPS,
	RELAXED_LINES,
	STEPS,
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
	const onLap = vi.fn();
	const round = createTurboRound({
		session,
		mode,
		level,
		learned,
		weak: "",
		random: createRandom(seed),
		now: () => time,
		onLap,
	});
	const wait = (ms: number) => {
		for (let left = ms; left > 0; left -= FRAME) {
			time += FRAME;
			round.advance(FRAME);
		}
	};
	const status = () => session.getState().status;
	/** Types one line, calling `each` after every key, and returns it. */
	const drive = (each = () => {}) => {
		for (let i = 0; i < 100 && !round.getLine(); i += 1) wait(FRAME);
		const [{ text }] = session.getState().targets;
		expect(round.getLine()?.text).toBe(text);
		for (const char of text) {
			session.press(char, time);
			each();
		}
		return text;
	};
	session.start();
	return { session, round, wait, status, drive, onLap };
}

test("an adventure is three laps", () => {
	const { round, drive, wait, status, session, onLap } = play();
	for (let i = 0; i < LAPS * LAP_LINES; i += 1) drive();
	expect(round.getPlace()).toBe(LAPS);
	expect(round.getComing()).toBeNull();
	expect(status()).toBe("running");
	wait(2000);
	expect(status()).toBe("finished");
	// The scene draws once more after the end.
	expect(round.getLine()).toBeNull();
	expect(session.finish(0).completedTargets).toBe(LAPS * LAP_LINES);
	expect(onLap.mock.calls).toEqual([[2], [3]]);
});

test("the break between laps shows the line that comes next", () => {
	const { round, drive, wait } = play();
	expect(round.getComing()).toBeNull();
	for (let i = 0; i < LAP_LINES; i += 1) drive();
	const coming = round.getComing();
	expect(coming).not.toBeNull();
	expect(round.getLine()).toBeNull();
	wait(2000);
	expect(round.getLine()?.text).toBe(coming);
	expect(round.getComing()).toBeNull();
});

test("a relaxed round is six lines with nobody else on the road", () => {
	const { round, drive, wait, status, onLap } = play({ mode: "relaxed" });
	for (let i = 0; i < RELAXED_LINES; i += 1) drive();
	expect(round.getOthers()).toEqual([]);
	wait(2000);
	expect(status()).toBe("finished");
	expect(onLap).not.toHaveBeenCalled();
});

test("each right key drives on, and a mistake changes nothing", () => {
	const { round, session, drive } = play();
	let before = round.getPlace();
	session.press("1", 0);
	expect(round.getPlace()).toBe(before);
	drive(() => {
		expect(round.getPlace()).toBeGreaterThan(before);
		before = round.getPlace();
	});
});

test("the other cars set off with the learner and then never stop", () => {
	for (const level of ["easy", "hard"] as const) {
		const { round, wait, drive, session } = play({ level });
		wait(10_000);
		for (const other of round.getOthers()) expect(other).toBe(0);
		drive();
		// The learner rests for a minute.
		for (let i = 0; i < 60; i += 1) {
			const before = round.getOthers();
			wait(1000);
			round.getOthers().forEach((other, index) => {
				expect(other).toBeGreaterThan(before[index]);
			});
		}
		expect(session.getState().status).toBe("running");
	}
});

test.each([
	["slow", 5],
	["as fast as the others", 9],
	["fast", 40],
])("the other cars stay in view of a learner who is %s", (_, wpm) => {
	for (const level of ["easy", "medium", "hard"] as const) {
		const { round, wait, drive } = play({ level });
		for (let i = 0; i < LAPS * LAP_LINES; i += 1)
			drive(() => {
				wait(60_000 / (wpm * 5));
				// The first is there from the start. Others may still be joining.
				const gap = round.getOthers()[0] - round.getPlace();
				expect(gap).toBeGreaterThan(-0.14);
				expect(gap).toBeLessThan(0.16);
			});
	}
});

test("another car can cross the line first, and the learner still finishes", () => {
	const { round, wait, drive, status } = play({ level: "hard" });
	for (let i = 0; i < LAPS * LAP_LINES - 1; i += 1) drive();
	drive(() => wait(3000));
	expect(Math.max(...round.getOthers())).toBeGreaterThan(LAPS);
	wait(2000);
	expect(status()).toBe("finished");
});

test("the other cars pass each other", () => {
	const { round, wait, drive } = play({ level: "hard" });
	const leaders = new Set<number>();
	for (let i = 0; i < LAPS * LAP_LINES; i += 1)
		drive(() => {
			wait(1000);
			const others = round.getOthers();
			leaders.add(others.indexOf(Math.max(...others)));
		});
	expect(leaders.size).toBeGreaterThan(1);
});

test.each<Level>([
	"easy",
	"medium",
	"hard",
])("%s starts at its own step", (level) => {
	const { cars, longest, lineLength } = STEPS[FIRST_STEP[level]];
	for (let seed = 0; seed < 30; seed += 1) {
		const { round, drive } = play({ level, seed });
		expect(round.getOthers()).toHaveLength(cars);
		for (let i = 0; i < LAP_LINES; i += 1) {
			const line = drive();
			expect(line.length).toBeLessThanOrEqual(lineLength);
			if (!PHRASES.includes(line))
				for (const word of line.split(" "))
					expect(word.length).toBeLessThanOrEqual(longest);
		}
	}
});

test("phrases come up once all keys are learned, and never twice", () => {
	let seen = 0;
	for (let seed = 0; seed < 30; seed += 1) {
		const { drive } = play({ level: "hard", seed });
		const lines = Array.from({ length: LAPS * LAP_LINES }, () => drive());
		const phrases = lines.filter((line) => PHRASES.includes(line));
		expect(new Set(phrases).size).toBe(phrases.length);
		seen += phrases.length;
	}
	expect(seen).toBeGreaterThan(0);
});

test("one step changes the speed or the number of cars, never both", () => {
	for (const [index, step] of STEPS.slice(1).entries()) {
		const before = STEPS[index];
		const changes = [step.wpm !== before.wpm, step.cars !== before.cars];
		expect(changes.filter(Boolean)).toHaveLength(1);
		expect(step.longest).toBeGreaterThanOrEqual(before.longest);
		expect(step.lineLength).toBeGreaterThanOrEqual(before.lineLength);
	}
});

test("nothing moves while the game is paused", () => {
	const { round, wait, drive, session } = play();
	drive();
	const before = round.getOthers();
	session.pause(0);
	wait(3000);
	expect(round.getOthers()).toEqual(before);
});

test("it can be finished with the keys of every lesson from the fourth on", () => {
	for (const { keys } of lessons.slice(3)) {
		const { drive, wait, status } = play({ learned: keys, level: "hard" });
		for (let i = 0; i < LAPS * LAP_LINES; i += 1)
			for (const char of drive()) expect(keys).toContain(char);
		wait(2000);
		expect(status()).toBe("finished");
	}
});
