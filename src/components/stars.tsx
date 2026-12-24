const STAR =
	"M20 3.5 25 14.2 36.7 15.7 28.1 23.8 30.3 35.4 20 29.7 9.7 35.4 11.9 23.8 3.3 15.7 15 14.2Z";

/** Earned stars are filled; the rest are outlines in the text colour. */
export function Stars({ earned }: { earned: 0 | 1 | 2 | 3 }) {
	return (
		<span
			role="img"
			aria-label={`${earned} of 3 stars`}
			className="inline-flex gap-[0.25em]"
		>
			{[1, 2, 3].map((star) => (
				<svg
					key={star}
					aria-hidden="true"
					viewBox="0 0 40 40"
					className="size-[2.75em] stroke-current"
					strokeWidth={3.5}
					strokeLinejoin="round"
				>
					<path
						d={STAR}
						className={star <= earned ? "fill-yellow" : "fill-none"}
					/>
				</svg>
			))}
		</span>
	);
}
