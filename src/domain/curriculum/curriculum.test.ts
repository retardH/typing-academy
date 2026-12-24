import { expect, test } from "vitest";
import { lessonKeys } from "./key-order";
import { describeFinger, fingerFor, KEY_ROWS } from "./keyboard";
import { lessons } from "./lessons";
import { createLineSession } from "./line-session";

test("every taught key has a finger", () => {
	for (const key of `${KEY_ROWS.join("")} `)
		expect(fingerFor(key)).toBeTruthy();
	expect(fingerFor("1")).toBeNull();
	expect(fingerFor("F")).toEqual({ hand: "left", name: "pointing" });
	expect(describeFinger({ hand: "either", name: "thumb" })).toBe("thumb");
});

test.each(lessons)("lesson $id asks only for its own keys", (lesson) => {
	const asked = lesson.parts.flatMap((part) => part.lines).join("");
	expect([...asked].filter((char) => !lesson.keys.includes(char))).toEqual([]);
});

test("20 lessons bring in each key once, and all but the slash", () => {
	expect(lessonKeys).toHaveLength(20);
	const met = lessonKeys.flatMap(({ newKeys }) => [...newKeys]);
	const taught = [...KEY_ROWS.join("")].filter((key) => key !== "/");
	expect(met.sort()).toEqual(taught.sort());
});

test.each(lessons)("lesson $id has the keys the order gives it", (lesson) => {
	const planned = lessonKeys.find(({ id }) => id === lesson.id);
	expect(lesson.keys).toBe(planned?.keys);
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
