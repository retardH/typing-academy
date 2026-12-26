import type { ComponentProps } from "react";
import { cn } from "#/lib/utils";

type ChoiceProps = Omit<ComponentProps<"input">, "type"> & {
	type: "radio" | "checkbox";
};

/** A radio button or checkbox that looks like a tile. For use on plastic. */
export function Choice({ className, children, ...input }: ChoiceProps) {
	return (
		<label
			className={cn(
				"relative grid cursor-pointer justify-items-center gap-1 rounded-2xl border-3 border-transparent p-2 text-center not-has-disabled:not-has-checked:hover:bg-[color-mix(in_oklab,var(--yellow)_25%,var(--cap))] has-disabled:cursor-not-allowed has-checked:border-ink has-checked:bg-yellow has-disabled:text-ink-soft has-focus-visible:outline-2 has-focus-visible:outline-ink has-focus-visible:outline-offset-2 transition-all",
				className,
			)}
		>
			<input {...input} className="peer sr-only" />
			{children}
		</label>
	);
}
