import { type MouseEvent, useId, useState } from "react";
import { Computer } from "#/components/computer/computer";
import { Keyboard } from "#/components/computer/keyboard";
import { Button } from "#/components/ui/button";
import { buildParts } from "#/domain/curriculum/lesson-parts";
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

/** Long enough for keys pressed just after the last letter to be over. */
const IGNORE_KEYS_MS = 500;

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
	const [parts] = useState(() =>
		buildParts(lesson, Math.floor(Math.random() * 1_000_000)),
	);
	const [partIndex, setPartIndex] = useState(0);
	const [results, setResults] = useState<SessionResult[]>([]);
	const [stage, setStage] = useState<Stage>({ name: "typing" });
	const part = parts[partIndex];
	const isNew = Object.keys(profile.lessons).length === 0;

	function finishPart(result: SessionResult) {
		const scored = part.scored ? [...results, result] : results;
		setResults(scored);
		if (partIndex < parts.length - 1) {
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
				lesson={lesson}
				profile={profile}
				result={stage.result}
				before={stage.before}
				onAgain={onAgain}
			/>
		);

	if (stage.name === "between")
		return (
			<BetweenParts
				nextTitle={parts[partIndex + 1].title}
				keys={lesson.keys}
				onContinue={startNextPart}
			/>
		);

	return (
		<Exercise
			key={partIndex}
			heading={`Part ${partIndex + 1} of ${parts.length}: ${part.title}`}
			lines={part.lines}
			keys={lesson.keys}
			guideFirst={partIndex === 0 && isNew}
			onDone={finishPart}
		/>
	);
}

type BetweenPartsProps = {
	nextTitle: string;
	keys: string;
	onContinue: () => void;
};

function BetweenParts({ nextTitle, keys, onContinue }: BetweenPartsProps) {
	const messageId = useId();
	const [shownAt] = useState(() => performance.now());

	function handleClick({ detail, timeStamp }: MouseEvent) {
		// The button has the focus, so one Space too many would press it.
		// Clicks made with a key have a detail of 0.
		if (detail === 0 && timeStamp - shownAt < IGNORE_KEYS_MS) return;
		onContinue();
	}

	return (
		<Computer
			screen={
				<div id={messageId} className="grid gap-[0.5em]">
					<h2 className="font-screen text-[2.25em]">Good work!</h2>
					<p className="text-[1.25em]">Next: {nextTitle}</p>
				</div>
			}
			controls={
				<Button
					autoFocus
					aria-describedby={messageId}
					size="inline"
					onClick={handleClick}
				>
					Continue
				</Button>
			}
			keyboard={<Keyboard coloured={keys} />}
		/>
	);
}
