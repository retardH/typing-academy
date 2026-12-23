import { expect, test } from "vitest";
import { KEY_ROWS } from "#/domain/curriculum/keyboard";
import { BOARD_WIDTH, KEYS } from "./layout";

test("every row is the full width of the board", () => {
	for (const y of [0, 1, 2, 3]) {
		const width = KEYS.filter((key) => key.y === y).reduce(
			(total, key) => total + key.width,
			0,
		);
		expect(width).toBe(BOARD_WIDTH);
	}
});

test("every taught key is on the board once", () => {
	const onBoard = KEYS.flatMap((key) => key.char ?? []);
	expect(onBoard.sort()).toEqual([...`${KEY_ROWS.join("")} `].sort());
});
