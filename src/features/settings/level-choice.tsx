import { Choice } from "#/components/choice";
import type { Level } from "#/domain/progress/settings";
import { changeSettings, useProgress } from "#/features/progress/use-progress";

const LABELS: { value: Level; label: string }[] = [
	{ value: "easy", label: "Easy" },
	{ value: "medium", label: "Medium" },
	{ value: "hard", label: "Hard" },
];

/** Radio buttons for the saved level. Put them in a fieldset. */
export function LevelChoice() {
	const { level } = useProgress().progress.settings;
	return (
		<div className="flex flex-wrap gap-3">
			{LABELS.map(({ value, label }) => (
				<Choice
					key={value}
					type="radio"
					name="level"
					value={value}
					checked={level === value}
					onChange={() => changeSettings({ level: value })}
					className="bg-cap px-5 py-3 text-lg"
				>
					{label}
				</Choice>
			))}
		</div>
	);
}
