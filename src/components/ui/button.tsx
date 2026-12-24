import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "#/lib/utils";

export const buttonVariants = cva(
	// The raised edge is drawn inside the box, so the focus ring goes round it.
	"inline-flex cursor-pointer items-center justify-center font-display forced-colors:border-2 text-ink transition-[background-color,translate] duration-75 active:translate-y-0.5 disabled:cursor-not-allowed disabled:text-ink-soft",
	{
		variants: {
			variant: {
				primary:
					"bg-yellow shadow-[inset_0_-5px_0_var(--yellow-deep)] hover:bg-[color-mix(in_oklab,var(--yellow),white_20%)] active:shadow-[inset_0_-2px_0_var(--yellow-deep)]",
				quiet:
					"bg-cap shadow-[inset_0_-5px_0_var(--cap-deep)] hover:bg-white active:shadow-[inset_0_-2px_0_var(--cap-deep)]",
			},
			size: {
				normal: "min-h-14 rounded-2xl px-7 pt-2 pb-3 text-xl",
				/** Scales with the text around it, for use on the computer. */
				inline:
					"min-h-[2.7em] rounded-[0.9em] px-[1.1em] pt-[0.3em] pb-[0.55em] text-[1.125em] leading-tight",
			},
		},
		defaultVariants: { variant: "primary", size: "normal" },
	},
);

export function Button({
	className,
	variant,
	size,
	type = "button",
	...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
	return (
		<button
			type={type}
			className={cn(buttonVariants({ variant, size }), className)}
			{...props}
		/>
	);
}
