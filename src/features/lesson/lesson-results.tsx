import { Link } from "@tanstack/react-router";
import { Computer } from "#/components/computer/computer";
import { Keyboard } from "#/components/computer/keyboard";
import { Button, buttonVariants } from "#/components/ui/button";
import { type Lesson, lessonAfter } from "#/domain/curriculum/lessons";
import {
	type LessonRecord,
	type Profile,
	skipLesson,
	starsFor,
} from "#/domain/progress/progress";
import { isOpen } from "#/domain/progress/unlock";
import { accuracy, weakKeys } from "#/domain/stats/stats";
import type { SessionResult } from "#/domain/typing/session";
import { updateProgress } from "#/features/progress/use-progress";
import { ResultsScreen } from "./results-screen";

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
	const stars = starsFor(result);
	const score = accuracy(result) ?? 0;
	const toPractise = weakKeys(result.keyAttempts).join("").trim();
	const next = lessonAfter(lesson.id);
	const nextIsOpen = next !== undefined && isOpen(profile, next.id);
	const isBest = before !== undefined && score > before.bestAccuracy;

	return (
		<Computer
			screen={
				<ResultsScreen
					headline={HEADLINES[stars]}
					stars={stars}
					isBest={isBest}
					result={result}
				/>
			}
			controls={
				<>
					<Link
						to="/lessons"
						className={buttonVariants({ variant: "quiet", size: "inline" })}
					>
						Lessons
					</Link>
					{stars === 1 && toPractise && (
						<Link
							to="/practice"
							search={{ keys: toPractise }}
							className={buttonVariants({ variant: "quiet", size: "inline" })}
						>
							Practise
						</Link>
					)}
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
