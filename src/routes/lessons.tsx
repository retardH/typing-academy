import { createFileRoute, Link } from "@tanstack/react-router";
import { Panel } from "#/components/panel";
import { Button, buttonVariants } from "#/components/ui/button";
import { lessons, stages } from "#/domain/curriculum/lessons";
import {
	activeProfile,
	type Profile,
	skipLesson,
} from "#/domain/progress/progress";
import { nextLesson } from "#/domain/progress/unlock";
import { LessonTile } from "#/features/lesson/lesson-tile";
import { updateProgress, useProgress } from "#/features/progress/use-progress";

export const Route = createFileRoute("/lessons")({ component: LessonMap });

function LessonMap() {
	const { loaded, progress } = useProgress();
	const profile = activeProfile(progress);
	return (
		<main className="mx-auto grid max-w-5xl gap-6 p-6">
			<div className="flex flex-wrap items-center justify-between gap-4">
				<h1 className="font-display text-4xl">Lessons</h1>
				<nav className="flex gap-6 text-lg">
					<Link to="/practice" className="rounded-md underline">
						Practice
					</Link>
					<Link to="/games/balloon-pop" className="rounded-md underline">
						Balloon Pop
					</Link>
					<Link to="/" className="rounded-md underline">
						Home
					</Link>
				</nav>
			</div>
			{loaded && !profile && (
				<Panel className="grid justify-items-start gap-6">
					<p className="text-xl">
						Choose a player first, to see their lessons.
					</p>
					<Link to="/players" className={buttonVariants()}>
						Choose a player
					</Link>
				</Panel>
			)}
			{loaded && profile && (
				<>
					<UpNext profile={profile} />
					{stages.map(({ title }, index) => (
						<section
							key={title}
							aria-labelledby={`stage-${index + 1}`}
							className="grid items-center gap-3 md:grid-cols-[8rem_1fr]"
						>
							<h2 id={`stage-${index + 1}`} className="font-display text-xl">
								{title}
							</h2>
							<ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
								{lessons
									.filter(({ stage }) => stage === index + 1)
									.map((lesson) => (
										<li key={lesson.id}>
											<LessonTile lesson={lesson} profile={profile} />
										</li>
									))}
							</ol>
						</section>
					))}
				</>
			)}
		</main>
	);
}

function UpNext({ profile }: { profile: Profile }) {
	const next = nextLesson(profile);
	if (!next)
		return (
			<Panel className="py-5">
				<p className="text-xl">
					You have reached the end. Play any lesson again for more stars.
				</p>
			</Panel>
		);
	return (
		<Panel className="flex flex-wrap items-center justify-between gap-4 py-5">
			<p aria-live="polite" className="text-xl">
				Next for {profile.name}:{" "}
				<strong>
					Lesson {next.id}, {next.title}
				</strong>
			</p>
			<div className="flex flex-wrap gap-3">
				<Button
					variant="quiet"
					onClick={() =>
						updateProgress((latest) => skipLesson(latest, profile.id, next.id))
					}
				>
					Skip ahead
				</Button>
				<Link
					to="/lessons/$lessonId"
					params={{ lessonId: next.id }}
					className={buttonVariants()}
				>
					Start
				</Link>
			</div>
		</Panel>
	);
}
