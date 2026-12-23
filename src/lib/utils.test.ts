import { expect, test } from "vitest";
import { cn } from "#/lib/utils";

test("cn lets the later Tailwind class win", () => {
	expect(cn("p-2", "p-4")).toBe("p-4");
});
