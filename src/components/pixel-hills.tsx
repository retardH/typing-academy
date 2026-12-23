const WIDTH = 320;
const HEIGHT = 60;
const STEP = 4;

/** A stepped hill line, filled down to the bottom edge. */
function hill(base: number, height: number, waves: number, shift: number) {
	let path = `M0 ${HEIGHT}`;
	for (let x = 0; x < WIDTH; x += STEP) {
		const wave = Math.sin((x / WIDTH) * Math.PI * 2 * waves + shift);
		const y = Math.round((base - wave * height) / STEP) * STEP;
		path += `V${y}h${STEP}`;
	}
	return `${path}V${HEIGHT}z`;
}

const FAR = hill(26, 14, 1.5, 0.6);
const NEAR = hill(42, 7, 2, 2.4);

export function PixelHills({ className }: { className?: string }) {
	return (
		<svg
			aria-hidden="true"
			className={className}
			viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
			preserveAspectRatio="xMidYMax slice"
			shapeRendering="crispEdges"
		>
			<path d={FAR} className="fill-leaf" />
			<path d={NEAR} className="fill-leaf-deep" />
		</svg>
	);
}
