import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Panel } from "#/components/panel";
import { buttonVariants } from "#/components/ui/button";
import { findLesson } from "#/domain/curriculum/lessons";
import { activeProfile } from "#/domain/progress/progress";
import { LessonRun } from "#/features/lesson/lesson-run";
import { useProgress } from "#/features/progress/use-progress";

export const Route = createFileRoute("/lessons/$lessonId")({
	loader: ({ params }) => {
		const lesson = findLesson(params.lessonId);
		if (!lesson) throw notFound();
		return lesson;
	},
	component: LessonPage,
});

function LessonPage() {
	const lesson = Route.useLoaderData();
	const { loaded, progress } = useProgress();
	const [run, setRun] = useState(0);
	const profile = activeProfile(progress);
	return (
		<main className="px-4 pt-4 pb-8 md:px-0">
			<h1 className="mb-3 text-center font-display text-2xl">
				Lesson {lesson.id}: {lesson.title}
			</h1>
			<p className="mb-4 hidden text-center font-bold pointer-coarse:block">
				You need a keyboard with real keys for this.
			</p>
			{loaded && profile && (
				<LessonRun
					key={run}
					lesson={lesson}
					profile={profile}
					onAgain={() => setRun(run + 1)}
				/>
			)}
			{loaded && !profile && (
				<Panel className="mx-auto grid max-w-xl justify-items-center gap-6 text-center">
					<p className="text-xl">
						Choose a player first, so we can save stars.
					</p>
					<Link to="/players" className={buttonVariants()}>
						Choose a player
					</Link>
				</Panel>
			)}
		</main>
	);
}
