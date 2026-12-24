import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { Computer } from "#/components/computer/computer";
import { Keyboard } from "#/components/computer/keyboard";
import { Stars } from "#/components/stars";
import { Button, buttonVariants } from "#/components/ui/button";
import { keyLabel } from "#/domain/curriculum/keyboard";
import { type Lesson, lessonAfter } from "#/domain/curriculum/lessons";
import {
	type LessonRecord,
	type Profile,
	skipLesson,
	starsFor,
} from "#/domain/progress/progress";
import { isOpen } from "#/domain/progress/unlock";
import { accuracy, weakKeys, wordsPerMinute } from "#/domain/stats/stats";
import type { SessionResult } from "#/domain/typing/session";
import { updateProgress } from "#/features/progress/use-progress";

const HEADLINES = {
	1: "You finished!",
	2: "Great typing!",
	3: "Amazing typing!",
};

type LessonResultsProps = {
	lesson: Lesson;
	/** With this run already saved. */
	profile: Profile;
	result: SessionResult;
	/** The learner's record before this run, if they had one. */
	before: LessonRecord | undefined;
	onAgain: () => void;
};

export function LessonResults({
	lesson,
	profile,
	result,
	before,
	onAgain,
}: LessonResultsProps) {
	const heading = useRef<HTMLHeadingElement>(null);
	useEffect(() => heading.current?.focus(), []);

	const stars = starsFor(result);
	const score = accuracy(result) ?? 0;
	const wpm = wordsPerMinute(result);
	const practise = weakKeys(result.keyAttempts).map(keyLabel);
	const next = lessonAfter(lesson.id);
	const nextIsOpen = next !== undefined && isOpen(profile, next.id);
	const isBest = before !== undefined && score > before.bestAccuracy;

	return (
		<Computer
			screen={
				<>
					<h2
						ref={heading}
						tabIndex={-1}
						className="font-screen text-[2.25em] shadow-none outline-none"
					>
						{HEADLINES[stars]}
					</h2>
					<Stars earned={stars} />
					<p className="text-[1.5em]">
						<strong>{Math.floor(score * 100)}%</strong> of your key presses were
						right.
					</p>
					{isBest && (
						<p className="font-bold text-[1.125em]">That is your best yet!</p>
					)}
					{wpm !== null && (
						<p className="text-glow-dim text-[1.125em]">
							Speed: {Math.round(wpm)} words a minute
						</p>
					)}
					{practise.length > 0 && (
						<p className="text-[1.125em]">
							Keys to practise: {practise.join(", ")}
						</p>
					)}
					{stars === 1 && (
						<p className="text-[1.125em]">Go slowly next time. Slow is good.</p>
					)}
				</>
			}
			controls={
				<>
					<Link
						to="/lessons"
						className={buttonVariants({ variant: "quiet", size: "inline" })}
					>
						Lessons
					</Link>
					{next && !nextIsOpen && (
						<Link
							to="/lessons/$lessonId"
							params={{ lessonId: next.id }}
							onClick={() =>
								updateProgress((latest) =>
									skipLesson(latest, profile.id, lesson.id),
								)
							}
							className={buttonVariants({ variant: "quiet", size: "inline" })}
						>
							Skip ahead
						</Link>
					)}
					<Button
						variant={nextIsOpen ? "quiet" : "primary"}
						size="inline"
						onClick={onAgain}
					>
						Go again
					</Button>
					{next && nextIsOpen && (
						<Link
							to="/lessons/$lessonId"
							params={{ lessonId: next.id }}
							className={buttonVariants({ size: "inline" })}
						>
							Next lesson
						</Link>
					)}
				</>
			}
			keyboard={<Keyboard coloured={lesson.keys} />}
		/>
	);
}
