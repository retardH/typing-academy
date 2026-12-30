import { expect, test } from "vitest";
import { MAX_LINE_LENGTH } from "#/domain/challenges/generate";
import { describeFinger, fingerFor, KEY_ROWS, keysFor } from "./keyboard";
import { buildParts } from "./lesson-parts";
import { lessonAfter, lessons } from "./lessons";
import { createLineSession } from "./line-session";

test("each hand's fingers have their own keys, and thumbs share Space", () => {
	expect(keysFor("left", "pointing")).toBe("rfvtgb");
	expect(keysFor("right", "pointing")).toBe("yhnujm");
	expect(keysFor("left", "thumb")).toBe(" ");
	expect(keysFor("right", "thumb")).toBe(" ");
});

test("every taught key has a finger", () => {
	for (const key of `${KEY_ROWS.join("")} `)
		expect(fingerFor(key)).toBeTruthy();
	expect(fingerFor("1")).toBeNull();
	expect(fingerFor("F")).toEqual({ hand: "left", name: "pointing" });
	expect(describeFinger({ hand: "either", name: "thumb" })).toBe("thumb");
});

test("20 lessons bring in each key once, and all but the slash", () => {
	expect(lessons).toHaveLength(20);
	const met = lessons.flatMap(({ newKeys }) => [...newKeys]);
	const taught = [...KEY_ROWS.join("")].filter((key) => key !== "/");
	expect(met.sort()).toEqual(taught.sort());
});

test.each(lessons)("lesson $id asks only for its own keys", (lesson) => {
	for (let seed = 0; seed < 100; seed += 1) {
		const parts = buildParts(lesson, seed);
		expect(parts.length).toBeGreaterThanOrEqual(2);
		expect(parts.some(({ scored }) => scored)).toBe(true);
		const lines = parts.flatMap((part) => part.lines);
		const asked = [...lines.join("")];
		expect(asked.filter((char) => !lesson.keys.includes(char))).toEqual([]);
		expect(lines.filter((line) => line.length > MAX_LINE_LENGTH)).toEqual([]);
	}
});

test("parts follow the lesson's kind", () => {
	const titles = (id: number) =>
		buildParts(lessons[id - 1], 1).map(({ title }) => title);
	expect(titles(1)).toEqual(["Meet the keys", "Try them", "Mix them up"]);
	expect(titles(4)).toHaveLength(4);
	expect(titles(6)).toEqual(["Mix them up", "Real words"]);
	expect(titles(18)).toEqual(["Short words", "More short words"]);
	expect(titles(20)).toEqual(["Long words", "Phrases"]);
	expect(lessonAfter("1")?.id).toBe("2");
	expect(lessonAfter("20")).toBeUndefined();
});

test("a line session goes through each line, then finishes", () => {
	const session = createLineSession(["fj", "j"], () => 500);
	session.start();
	session.press("f", 0);
	session.press("j", 100);
	expect(session.getState().targets).toMatchObject([{ text: "j", typed: 0 }]);
	session.press("j", 200);
	expect(session.getState().status).toBe("finished");
	expect(session.finish(0)).toMatchObject({ correct: 3, completedTargets: 2 });
});
