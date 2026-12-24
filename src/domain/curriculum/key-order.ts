type LessonKeys = {
	id: string;
	/** Keys met for the first time. Empty in reviews and word lessons. */
	newKeys: string;
	/** Every key reached by the end of the lesson, Space included. */
	keys: string;
};

const NEW_KEYS = [
	// Finger placement, then the rest of the home row and a review.
	...["fj", "dk", "sl", "a;", "gh", ""],
	// Upper row and a review.
	...["ei", "ru", "to", "wy", "qp", ""],
	// Bottom row and a review.
	...["vm", "cn", "bx", "z,.", ""],
	// Short, medium and longer words.
	...["", "", ""],
];

/** The order in which the 20 lessons bring in keys. */
export const lessonKeys: LessonKeys[] = NEW_KEYS.map((newKeys, index) => ({
	id: String(index + 1),
	newKeys,
	keys: `${NEW_KEYS.slice(0, index + 1).join("")} `,
}));
