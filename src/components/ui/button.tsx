import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "#/lib/utils";

const buttonVariants = cva(
	"pixel-box m-1 inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 px-6 pt-3 pb-4.5 font-pixel text-base active:translate-y-1 active:[--pixel-inset:0_0_transparent] disabled:cursor-not-allowed disabled:bg-mist disabled:text-ink-soft disabled:[--pixel-inset:0_0_transparent]",
	{
		variants: {
			variant: {
				primary: "bg-grape text-paper pixel-raised-grape-deep",
				secondary: "bg-sun text-ink pixel-raised-sun-deep",
				quiet: "bg-paper text-ink pixel-raised-sky",
			},
		},
		defaultVariants: { variant: "primary" },
	},
);

export function Button({
	className,
	variant,
	type = "button",
	...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
	return (
		<button
			type={type}
			className={cn(buttonVariants({ variant }), className)}
			{...props}
		/>
	);
}
