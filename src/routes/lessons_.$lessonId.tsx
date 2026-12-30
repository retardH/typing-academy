import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Panel } from "#/components/panel";
import { buttonVariants } from "#/components/ui/button";
import { findLesson } from "#/domain/curriculum/lessons";
import { activeProfile } from "#/domain/progress/progress";
import { isOpen } from "#/domain/progress/unlock";
import { LessonRun } from "#/features/lesson/lesson-run";
import { NeedsProfile } from "#/features/profile/needs-profile";
import { useProgress } from "#/features/progress/use-progress";
import { pageTitle } from "#/lib/page-title";

export const Route = createFileRoute("/lessons_/$lessonId")({
	loader: ({ params }) => {
		const lesson = findLesson(params.lessonId);
		if (!lesson) throw notFound();
		return lesson;
	},
	// There is no lesson when the address is wrong.
	head: ({ loaderData }) =>
		loaderData ? pageTitle(`Lesson ${loaderData.id}: ${loaderData.title}`) : {},
	component: LessonPage,
});

function LessonPage() {
	const lesson = Route.useLoaderData();
	const { loaded, progress } = useProgress();
	const [run, setRun] = useState(0);
	const profile = activeProfile(progress);
	const canPlay = profile !== undefined && isOpen(profile, lesson.id);
	return (
		<main className="px-4 pt-4 pb-8 md:px-0">
			<h1 className="mb-3 text-center font-display text-2xl">
				Lesson {lesson.id}: {lesson.title}
			</h1>
			<p className="mb-4 hidden text-center font-semibold pointer-coarse:block">
				You need a keyboard with real keys for this.
			</p>
			{loaded && canPlay && (
				<LessonRun
					key={`${lesson.id}-${run}`}
					lesson={lesson}
					profile={profile}
					onAgain={() => setRun(run + 1)}
				/>
			)}
			{loaded && profile && !canPlay && (
				<Panel className="mx-auto grid max-w-xl justify-items-center gap-6 text-center">
					<p className="text-xl">
						This lesson is still locked. Finish the ones before it, or skip
						ahead.
					</p>
					<Link to="/lessons" className={buttonVariants()}>
						See all lessons
					</Link>
				</Panel>
			)}
			{loaded && !profile && (
				<div className="mx-auto max-w-xl">
					<NeedsProfile />
				</div>
			)}
		</main>
	);
}
