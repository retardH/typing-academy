import { PixelArt } from "#/components/pixel-art";
import { cn } from "#/lib/utils";

type KeycapProps = {
	label: string;
	/** "next" points an arrow at the key; "missed" marks it with a cross. */
	state?: "idle" | "next" | "missed";
	pressed?: boolean;
	size?: "normal" | "giant";
};

const BACKGROUND = { idle: "bg-paper", next: "bg-sun", missed: "bg-coral" };
const EDGE = {
	idle: "pixel-raised-sky",
	next: "pixel-raised-sun-deep",
	missed: "pixel-raised-coral-deep",
};

export function Keycap({
	label,
	state = "idle",
	pressed = false,
	size = "normal",
}: KeycapProps) {
	const giant = size === "giant";
	const hasBump = label === "F" || label === "J";
	return (
		<span
			className={cn(
				"pixel-box relative m-1 inline-flex select-none items-center justify-center font-bold text-ink",
				giant ? "size-40 pb-2 text-7xl" : "size-14 pb-1.5 text-2xl",
				BACKGROUND[state],
				pressed ? "translate-y-1.5" : EDGE[state],
				state === "missed" && "motion-safe:animate-nudge",
			)}
		>
			{state === "next" && (
				<Marker rows={["1111111", "0111110", "0011100", "0001000"]} />
			)}
			{state === "missed" && (
				<Marker rows={["11011", "01110", "00100", "01110", "11011"]} />
			)}
			{label}
			{hasBump && (
				<span
					className={cn(
						"absolute bg-current",
						giant ? "bottom-5 h-1.5 w-9" : "bottom-2.5 h-[3px] w-4",
					)}
				/>
			)}
		</span>
	);
}

function Marker({ rows }: { rows: string[] }) {
	return (
		<span className="absolute bottom-full mb-2.5">
			<PixelArt rows={rows} pixel={4} />
		</span>
	);
}
