import { generateLines } from "#/domain/challenges/generate";
import { PHRASES } from "#/domain/challenges/phrases";
import { createRandom, pick } from "#/domain/challenges/random";
import { type Lesson, lessons } from "./lessons";

export type LessonPart = {
	title: string;
	/** Unscored parts let the learner meet the keys without pressure. */
	scored: boolean;
	lines: string[];
};

/** The first lesson whose keys make enough real words. */
const FIRST_WORDS = 4;
/** Shortest and longest words in the last stage. */
const WORD_LENGTHS: Record<string, [number, number]> = {
	"18": [2, 3],
	"19": [4, 5],
	"20": [6, 20],
};

const PHRASE_LESSON = "20";

/** What to type in one run of a lesson. A new seed gives new lines. */
export function buildParts(lesson: Lesson, seed: number): LessonPart[] {
	const wordLength = WORD_LENGTHS[lesson.id];
	if (wordLength) return wordParts(lesson, wordLength, seed);

	const { keys, newKeys } = lesson;
	const isReview = newKeys === "";
	const focus = isReview ? keysOfStage(lesson.stage) : newKeys;
	const parts: LessonPart[] = [];
	if (!isReview)
		parts.push(
			{
				title: "Meet the keys",
				scored: false,
				lines: [...newKeys, [...newKeys].join(" ")],
			},
			{
				title: "Try them",
				scored: true,
				lines: generateLines({
					kind: "patterns",
					keys: newKeys,
					lines: 2,
					seed,
				}),
			},
		);
	parts.push({
		title: "Mix them up",
		scored: true,
		lines: generateLines({
			kind: "patterns",
			keys,
			focus,
			lines: 3,
			seed: seed + 1,
		}),
	});
	if (Number(lesson.id) >= FIRST_WORDS)
		parts.push({
			title: "Real words",
			scored: true,
			lines: generateLines({
				kind: "words",
				keys,
				focus,
				lines: isReview ? 4 : 3,
				seed: seed + 2,
			}),
		});
	return parts;
}

function wordParts(
	{ id, keys, title }: Lesson,
	wordLength: [number, number],
	seed: number,
): LessonPart[] {
	const words = (partSeed: number) =>
		generateLines({
			kind: "words",
			keys,
			lines: 4,
			seed: partSeed,
			wordLength,
		});
	return [
		{ title, scored: true, lines: words(seed) },
		id === PHRASE_LESSON
			? { title: "Phrases", scored: true, lines: pickPhrases(4, seed + 1) }
			: {
					title: `More ${title.toLowerCase()}`,
					scored: true,
					lines: words(seed + 1),
				},
	];
}

function pickPhrases(count: number, seed: number) {
	const random = createRandom(seed);
	const chosen = new Set<string>();
	while (chosen.size < count) chosen.add(pick(PHRASES, random));
	return [...chosen];
}

function keysOfStage(stage: number) {
	return lessons
		.filter((lesson) => lesson.stage === stage)
		.map(({ newKeys }) => newKeys)
		.join("");
}
