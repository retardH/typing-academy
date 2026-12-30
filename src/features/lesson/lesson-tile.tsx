import { Link } from "@tanstack/react-router";
import { Stars } from "#/components/stars";
import type { Lesson } from "#/domain/curriculum/lessons";
import type { Profile } from "#/domain/progress/progress";
import { isOpen, nextLesson } from "#/domain/progress/unlock";
import { cn } from "#/lib/utils";

type LessonTileProps = { lesson: Lesson; profile: Profile };

/** One lesson on the map: a raised key when open, a flat space when locked. */
export function LessonTile({ lesson, profile }: LessonTileProps) {
	const stars = profile.lessons[lesson.id]?.stars;
	const isNext = nextLesson(profile)?.id === lesson.id;
	const isSkipped = profile.skippedLessons.includes(lesson.id);
	const label = (
		<>
			<span className="font-display text-2xl leading-none">{lesson.id}</span>
			<span className="text-[0.95rem] leading-tight">{lesson.title}</span>
		</>
	);
	const shape =
		"grid h-full min-h-28 content-between justify-items-center rounded-2xl px-2 py-2 text-center";

	if (!isOpen(profile, lesson.id))
		return (
			<div className={cn(shape, "bg-teal-deep text-cap")}>
				{label}
				<span className="inline-flex items-center gap-1.5 text-sm">
					<Lock />
					Locked
				</span>
			</div>
		);

	return (
		<Link
			to="/lessons/$lessonId"
			params={{ lessonId: lesson.id }}
			className={cn(
				shape,
				"pb-3 text-ink transition-[translate] duration-75 active:translate-y-0.5 forced-colors:border-2",
				isNext
					? "bg-yellow shadow-[inset_0_-6px_0_var(--yellow-deep)]"
					: "bg-cap shadow-[inset_0_-6px_0_var(--cap-deep)] hover:bg-white",
			)}
		>
			{label}
			{stars ? (
				<span className="text-[0.55rem]">
					<Stars earned={stars} />
				</span>
			) : (
				<span className="font-semibold text-sm">
					{isNext ? "Next" : isSkipped ? "Skipped" : "Open"}
				</span>
			)}
		</Link>
	);
}

function Lock() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 16 16"
			className="size-4 fill-current stroke-current"
		>
			<rect x="2.5" y="7" width="11" height="7.5" rx="2" stroke="none" />
			<path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" strokeWidth="2" />
		</svg>
	);
}
