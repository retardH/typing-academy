import { cn } from "#/lib/utils";

const COLOURS = ["bg-orange", "bg-yellow", "bg-green", "bg-blue", "bg-violet"];

/** The site's badge: one stripe for each finger colour. */
export function Stripes({ className }: { className?: string }) {
	return (
		<div aria-hidden="true" className={cn("flex flex-col", className)}>
			{COLOURS.map((colour) => (
				<span key={colour} className={cn("flex-1", colour)} />
			))}
		</div>
	);
}
