import { expect, test, vi } from "vitest";
import { hasBlockedLetters } from "#/domain/challenges/blocked";
import { createRandom } from "#/domain/challenges/random";
import { lessons } from "#/domain/curriculum/lessons";
import { createTypingSession } from "#/domain/typing/session";
import { FIRST_STEP, type Level, type Mode } from "#/games/shared/difficulty";
import {
	createBalloonRound,
	READABLE_HEIGHT,
	RELAXED_POPS,
	STEPS,
	WAVE_SIZE,
	WAVES,
} from "./round";

const FRAME = 50;

function play({
	mode = "adventure" as Mode,
	level = undefined as Level | undefined,
	learned = "fjdksla; ",
	weak = "",
	seed = 1,
} = {}) {
	let time = 0;
	const session = createTypingSession({ ignoreCase: true });
	const onWave = vi.fn();
	const round = createBalloonRound({
		session,
		mode,
		level,
		learned,
		weak,
		random: createRandom(seed),
		now: () => time,
		onWave,
	});
	const wait = (ms: number) => {
		for (let left = ms; left > 0; left -= FRAME) {
			time += FRAME;
			round.advance(FRAME);
		}
	};
	const status = () => session.getState().status;
	const targets = () => session.getState().targets;
	const press = (char: string) => session.press(char, time);
	/** Types the first letter that can be typed, waiting for one if needed. */
	const pop = () => {
		for (let i = 0; i < 1000 && targets().length === 0; i += 1) wait(FRAME);
		press(targets()[0].text);
	};
	const popWave = () => {
		for (let i = 0; i < WAVE_SIZE; i += 1) pop();
	};
	session.start();
	return { session, round, wait, status, targets, press, pop, popWave, onWave };
}

test("an adventure ends after every wave is popped", () => {
	const { pop, wait, status, session, onWave } = play();
	for (let i = 0; i < WAVES * WAVE_SIZE; i += 1) {
		expect(status()).toBe("running");
		pop();
	}
	wait(2000);
	expect(status()).toBe("finished");
	expect(session.finish(0).completedTargets).toBe(WAVES * WAVE_SIZE);
	expect(onWave.mock.calls).toEqual([[2], [3], [4], [5]]);
});

test("a relaxed round ends after enough pops, and its balloons stay put", () => {
	const { round, pop, wait, status, session } = play({ mode: "relaxed" });
	wait(2000);
	const before = round.getBalloons().map((balloon) => ({ ...balloon }));
	expect(before).toHaveLength(3);
	wait(60_000);
	expect(round.getBalloons()).toEqual(before);
	for (let i = 0; i < RELAXED_POPS; i += 1) pop();
	wait(2000);
	expect(status()).toBe("finished");
	expect(session.finish(0).completedTargets).toBe(RELAXED_POPS);
});

test("a balloon that leaves the top returns from below at no cost", () => {
	const { round, wait, session } = play();
	wait(STEPS[0].crossMs - 500);
	const first = round.getBalloons()[0];
	expect(first.height).toBeGreaterThan(0.9);
	wait(1000);
	const back = round.getBalloons().find(({ id }) => id === first.id);
	expect(back?.char).toBe(first.char);
	expect(back?.height).toBeLessThan(0.1);
	expect(session.getState().mistakes).toBe(0);
});

test("a balloon can be typed only while its letter can be read", () => {
	const { round, wait, targets } = play();
	for (let i = 0; i < 600; i += 1) {
		wait(FRAME);
		const readable = round
			.getBalloons()
			.filter(({ height }) => height >= READABLE_HEIGHT)
			.map(({ id }) => id);
		expect(
			targets()
				.map(({ id }) => id)
				.sort(),
		).toEqual(readable.sort());
	}
});

