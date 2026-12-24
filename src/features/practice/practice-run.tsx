import { useState } from "react";
import { Computer } from "#/components/computer/computer";
import { Keyboard } from "#/components/computer/keyboard";
import { Button } from "#/components/ui/button";
import { type Practice, practiceLines } from "#/domain/practice/practice";
import { recordPractice } from "#/domain/progress/progress";
import type { SessionResult } from "#/domain/typing/session";
import { Exercise } from "#/features/lesson/exercise";
import { ResultsScreen } from "#/features/lesson/results-screen";
import { updateProgress } from "#/features/progress/use-progress";
import type { PracticeChoice } from "./practice-form";

const TITLES: Record<Practice["kind"], string> = {
	keys: "Your keys",
	words: "Words",
	weak: "Tricky keys",
};

type PracticeRunProps = {
	choice: PracticeChoice;
	profileId: string;
	/** Every key the learner has reached. */
	learned: string;
	onAgain: () => void;
	/** Go back to choosing. */
	onChange: () => void;
};

export function PracticeRun({
	choice: { practice, minutes },
	profileId,
	learned,
	onAgain,
	onChange,
}: PracticeRunProps) {
	const [lines] = useState(() =>
		practiceLines(practice, Math.floor(Math.random() * 1_000_000)),
	);
	const [result, setResult] = useState<SessionResult | null>(null);
	const keys = practice.kind === "keys" ? `${practice.keys} ` : learned;

	function finish(finished: SessionResult) {
		if (finished.correct + finished.mistakes === 0) return onChange();
		setResult(finished);
		updateProgress((latest) => recordPractice(latest, profileId, finished));
	}

	if (!result)
		return (
			<Exercise
				heading={TITLES[practice.kind]}
				lines={lines}
				keys={keys}
				timeLimitMs={minutes === null ? null : minutes * 60_000}
				canFinish
				onDone={finish}
			/>
		);

	return (
		<Computer
			screen={<ResultsScreen headline="Good practice!" result={result} />}
			controls={
				<>
					<Button variant="quiet" size="inline" onClick={onChange}>
						Change practice
					</Button>
					<Button size="inline" onClick={onAgain}>
						Go again
					</Button>
				</>
			}
			keyboard={<Keyboard coloured={keys} />}
		/>
	);
}
