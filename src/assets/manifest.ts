export type AssetEntry = {
	name: string;
	author: string;
	sourceUrl: string;
	license: "CC0-1.0" | "CC-BY-4.0" | "OFL-1.1" | "original";
	/** Null only for our own work. */
	licenseUrl: string | null;
	checkedOn: string;
	/** Paths from the repository root. */
	files: string[];
	modifications: string;
};

/** Every file in public/assets must be listed here; a test checks this. */
export const assets: AssetEntry[] = [
	{
		name: "Press Start 2P",
		author: "The Press Start 2P Project Authors (cody@zone38.net)",
		sourceUrl: "https://fonts.google.com/specimen/Press+Start+2P",
		license: "OFL-1.1",
		licenseUrl: "https://openfontlicense.org",
		checkedOn: "2026-12-23",
		files: [
			"public/assets/fonts/press-start-2p.woff2",
			"public/assets/fonts/press-start-2p-OFL.txt",
		],
		modifications: "Latin subset, as packaged by Fontsource 5.3.1. Renamed.",
	},
	{
		name: "Atkinson Hyperlegible Next",
		author: "The Atkinson Hyperlegible Next Project Authors",
		sourceUrl: "https://github.com/googlefonts/atkinson-hyperlegible-next",
		license: "OFL-1.1",
		licenseUrl: "https://openfontlicense.org",
		checkedOn: "2026-12-23",
		files: [
			"public/assets/fonts/atkinson-hyperlegible-next.woff2",
			"public/assets/fonts/atkinson-hyperlegible-next-OFL.txt",
		],
		modifications: "Latin subset, as packaged by Fontsource 5.3.1. Renamed.",
	},
];