test("the highest of two balloons with the same letter pops first", () => {
	const { round, wait, press } = play({ learned: "f " });
	// One key allows two balloons. The first has to go round and come back, so
	// that the older one is the lower one.
	wait(STEPS[0].crossMs + 200);
	const [older, newer] = round.getBalloons();
	expect(newer.height).toBeGreaterThan(older.height);
	press("f");
	expect(round.getBalloons().map(({ id }) => id)).toEqual([older.id]);
});

test("with two keys there are never more than three balloons", () => {
	const game = play({ learned: "fj " });
	for (let wave = 1; wave < WAVES; wave += 1) {
		game.popWave();
		game.wait(6000);
		expect(game.round.getBalloons().length).toBeLessThanOrEqual(3);
	}
});

test("a good wave steps up and a poor one steps down", () => {
	const game = play();
	// Counts the balloons once the sky is full, without popping any.
	const full = () => {
		game.wait(9000);
		return game.round.getBalloons().length;
	};
	expect(full()).toBe(STEPS[0].balloons);
	game.popWave();
	expect(full()).toBe(STEPS[1].balloons);
	for (let i = 0; i < 4; i += 1) game.press("z");
	game.popWave();
	expect(full()).toBe(STEPS[0].balloons);
});

test.each<Level>([
	"easy",
	"medium",
	"hard",
])("%s starts at its own step and still changes from there", (level) => {
	const game = play({ level });
	/** Fills the sky, then measures it without popping any. */
	const step = () => {
		game.wait(9000);
		const balloons = game.round.getBalloons();
		const newest = balloons[balloons.length - 1];
		const before = newest.height;
		game.wait(FRAME);
		const crossMs = Math.round(FRAME / (newest.height - before));
		return { crossMs, balloons: balloons.length };
	};
	const first = FIRST_STEP[level];
	expect(step()).toEqual(STEPS[first]);
	for (let i = 0; i < 4; i += 1) game.press("z");
	game.popWave();
	expect(step()).toEqual(STEPS[Math.max(first - 1, 0)]);
});

test("a fair wave stays at the same step", () => {
	const game = play();
	game.wait(9000);
	game.press("z");
	game.popWave();
	game.wait(9000);
	expect(game.round.getBalloons()).toHaveLength(STEPS[0].balloons);
});

test("one step changes the speed or the number of balloons, never both", () => {
	for (const [index, step] of STEPS.slice(1).entries()) {
		const before = STEPS[index];
		const changes = [
			step.crossMs !== before.crossMs,
			step.balloons !== before.balloons,
		];
		expect(changes.filter(Boolean)).toHaveLength(1);
	}
});

test("nothing moves while the game is paused", () => {
	const { round, wait, session } = play();
	wait(3000);
	const before = round.getBalloons().map((balloon) => ({ ...balloon }));
	session.pause(0);
	wait(3000);
	expect(round.getBalloons()).toEqual(before);
});

test("weak keys come up more often", () => {
	const count = (weak: string) => {
		const { round, wait, pop } = play({
			mode: "relaxed",
			learned: lessons[16].keys,
			weak,
		});
		const seen = new Map<string, string>();
		for (let i = 0; i < RELAXED_POPS; i += 1) {
			wait(1500);
			for (const { id, char } of round.getBalloons()) seen.set(id, char);
			pop();
		}
		return [...seen.values()].filter((char) => "qz".includes(char)).length;
	};
	expect(count("qz")).toBeGreaterThan(count("") + 3);
});

test("only learned keys come up, and the balloons never spell a blocked word", () => {
	for (const { keys } of lessons) {
		for (let seed = 0; seed < 20; seed += 1) {
			const { round, wait, pop } = play({
				mode: "relaxed",
				learned: keys,
				seed,
			});
			for (let i = 0; i < RELAXED_POPS; i += 1) {
				wait(1500);
				const row = [...round.getBalloons()].sort((a, b) => a.x - b.x);
				const letters = row.map(({ char }) => char).join("");
				expect(letters).not.toContain(" ");
				for (const char of letters) expect(keys).toContain(char);
				expect(hasBlockedLetters(letters)).toBe(false);
				pop();
			}
		}
	}
});
