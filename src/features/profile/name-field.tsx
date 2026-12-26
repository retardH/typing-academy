import { type FormEvent, useId } from "react";
import { MAX_NAME_LENGTH } from "#/domain/progress/progress";

type NameFieldProps = { label: string; hint?: string; defaultValue?: string };

export function NameField({ label, hint, defaultValue }: NameFieldProps) {
	const id = useId();
	const hintId = useId();

	const explain = (event: FormEvent<HTMLInputElement>) =>
		event.currentTarget.setCustomValidity("Type a nickname first.");
	const clear = (event: FormEvent<HTMLInputElement>) =>
		event.currentTarget.setCustomValidity("");

	return (
		<div className="grid justify-items-start gap-2">
			<label htmlFor={id} className="font-semibold text-lg">
				{label}
			</label>
			<input
				id={id}
				name="name"
				required
				pattern=".*\S.*"
				maxLength={MAX_NAME_LENGTH}
				defaultValue={defaultValue}
				autoComplete="off"
				spellCheck={false}
				aria-describedby={hint ? hintId : undefined}
				onInvalid={explain}
				onInput={clear}
				className="min-h-13 w-full max-w-72 rounded-xl border-2 bg-cap px-4 text-xl"
			/>
			{hint && (
				<p id={hintId} className="text-ink-soft">
					{hint}
				</p>
			)}
		</div>
	);
}
