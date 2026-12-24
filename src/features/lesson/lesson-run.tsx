import { useState } from "react";
import { Computer } from "#/components/computer/computer";
import { Keyboard } from "#/components/computer/keyboard";
import { Button } from "#/components/ui/button";
import type { Lesson } from "#/domain/curriculum/lessons";
import {
	type LessonRecord,
	type Profile,
	recordLesson,
} from "#/domain/progress/progress";
import { combineResults } from "#/domain/stats/stats";
import type { SessionResult } from "#/domain/typing/session";
import { updateProgress } from "#/features/progress/use-progress";
import { Exercise } from "./exercise";
import { LessonResults } from "./lesson-results";

type Stage =
	| { name: "typing" }
	| { name: "between" }
	| { name: "results"; result: SessionResult; before?: LessonRecord };

type LessonRunProps = {
	lesson: Lesson;
	profile: Profile;
	onAgain: () => void;
};

export function LessonRun({ lesson, profile, onAgain }: LessonRunProps) {
	const [partIndex, setPartIndex] = useState(0);
	const [results, setResults] = useState<SessionResult[]>([]);
	const [stage, setStage] = useState<Stage>({ name: "typing" });
	const part = lesson.parts[partIndex];

	function finishPart(result: SessionResult) {
		const scored = part.scored ? [...results, result] : results;
		setResults(scored);
		if (partIndex < lesson.parts.length - 1) {
			setStage({ name: "between" });
			return;
		}
		const total = combineResults(scored);
		setStage({
			name: "results",
			result: total,
			before: profile.lessons[lesson.id],
		});
		updateProgress((latest) =>
			recordLesson(latest, profile.id, lesson.id, total),
		);
	}

	function startNextPart() {
		setPartIndex(partIndex + 1);
		setStage({ name: "typing" });
	}

	if (stage.name === "results")
		return (
			<LessonResults
				keys={lesson.keys}
				result={stage.result}
				before={stage.before}
				onAgain={onAgain}
			/>
		);

	if (stage.name === "between")
		return (
			<Computer
				screen={
					<>
						<h2 className="font-screen text-[2.25em]">Good work!</h2>
						<p className="text-[1.25em]">
							Next: {lesson.parts[partIndex + 1].title}
						</p>
					</>
				}
				controls={
					<Button autoFocus size="inline" onClick={startNextPart}>
						Continue
					</Button>
				}
				keyboard={<Keyboard coloured={lesson.keys} />}
			/>
		);

	return (
		<Exercise
			key={partIndex}
			heading={`Part ${partIndex + 1} of ${lesson.parts.length}: ${part.title}`}
			part={part}
			keys={lesson.keys}
			onDone={finishPart}
		/>
	);
}
