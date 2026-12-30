import { useHeldKeys } from "#/components/use-held-keys";
import { type Finger, fingerFor } from "#/domain/curriculum/keyboard";
import { cn } from "#/lib/utils";
import { BOARD_HEIGHT, BOARD_WIDTH, KEYS, type Key, UNIT } from "./layout";

const FINGER_COLOURS: Record<Finger["name"], { face: string; edge: string }> = {
	little: { face: "fill-orange", edge: "fill-orange-deep" },
	ring: { face: "fill-yellow", edge: "fill-yellow-deep" },
	middle: { face: "fill-green", edge: "fill-green-deep" },
	pointing: { face: "fill-blue", edge: "fill-blue-deep" },
	thumb: {
		face: "fill-violet",
		edge: "fill-violet-deep",
	},
};
const MISSED = { face: "fill-red-light", edge: "fill-red-deep" };
const BLANK = { face: "fill-blank", edge: "fill-blank-deep" };

type KeyboardProps = {
	/** Keys to show in their finger's colour. The rest are plain. */
	coloured: string;
	next?: string | null;
	missed?: string | null;
};

/** A picture of the keyboard. Give its meaning in words nearby too. */
export function Keyboard({
	coloured,
	next = null,
	missed = null,
}: KeyboardProps) {
	const held = useHeldKeys();
	// The next key goes last, so its light falls on the keys around it.
	const keys = [...KEYS].sort(
		(a, b) => Number(a.char === next) - Number(b.char === next),
	);
	return (
		<svg
			aria-hidden="true"
			viewBox={`0 0 ${BOARD_WIDTH * UNIT} ${BOARD_HEIGHT * UNIT}`}
			className="pointer-events-none relative block w-full overflow-visible"
		>
			{keys.map((key) => (
				<KeyCap
					key={key.code}
					data={key}
					coloured={key.char !== null && coloured.includes(key.char)}
					isNext={next !== null && key.char === next}
					isMissed={key.char !== null && key.char === missed}
					pressed={held.has(key.code)}
				/>
			))}
		</svg>
	);
}

type KeyCapProps = {
	data: Key;
	coloured: boolean;
	isNext: boolean;
	isMissed: boolean;
	pressed: boolean;
};

function KeyCap({ data, coloured, isNext, isMissed, pressed }: KeyCapProps) {
	const { char, label, code } = data;
	const width = data.width * UNIT;
	const finger = coloured && char !== null ? fingerFor(char) : null;
	const plain = finger ? FINGER_COLOURS[finger.name] : BLANK;
	const { face, edge } = isMissed ? MISSED : plain;
	const isLetter = char !== null && char !== " ";
	return (
		<g transform={`translate(${data.x * UNIT} ${data.y * UNIT})`}>
			{isNext && <KeyGlow width={width} />}
			<g className={isMissed ? "motion-safe:animate-shake" : undefined}>
				<rect
					x={2}
					y={4}
					width={width - 4}
					height={54}
					rx={11}
					className={edge}
				/>
				<g transform={pressed ? "translate(0 5)" : undefined}>
					<rect
						x={4}
						y={2}
						width={width - 8}
						height={47}
						rx={10}
						className={face}
					/>
					{/* The dished top of a real keycap. */}
					<rect
						x={10}
						y={6}
						width={width - 20}
						height={36}
						rx={8}
						className="fill-white/30"
					/>
					<text
						x={isLetter ? 17 : width / 2}
						y={isLetter ? 28 : 31}
						textAnchor={isLetter ? "start" : "middle"}
						className={cn(
							"font-semibold",
							finger || isMissed ? "fill-ink" : "fill-ink-soft",
							isLetter ? "text-[23px]" : "text-[17px]",
						)}
					>
						{label}
					</text>
					{(code === "KeyF" || code === "KeyJ") && (
						<rect
							x={18}
							y={34}
							width={24}
							height={4}
							rx={2}
							className="fill-ink"
						/>
					)}
				</g>
			</g>
		</g>
	);
}

/** Light spilling out from under the key to press. */
function KeyGlow({ width }: { width: number }) {
	return (
		<g className="fill-white motion-safe:animate-pulse">
			<rect
				x={-9}
				y={-8}
				width={width + 18}
				height={77}
				rx={20}
				opacity={0.45}
			/>
			<rect x={-4} y={-3} width={width + 8} height={67} rx={15} />
		</g>
	);
}
