import { FINGER_COLOURS } from "#/components/computer/finger-colours";
import type { Finger } from "#/domain/curriculum/keyboard";
import { cn } from "#/lib/utils";

const WIDTH = 240;
const HEIGHT = 272;

type FingerShape = {
	name: Finger["name"];
	/** The knuckle, which the finger turns about. */
	x: number;
	y: number;
	length: number;
	/** Half the width at the knuckle. */
	base: number;
	/** Half the width near the tip. */
	tip: number;
	/** Degrees. */
	turn: number;
};

/** Left hand, seen from above. The right hand is its mirror image. */
const FINGERS: FingerShape[] = [
	{
		name: "thumb",
		x: 146,
		y: 208,
		length: 112,
		base: 23,
		tip: 15,
		turn: 43,
	},
	{
		name: "little",
		x: 49,
		y: 152,
		length: 88,
		base: 15,
		tip: 12,
		turn: -17,
	},
	{
		name: "ring",
		x: 78,
		y: 138,
		length: 117,
		base: 17,
		tip: 13.5,
		turn: -7,
	},
	{
		name: "middle",
		x: 111,
		y: 133,
		length: 127,
		base: 17.5,
		tip: 14,
		turn: 1,
	},
	{
		name: "pointing",
		x: 143,
		y: 140,
		length: 114,
		base: 17,
		tip: 13.5,
		turn: 10,
	},
];

/** The back of the hand, from the knuckles down to the wrist. */
const BACK =
	"M34 156 C38 143 53 142 62 144 C70 131 86 129 94 132 C103 124 119 125 126 131 C138 126 154 131 160 144 C162 151 160 158 159 165 C171 163 186 177 188 193 C178 208 162 226 153 240 C145 252 142 260 142 272 L62 272 C62 246 54 232 45 212 C37 194 31 174 34 156 Z";

/** Drawn pointing up from 0,0, a little wider at the middle joint. */
function fingerPath({ length, base, tip }: FingerShape) {
	const joint = -length * 0.5;
	const end = -length + tip;
	const wide = (base + tip) / 2 + 0.5;
	return [
		`M${-base} 14`,
		`C${-base} ${joint * 0.4} ${-wide} ${joint * 0.7} ${-wide} ${joint}`,
		`C${-wide} ${joint * 1.2} ${-tip} ${end + 10} ${-tip} ${end}`,
		`C${-tip} ${-length - 1} ${tip} ${-length - 1} ${tip} ${end}`,
		`C${tip} ${end + 10} ${wide} ${joint * 1.2} ${wide} ${joint}`,
		`C${wide} ${joint * 0.7} ${base} ${joint * 0.4} ${base} 14`,
		"Z",
	].join(" ");
}

const place = ({ x, y, turn }: FingerShape) =>
	`translate(${x} ${y}) rotate(${turn})`;

type HandProps = {
	side: "left" | "right";
	/** The finger to light up. */
	active: Finger | null;
	className?: string;
};

/** A picture of one hand. Give its meaning in words nearby too. */
export function Hand({ side, active, className }: HandProps) {
	const isActive = ({ name }: FingerShape) =>
		active?.name === name && (active.hand === side || active.hand === "either");
	return (
		<svg
			aria-hidden="true"
			viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
			className={cn("block", className)}
		>
			<g
				transform={
					side === "right" ? `translate(${WIDTH} 0) scale(-1 1)` : undefined
				}
			>
				{/* Outlines go behind every part, so none show where parts join. */}
				<g className="fill-ink-soft stroke-ink-soft" strokeWidth={5}>
					<path d={BACK} />
					{FINGERS.map((shape) => (
						<path
							key={shape.name}
							d={fingerPath(shape)}
							transform={place(shape)}
						/>
					))}
				</g>
				{FINGERS.map((shape) => (
					<FingerPicture
						key={shape.name}
						shape={shape}
						faded={active !== null && !isActive(shape)}
					/>
				))}
				<path d={BACK} className="fill-cap" />
				<g
					className="fill-none stroke-cap-deep"
					strokeWidth={3}
					strokeLinecap="round"
				>
					{/* Knuckles, then the tendons behind them. */}
					<path d="M44 160 q7 -6 14 -2 M72 149 q8 -6 15 -1 M104 145 q8 -6 15 0 M135 150 q8 -5 14 2" />
					<path
						d="M58 172 Q66 192 74 206 M82 164 Q86 186 90 204 M111 160 Q111 184 108 204 M139 166 Q134 188 126 206"
						opacity={0.45}
					/>
				</g>
			</g>
		</svg>
	);
}

type FingerPictureProps = {
	shape: FingerShape;
	faded: boolean;
};

function FingerPicture({ shape, faded }: FingerPictureProps) {
	const { name, length, tip } = shape;
	const { face, line } = FINGER_COLOURS[name];
	const path = fingerPath(shape);
	const nail = tip * 0.68;
	const crease = -length * (name === "thumb" ? 0.58 : 0.5);
	return (
		<g transform={place(shape)}>
			<path d={path} className={face} />
			<rect
				x={-nail}
				y={-length + 4}
				width={nail * 2}
				height={tip * 1.55}
				rx={nail * 0.85}
				className="fill-white/65"
			/>
			<path
				d={`M${-tip * 0.5} ${crease - 3} q${tip * 0.5} -4 ${tip} 0 M${-tip * 0.6} ${crease + 3} q${tip * 0.6} 4 ${tip * 1.2} 0`}
				className={cn("fill-none", line)}
				strokeWidth={2.5}
				strokeLinecap="round"
			/>
			{/* A cover, because a see-through finger would show the outlines. */}
			{faded && <path d={path} className="fill-case/65" />}
		</g>
	);
}
