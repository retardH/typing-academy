import { describe, expect, test } from "vitest";
import { createTypingSession, type Target, type TypingEvent } from "./session";

function setup(targets: Target[], options?: { ignoreCase?: boolean }) {
	const session = createTypingSession(options);
	const events: TypingEvent[] = [];
	session.on((event) => events.push(event));
	for (const target of targets) session.addTarget(target);
	session.start();
	const type = (text: string) => {
		for (const char of text) session.press(char, 0);
	};
	const count = (name: TypingEvent["type"]) =>
		events.filter((event) => event.type === name).length;
	return { session, events, type, count };
}

describe("one target", () => {
	test("correct keys advance, mistakes do not, completion fires once", () => {
		const { session, type, count } = setup([{ id: "a", text: "fj" }]);
		type("fx");
		expect(session.getState().targets[0].typed).toBe(1);
		type("jjj");
		expect(count("targetCompleted")).toBe(1);
		expect(session.finish(0)).toMatchObject({
			correct: 2,
			mistakes: 1,
			completedTargets: 1,
		});
	});

	test("ignores keys before start, while paused and after finish", () => {
		const session = createTypingSession();
		session.addTarget({ id: "a", text: "fff" });
		session.press("f", 0);
		session.start();
		session.pause(0);
		session.press("f", 0);
		session.resume(0);
		session.finish(0);
		session.press("f", 0);
		expect(session.finish(0)).toMatchObject({ correct: 0, mistakes: 0 });
	});

	test("ignores keys when there is nothing to type", () => {
		const { session, type } = setup([]);
		type("abc");
		expect(session.finish(0)).toMatchObject({ mistakes: 0, activeMs: 0 });
	});

	test("letter case matters only when asked", () => {
		const strict = setup([{ id: "a", text: "f" }]);
		strict.type("F");
		expect(strict.count("mistake")).toBe(1);

		const relaxed = setup([{ id: "a", text: "f" }], { ignoreCase: true });
		relaxed.type("F");
		expect(relaxed.count("targetCompleted")).toBe(1);
	});

	test("rejects empty text and duplicate ids", () => {
		const { session } = setup([{ id: "a", text: "f" }]);
		expect(() => session.addTarget({ id: "b", text: "" })).toThrow();
		expect(() => session.addTarget({ id: "a", text: "j" })).toThrow();
	});
});

describe("several targets", () => {
	test("duplicates go to the highest priority, then the oldest", () => {
		const { session, events, type } = setup([
			{ id: "old", text: "f" },
			{ id: "new", text: "f" },
			{ id: "urgent", text: "f" },
		]);
		session.setPriority("urgent", 5);
		type("fff");
		expect(
			events.flatMap((e) => (e.type === "targetCompleted" ? e.targetId : [])),
		).toEqual(["urgent", "old", "new"]);
	});

	test("a started word stays locked until it is done", () => {
		const { session, type, count } = setup([
			{ id: "sad", text: "sad" },
			{ id: "ask", text: "ask", priority: 9 },
		]);
		type("sa");
		expect(session.getState().lockedId).toBe("sad");
		type("k");
		expect(count("mistake")).toBe(1);
		type("d");
		expect(count("targetLocked")).toBe(1);
		type("a");
		expect(session.getState().lockedId).toBe("ask");
	});

	test("removing the locked target frees the others", () => {
		const { session, type, count } = setup([
			{ id: "sad", text: "sad" },
			{ id: "f", text: "f" },
		]);
		type("s");
		session.removeTarget("sad");
		type("f");
		expect(count("targetRemoved")).toBe(1);
		expect(count("targetCompleted")).toBe(1);
		expect(count("mistake")).toBe(0);
	});

	test("releasing a word restarts it without a mistake", () => {
		const { session, type } = setup([
			{ id: "sad", text: "sad" },
			{ id: "f", text: "f" },
		]);
		type("sa");
		session.release();
		expect(session.getState()).toMatchObject({ lockedId: null, mistakes: 0 });
		expect(session.getState().targets[0].typed).toBe(0);
	});

	test("a mistake names the expected key only when there is one", () => {
		const { events, type } = setup([
			{ id: "sad", text: "sad" },
			{ id: "f", text: "f" },
		]);
		type("xsx");
		const expected = events.flatMap((e) =>
			e.type === "mistake" ? [e.expected] : [],
		);
		expect(expected).toEqual([null, "a"]);
	});
});

describe("key attempts", () => {
	test("record first tries, however many wrong keys follow", () => {
		const { session, type } = setup([{ id: "a", text: "fjf" }]);
		type("fxxxjf");
		expect(session.finish(0).keyAttempts).toEqual({
			f: [true, true],
			j: [false],
		});
	});

	test("leave out presses where several keys were possible", () => {
		const { session, type } = setup([
			{ id: "f", text: "f" },
			{ id: "j", text: "j" },
		]);
		type("f");
		expect(session.finish(0).keyAttempts).toEqual({});
	});
});

describe("active time", () => {
	test("starts at the first key and caps long gaps at 5 seconds", () => {
		const { session } = setup([{ id: "a", text: "fffff" }]);
		session.press("f", 10_000);
		session.press("f", 11_000);
		session.press("f", 60_000);
		expect(session.finish(60_500).activeMs).toBe(6_500);
	});

	test("leaves out paused time", () => {
		const { session } = setup([{ id: "a", text: "fffff" }]);
		session.press("f", 0);
		session.pause(1_000);
		session.resume(90_000);
		session.press("f", 92_000);
		expect(session.finish(92_000).activeMs).toBe(3_000);
	});

	test("a pause does not reset the cap on one gap", () => {
		const { session } = setup([{ id: "a", text: "fffff" }]);
		session.press("f", 0);
		session.pause(4_000);
		session.resume(10_000);
		session.press("f", 14_000);
		expect(session.finish(14_000).activeMs).toBe(5_000);
	});

	test("pausing before the first key counts nothing", () => {
		const { session } = setup([{ id: "a", text: "f" }]);
		session.pause(1_000);
		session.resume(4_000);
		session.press("f", 9_000);
		expect(session.finish(9_000).activeMs).toBe(0);
	});
});

describe("events", () => {
	test("stay in order when a listener finishes the session", () => {
		const session = createTypingSession();
		const seen: string[] = [];
		session.on((event) => {
			if (event.type === "correct") session.finish(0);
		});
		session.on((event) => seen.push(event.type));
		session.addTarget({ id: "a", text: "f" });
		session.start();
		session.press("f", 0);
		expect(seen).toEqual(["started", "correct", "targetCompleted", "finished"]);
	});

	test("finishing twice gives the same result and one event", () => {
		const { session, count } = setup([{ id: "a", text: "f" }]);
		expect(session.finish(0)).toBe(session.finish(99));
		expect(count("finished")).toBe(1);
	});

	test("stop after unsubscribing", () => {
		const session = createTypingSession();
		let calls = 0;
		session.on(() => calls++)();
		session.start();
		expect(calls).toBe(0);
	});
});
