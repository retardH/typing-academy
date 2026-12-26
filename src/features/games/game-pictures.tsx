import { BALLOON_COLOURS, BALLOON_PATHS } from "#/games/balloon-pop/pictures";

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
