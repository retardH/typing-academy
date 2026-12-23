/** Draws a small picture from rows of 0s and 1s. */
export function PixelArt({ rows, pixel }: { rows: string[]; pixel: number }) {
	const width = rows[0].length;
	const path = rows
		.flatMap((row, y) =>
			[...row].map((cell, x) => (cell === "1" ? `M${x} ${y}h1v1h-1z` : "")),
		)
		.join("");
	return (
		<svg
			aria-hidden="true"
			width={width * pixel}
			height={rows.length * pixel}
			viewBox={`0 0 ${width} ${rows.length}`}
			shapeRendering="crispEdges"
			fill="currentColor"
		>
			<path d={path} />
		</svg>
	);
}
