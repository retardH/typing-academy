/** Draws a small picture from rows of characters. Unlisted ones are clear. */
export function PixelArt({
	rows,
	pixel,
	colors = { "1": "fill-current" },
}: {
	rows: string[];
	/** The size of one pixel, in sixteenths of the text size. */
	pixel: number;
	/** The fill class for each character. */
	colors?: Record<string, string>;
}) {
	const width = rows[0].length;
	const pathFor = (color: string) =>
		rows
			.flatMap((row, y) =>
				[...row].map((cell, x) => (cell === color ? `M${x} ${y}h1v1h-1z` : "")),
			)
			.join("");
	return (
		<svg
			aria-hidden="true"
			width={`${(width * pixel) / 16}em`}
			height={`${(rows.length * pixel) / 16}em`}
			viewBox={`0 0 ${width} ${rows.length}`}
			shapeRendering="crispEdges"
		>
			{Object.entries(colors).map(([color, fill]) => (
				<path key={color} d={pathFor(color)} className={fill} />
			))}
		</svg>
	);
}
