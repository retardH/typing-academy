import { type Lesson, lessons } from "#/domain/curriculum/lessons";
import type { Profile } from "./progress";

/** Two stars mean 85% accuracy, which opens the next lesson. */
export function hasPassed(profile: Profile, lessonId: string) {
	return (profile.lessons[lessonId]?.stars ?? 0) >= 2;
}

/** The first lesson neither passed nor skipped. Undefined when none is left. */
export function nextLesson(profile: Profile): Lesson | undefined {
	return lessons.find(
		({ id }) => !hasPassed(profile, id) && !profile.skippedLessons.includes(id),
	);
}

export function isOpen(profile: Profile, lessonId: string) {
	const next = nextLesson(profile);
	return (
		!next ||
		Number(lessonId) <= Number(next.id) ||
		profile.lessons[lessonId] !== undefined
	);
}

/** Keys from every lesson finished or skipped. Empty for a new learner. */
export function learnedKeys(profile: Profile): string {
	const reached = lessons.filter(
		({ id }) => profile.lessons[id] || profile.skippedLessons.includes(id),
	);
	return reached.at(-1)?.keys ?? "";
}
