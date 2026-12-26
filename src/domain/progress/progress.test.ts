import { describe, expect, test } from "vitest";
import { lessons } from "#/domain/curriculum/lessons";
import { parseProgress } from "./parse";
import {
	activeProfile,
	addProfile,
	editProfile,
	emptyProgress,
	MAX_PROFILES,
	recordLesson,
	recordPractice,
	removeProfile,
	selectProfile,
	skipLesson,
	starsFor,
} from "./progress";
import { hasPassed, isOpen, learnedKeys, nextLesson } from "./unlock";

const sam = addProfile(emptyProgress, { name: " Sam ", avatar: "cat" });
const both = addProfile(sam, { name: "Ada", avatar: "owl" });

const run = (correct: number, mistakes: number, activeMs = 60_000) => ({
	correct,
	mistakes,
	activeMs,
	completedTargets: 1,
	keyAttempts: { f: [true] },
});

describe("profiles", () => {
	test("adding trims the name and makes the profile active", () => {
		expect(activeProfile(sam)?.name).toBe("Sam");
		expect(activeProfile(both)?.name).toBe("Ada");
	});

	test("blank names and a fifth profile are refused", () => {
		expect(addProfile(sam, { name: "  ", avatar: "cat" })).toBe(sam);
		let full = emptyProgress;
		for (let i = 0; i < MAX_PROFILES; i++)
			full = addProfile(full, { name: "x", avatar: "cat" });
		expect(addProfile(full, { name: "y", avatar: "cat" })).toBe(full);
	});

	test("edit, select and remove touch only one profile", () => {
		const edited = editProfile(both, "1", { name: " Max ", avatar: "frog" });
		expect(edited.profiles).toEqual([
			{ ...both.profiles[0], name: "Max", avatar: "frog" },
			both.profiles[1],
		]);
		expect(editProfile(both, "1", { name: " ", avatar: "frog" })).toBe(both);
		expect(selectProfile(both, "1").activeProfileId).toBe("1");
		expect(selectProfile(both, "9")).toBe(both);
		expect(removeProfile(both, "1").activeProfileId).toBe("2");
		expect(removeProfile(both, "2").activeProfileId).toBeNull();
	});
});

describe("lessons", () => {
	test("stars come from accuracy", () => {
		expect(starsFor(run(95, 5))).toBe(3);
		expect(starsFor(run(94, 6))).toBe(2);
		expect(starsFor(run(85, 15))).toBe(2);
		expect(starsFor(run(84, 16))).toBe(1);
	});

	test("stars and bests never go down", () => {
		const good = recordLesson(sam, "1", "1", run(100, 0));
		const worse = recordLesson(good, "1", "1", run(50, 50));
		const short = recordLesson(worse, "1", "1", run(5, 0, 1_000));
		expect(short.profiles[0].lessons["1"]).toEqual({
			stars: 3,
			bestAccuracy: 1,
			bestWpm: 20,
		});
		expect(short.profiles[0].keyAttempts.f).toHaveLength(3);
	});
});

test("practice adds only to key history", () => {
	const [profile] = recordPractice(sam, "1", run(10, 0)).profiles;
	expect(profile).toEqual({ ...sam.profiles[0], keyAttempts: { f: [true] } });
});

describe("unlocking", () => {
	const [start] = sam.profiles;
	const withScore = (id: string, correct: number, from = sam) =>
		recordLesson(from, "1", id, run(correct, 100 - correct));

	test("a new learner has only the first lesson and no keys", () => {
		expect(nextLesson(start)?.id).toBe("1");
		expect(isOpen(start, "1")).toBe(true);
		expect(isOpen(start, "2")).toBe(false);
		expect(learnedKeys(start)).toBe("");
	});

	test("85% opens the next lesson, and less does not", () => {
		expect(isOpen(withScore("1", 84).profiles[0], "2")).toBe(false);
		const [passed] = withScore("1", 85).profiles;
		expect(isOpen(passed, "2")).toBe(true);
		expect(isOpen(passed, "3")).toBe(false);
		expect(learnedKeys(passed)).toBe("fj ");
	});

	test("skipping opens the next lesson and its keys, but is not a pass", () => {
		const skipped = skipLesson(sam, "1", "1");
		expect(skipLesson(skipped, "1", "1")).toEqual(skipped);
		const [profile] = skipped.profiles;
		expect(nextLesson(profile)?.id).toBe("2");
		expect(hasPassed(profile, "1")).toBe(false);
		expect(isOpen(profile, "1")).toBe(true);
		expect(learnedKeys(profile)).toBe("fj ");
	});

	test("everything is open when no lesson is left", () => {
		const all = lessons.reduce((from, { id }) => withScore(id, 100, from), sam);
		expect(nextLesson(all.profiles[0])).toBeUndefined();
		expect(isOpen(all.profiles[0], "20")).toBe(true);
	});
});

describe("parsing", () => {
	const saved = recordLesson(both, "2", "1", run(90, 10));

	test("a round trip keeps everything", () => {
		expect(parseProgress(JSON.stringify(saved))).toEqual(saved);
	});

	test.each<[string, unknown]>([
		["a newer version", { ...saved, version: 2 }],
		["an unknown active profile", { ...saved, activeProfileId: "9" }],
		[
			"repeated ids",
			{ ...saved, profiles: [sam.profiles[0], sam.profiles[0]] },
		],
		[
			"a bad avatar",
			{ ...sam, profiles: [{ ...sam.profiles[0], avatar: "x" }] },
		],
		[
			"a bad score",
			{
				...sam,
				profiles: [
					{
						...sam.profiles[0],
						lessons: { 1: { stars: 9, bestAccuracy: 1, bestWpm: null } },
					},
				],
			},
		],
		["a list", []],
		["null", null],
	])("refuses %s", (_name, data) => {
		expect(parseProgress(JSON.stringify(data))).toBeNull();
	});

	test("reads saves made before lessons could be skipped", () => {
		const { skippedLessons: _, ...old } = sam.profiles[0];
		expect(parseProgress(JSON.stringify({ ...sam, profiles: [old] }))).toEqual(
			sam,
		);
		const bad = { ...old, skippedLessons: [1] };
		expect(
			parseProgress(JSON.stringify({ ...sam, profiles: [bad] })),
		).toBeNull();
	});

	test("saves made before settings existed get the defaults", () => {
		const { settings: _, ...old } = saved;
		expect(parseProgress(JSON.stringify(old))).toEqual(saved);
	});

	test.each([
		null,
		7,
		[],
		{ sound: "loud", level: "wild", motion: 1 },
	])("settings of %j do not cost anyone their progress", (settings) => {
		expect(parseProgress(JSON.stringify({ ...saved, settings }))).toEqual(
			saved,
		);
	});

	test("keeps the good settings beside a bad one", () => {
		const settings = { sound: false, level: "wild", motion: "less" };
		expect(
			parseProgress(JSON.stringify({ ...saved, settings }))?.settings,
		).toEqual({ sound: false, level: "easy", motion: "less" });
	});

	test("refuses broken JSON", () => {
		expect(parseProgress("{oops")).toBeNull();
	});
});
