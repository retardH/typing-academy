import { PixelArt } from "#/components/pixel-art";

const FILLED = [
	"000010000",
	"000111000",
	"000111000",
	"111111111",
	"011111110",
	"001111100",
	"011111110",
	"011101110",
	"110000011",
];
const OUTLINE = [
	"000010000",
	"000101000",
	"000101000",
	"111000111",
	"010000010",
	"001000100",
	"010010010",
	"010101010",
	"110000011",
];

export function Stars({ earned }: { earned: 0 | 1 | 2 | 3 }) {
	return (
		<span
			role="img"
			aria-label={`${earned} of 3 stars`}
			className="inline-flex gap-3"
		>
			{[1, 2, 3].map((star) => (
				<span key={star} className="relative">
					{star <= earned && (
						<span className="absolute text-sun">
							<PixelArt rows={FILLED} pixel={5} />
						</span>
					)}
					<span className="relative">
						<PixelArt rows={OUTLINE} pixel={5} />
					</span>
				</span>
			))}
		</span>
	);
}
