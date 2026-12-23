import { readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { assets } from "./manifest";

test("the manifest lists exactly the files in public/assets", () => {
	const onDisk = readdirSync("public/assets", {
		recursive: true,
		withFileTypes: true,
	})
		.filter((entry) => entry.isFile() && !entry.name.startsWith("."))
		.map((entry) => `${entry.parentPath}/${entry.name}`);
	expect(assets.flatMap((asset) => asset.files).sort()).toEqual(onDisk.sort());
});

test("third-party assets link to their licence", () => {
	for (const asset of assets) {
		if (asset.license !== "original") expect(asset.licenseUrl).toBeTruthy();
	}
});
