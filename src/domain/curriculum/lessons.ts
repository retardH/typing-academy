export type Lesson = {
	id: string;
	title: string;
	/** The number of the stage it belongs to, from 1. */
	stage: number;
	/** Keys met for the first time. Empty in reviews and word lessons. */
	newKeys: string;
	/** Every key reached by the end of the lesson, Space included. */
	keys: string;
};

type StagePlan = {
	title: string;
	lessons: [title: string, newKeys: string][];
};

/** The order in which lessons bring in keys. See docs/curriculum.md. */
export const stages: StagePlan[] = [
	{ title: "First keys", lessons: [["F and J", "fj"]] },
	{
		title: "Home row",
		lessons: [
			["D and K", "dk"],
			["S and L", "sl"],
			["A and ;", "a;"],
			["G and H", "gh"],
			["Home row review", ""],
		],
	},
	{
		title: "Top row",
		lessons: [
			["E and I", "ei"],
			["R and U", "ru"],
			["T and O", "to"],
			["W and Y", "wy"],
			["Q and P", "qp"],
			["Top row review", ""],
		],
	},
	{
		title: "Bottom row",
		lessons: [
			["V and M", "vm"],
			["C and N", "cn"],
			["B and X", "bx"],
			["Z, comma and dot", "z,."],
			["All letters", ""],
		],
	},
	{
		title: "Words",
		lessons: [
			["Short words", ""],
			["Medium words", ""],
			["Long words", ""],
		],
	},
];

const planned = stages.flatMap((stage, index) =>
	stage.lessons.map(([title, newKeys]) => ({
		title,
		newKeys,
		stage: index + 1,
	})),
);

export const lessons: Lesson[] = planned.map((lesson, index) => ({
	...lesson,
	id: String(index + 1),
	keys: `${planned
		.slice(0, index + 1)
		.map(({ newKeys }) => newKeys)
		.join("")} `,
}));

export function findLesson(id: string) {
	return lessons.find((lesson) => lesson.id === id);
}

export function lessonAfter(id: string): Lesson | undefined {
	const index = lessons.findIndex((lesson) => lesson.id === id);
	return index === -1 ? undefined : lessons[index + 1];
}
