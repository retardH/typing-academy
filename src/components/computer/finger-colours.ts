import type { Finger } from "#/domain/curriculum/keyboard";

export const FINGER_COLOURS: Record<
	Finger["name"],
	{ face: string; edge: string; line: string }
> = {
	little: {
		face: "fill-orange",
		edge: "fill-orange-deep",
		line: "stroke-orange-deep",
	},
	ring: {
		face: "fill-yellow",
		edge: "fill-yellow-deep",
		line: "stroke-yellow-deep",
	},
	middle: {
		face: "fill-green",
		edge: "fill-green-deep",
		line: "stroke-green-deep",
	},
	pointing: {
		face: "fill-blue",
		edge: "fill-blue-deep",
		line: "stroke-blue-deep",
	},
	thumb: {
		face: "fill-violet",
		edge: "fill-violet-deep",
		line: "stroke-violet-deep",
	},
};
