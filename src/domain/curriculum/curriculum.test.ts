import { expect, test } from "vitest";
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
