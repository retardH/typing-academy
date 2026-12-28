import { BALLOON_COLOURS, BALLOON_PATHS } from "#/games/balloon-pop/pictures";
import { LEAF_PATH, PAD_COLOURS } from "#/games/frog-hop/pictures";

/** Fills its parent, whatever its shape. */
export function BalloonPicture() {
	return (
		<div className="flex size-full items-center justify-around bg-[#cfeffc] bg-[url(/assets/balloon-pop/meadow.svg)] bg-bottom bg-cover px-[8%]">
			{BALLOON_COLOURS.slice(0, 3).map(({ body, edge }, index) => (
				<svg
					key={body}
					aria-hidden="true"
					viewBox="0 0 168 240"
					className={index === 1 ? "mb-[14%] w-1/5" : "w-1/5"}
				>
					<path
						d={BALLOON_PATHS.string}
						className="fill-none stroke-ink"
						strokeWidth={3}
					/>
					<path d={BALLOON_PATHS.knot} fill={edge} />
					<path d={BALLOON_PATHS.round} fill={body} />
				</svg>
			))}
		</div>
	);
}

/** Where the stars are, as percentages, and how large. */
const STARS = [
	[8, 14, 5],
	[23, 80, 4],
	[31, 24, 7],
	[40, 90, 6],
	[47, 9, 4],
	[58, 75, 5],
	[66, 18, 5],
	[73, 88, 7],
	[88, 12, 6],
	[94, 79, 4],
];

/** Fills its parent, whatever its shape. */
export function RescuePicture() {
	return (
		<div className="relative flex size-full items-center justify-around bg-[#1f2350]">
			{STARS.map(([left, top, size]) => (
				<span
					key={left}
					className="absolute rounded-full bg-cap/70"
					style={{
						left: `${left}%`,
						top: `${top}%`,
						width: size,
						height: size,
					}}
				/>
			))}
			<img
				src="/assets/cosmic-rescue/ship.svg"
				alt=""
				className="w-1/4 rotate-90"
			/>
			<img src="/assets/cosmic-rescue/rock-1.svg" alt="" className="w-1/5" />
			<img src="/assets/cosmic-rescue/robot.svg" alt="" className="w-1/4" />
		</div>
	);
}

/** Fills its parent, whatever its shape. */
export function FrogPicture() {
	const { leaf, next } = PAD_COLOURS;
	return (
		<div className="relative flex size-full items-center justify-around bg-[#aae1f2] px-[4%]">
			<div className="absolute inset-x-0 top-0 h-1/5 bg-[length:auto_100%] bg-[url(/assets/frog-hop/bank-top.svg)]" />
			<div className="absolute inset-x-0 bottom-0 h-1/5 bg-[length:auto_100%] bg-[url(/assets/frog-hop/bank-bottom.svg)]" />
			{[leaf, next, leaf].map(({ body, edge }, index) => (
				<div
					key={PAD_LIFTS[index]}
					className="relative w-[30%]"
					style={{ marginBottom: PAD_LIFTS[index] }}
				>
					<svg aria-hidden="true" viewBox="30 30 160 164" className="w-full">
						<path d={LEAF_PATH} fill={edge} transform="translate(0 8)" />
						<path d={LEAF_PATH} fill={body} />
					</svg>
					{index === 0 && (
						<img
							src="/assets/frog-hop/frog-sit.svg"
							alt=""
							className="absolute inset-[4%] w-[92%]"
						/>
					)}
				</div>
			))}
		</div>
	);
}

/** How far each pad is above the lowest one. */
const PAD_LIFTS = ["0%", "14%", "4%"];

/** Fills its parent, whatever its shape. */
export function TurboPicture() {
	return (
		<div className="relative size-full bg-[#2fc06c]">
			<div className="absolute inset-x-0 inset-y-[18%] flex flex-col justify-around bg-[#a6c9cb] py-3">
				<div className="absolute inset-x-0 top-0 h-2 bg-[length:auto_100%] bg-[url(/assets/turbo-typers/kerb.svg)]" />
				<div className="absolute inset-x-0 bottom-0 h-2 bg-[length:auto_100%] bg-[url(/assets/turbo-typers/kerb.svg)]" />
				<img
					src="/assets/turbo-typers/car-2.svg"
					alt=""
					className="ml-[52%] w-1/4"
				/>
				<img
					src="/assets/turbo-typers/car-you.svg"
					alt=""
					className="ml-[14%] w-1/4"
				/>
			</div>
		</div>
	);
}
