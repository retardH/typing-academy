import type { ComponentProps } from "react";
import { cn } from "#/lib/utils";

/** A slab of the same plastic as the computer. */
export function Panel({ className, ...props }: ComponentProps<"section">) {
	return (
		<section
			className={cn(
				"plastic mb-2 rounded-3xl bg-case p-8 text-ink shadow-[0_8px_0_var(--case-deep)]",
				className,
			)}
			{...props}
		/>
	);
}
