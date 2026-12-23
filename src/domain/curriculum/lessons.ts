export type LessonPart = {
	title: string;
	/** Unscored parts let the learner meet the keys without pressure. */
	scored: boolean;
	lines: string[];
};

export type Lesson = {
	id: string;
	title: string;
	/** Every key the learner may be asked for, Space included. */
	keys: string;
	parts: LessonPart[];
};

export const lessons: Lesson[] = [
	{
		id: "1",
		title: "F and J",
		keys: "fj ",
		parts: [
			{ title: "Meet the keys", scored: false, lines: ["f", "j", "f j"] },
			{
				title: "Try them",
				scored: true,
				lines: ["fff jjj", "ff jj ff jj", "f j f j f j"],
			},
			{
				title: "Mix them up",
				scored: true,
				lines: ["fj jf fj", "ffj jjf fjf", "jfj fjj jff fj"],
			},
		],
	},
];

export function findLesson(id: string) {
	return lessons.find((lesson) => lesson.id === id);
}
