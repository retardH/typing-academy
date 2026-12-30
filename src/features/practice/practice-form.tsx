import { type FormEvent, useState } from "react";
import { Choice } from "#/components/choice";
import { Button } from "#/components/ui/button";
import {
	hasWordsFor,
	type Practice,
	weakLearnedKeys,
} from "#/domain/practice/practice";
import type { Profile } from "#/domain/progress/progress";
import { KeyPicker } from "./key-picker";

export type PracticeChoice = {
	practice: Practice;
	/** Null for no timer. */
	minutes: number | null;
};

const TIMES = [
	{ value: "", label: "No timer" },
	{ value: "1", label: "1 minute" },
	{ value: "3", label: "3 minutes" },
	{ value: "5", label: "5 minutes" },
];

type PracticeFormProps = {
	profile: Profile;
	/** Every key the learner has reached. */
	learned: string;
	/** Keys to tick at first. The newest two if none are given. */
	suggested: string;
	onStart: (choice: PracticeChoice) => void;
};

export function PracticeForm({
	profile,
	learned,
	suggested,
	onStart,
}: PracticeFormProps) {
	const [kind, setKind] = useState("keys");
	const [needsKey, setNeedsKey] = useState(false);
	const letters = [...learned].filter((key) => key !== " ");
	const ticked = letters.filter((key) => suggested.includes(key));
	const initial = ticked.length > 0 ? ticked : letters.slice(-2);
	const weak = weakLearnedKeys(profile.keyAttempts, learned);
	const hasWords = hasWordsFor(learned);

	const kinds = [
		{ value: "keys", label: "My keys", note: "Choose them below" },
		{
			value: "words",
			label: "Words",
			note: hasWords ? "Made from keys you know" : "Opens after lesson 4",
			disabled: !hasWords,
		},
		{
			value: "weak",
			label: "Tricky keys",
			note: weak
				? [...weak]
						.slice(0, 4)
						.map((key) => key.toUpperCase())
						.join(" ")
				: "None right now",
			disabled: !weak,
		},
	];

	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const data = new FormData(event.currentTarget);
		const minutes = Number(data.get("minutes")) || null;
		if (kind === "words")
			return onStart({ practice: { kind, learned }, minutes });
		if (kind === "weak")
			return onStart({ practice: { kind, learned, weak }, minutes });
		const keys = data.getAll("key").join("");
		setNeedsKey(!keys);
		if (keys) onStart({ practice: { kind: "keys", keys }, minutes });
	}

	return (
		<form onSubmit={submit} className="grid gap-7">
			<fieldset>
				<legend className="mb-2 font-semibold text-lg">
					What do you want to practise?
				</legend>
				<div className="flex flex-wrap gap-3">
					{kinds.map(({ value, label, note, disabled }) => (
						<Choice
							key={value}
							type="radio"
							name="kind"
							value={value}
							checked={kind === value}
							disabled={disabled}
							onChange={() => setKind(value)}
							className="min-w-44 bg-cap px-5 py-3 has-disabled:bg-transparent"
						>
							<span className="font-display text-xl">{label}</span>
							<span>{note}</span>
						</Choice>
					))}
				</div>
			</fieldset>
			{kind === "keys" && (
				<fieldset aria-describedby={needsKey ? "needs-key" : undefined}>
					<legend className="mb-2 font-semibold text-lg">Pick your keys</legend>
					<KeyPicker
						learned={learned}
						initial={initial}
						onPick={() => setNeedsKey(false)}
					/>
					{needsKey && (
						<p id="needs-key" role="alert" className="mt-3 font-semibold">
							Pick at least one key first.
						</p>
					)}
				</fieldset>
			)}
			<fieldset>
				<legend className="mb-2 font-semibold text-lg">For how long?</legend>
				<div className="flex flex-wrap gap-3">
					{TIMES.map(({ value, label }) => (
						<Choice
							key={value}
							type="radio"
							name="minutes"
							value={value}
							defaultChecked={value === ""}
							className="bg-cap px-5 py-3 text-lg"
						>
							{label}
						</Choice>
					))}
				</div>
			</fieldset>
			<div>
				<Button type="submit">Start</Button>
			</div>
		</form>
	);
}
