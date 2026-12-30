import { Choice } from "#/components/choice";
import { KEY_ROWS, keyLabel } from "#/domain/curriculum/keyboard";
import { cn } from "#/lib/utils";

/** How far each row sits to the right, as on a real keyboard. */
const INDENTS = ["", "sm:ml-4", "sm:ml-11"];

const SIZE = "size-13 rounded-2xl content-center p-0 font-semibold text-xl";

type KeyPickerProps = {
	/** The keys that can be picked. The rest are shown flat. */
	learned: string;
	/** The keys to tick at first. */
	initial: string[];
	onPick: () => void;
};

/** Checkboxes called "key", laid out like the keyboard. */
export function KeyPicker({ learned, initial, onPick }: KeyPickerProps) {
	return (
		<div className="grid gap-2">
			{KEY_ROWS.map((row, index) => (
				<div key={row} className={cn("flex flex-wrap gap-2", INDENTS[index])}>
					{[...row].map((key) =>
						learned.includes(key) ? (
							<Choice
								key={key}
								type="checkbox"
								name="key"
								value={key}
								aria-label={keyLabel(key)}
								defaultChecked={initial.includes(key)}
								onChange={onPick}
								className={cn(SIZE, "bg-cap")}
							>
								<span aria-hidden="true">{key.toUpperCase()}</span>
							</Choice>
						) : (
							// Too small a window for the layout has no room for these.
							<span
								key={key}
								aria-hidden="true"
								className={cn(
									SIZE,
									"hidden bg-blank text-center text-ink-soft sm:grid",
								)}
							>
								{key.toUpperCase()}
							</span>
						),
					)}
				</div>
			))}
		</div>
	);
}
