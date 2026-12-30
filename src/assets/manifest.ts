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
		name: "Site icons",
		author: "Retro Typing Academy",
		sourceUrl: "",
		license: "original",
		licenseUrl: null,
		checkedOn: "2026-12-30",
		files: [
			"public/assets/android-chrome-192x192.png",
			"public/assets/android-chrome-512x512.png",
			"public/assets/apple-touch-icon.png",
			"public/assets/favicon-16x16.png",
			"public/assets/favicon-32x32.png",
			"public/assets/favicon.ico",
			"public/assets/site.webmanifest",
		],
		modifications: "None",
	},
	{
		name: "Background shapes",
		author: "Retro Typing Academy",
		sourceUrl: "",
		license: "original",
		licenseUrl: null,
		checkedOn: "2026-12-25",
		files: ["public/assets/background.svg"],
		modifications: "None",
	},
	{
		name: "Background Elements Remastered",
		author: "Kenney",
		sourceUrl: "https://kenney.nl/assets/background-elements-remastered",
		license: "CC0-1.0",
		licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
		checkedOn: "2026-12-25",
		files: ["public/assets/balloon-pop/meadow.svg"],
		modifications:
			"One scene from vector_backgrounds.svg, cropped to 16:9, without its three large trees.",
	},
	{
		name: "Space Shooter Remastered",
		author: "Kenney",
		sourceUrl: "https://kenney.nl/assets/space-shooter-remastered",
		license: "CC0-1.0",
		licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
		checkedOn: "2026-12-25",
		files: [
			"public/assets/cosmic-rescue/ship.svg",
			"public/assets/cosmic-rescue/rock-1.svg",
			"public/assets/cosmic-rescue/rock-2.svg",
			"public/assets/cosmic-rescue/rock-3.svg",
			"public/assets/cosmic-rescue/rock-4.svg",
			"public/assets/cosmic-rescue/cell.svg",
			"public/assets/sounds/bump.wav",
		],
		modifications:
			"Single pictures cut out of sheet.svg and renamed. sfx_shieldDown converted to mono WAV and renamed.",
	},
	{
		name: "Lost robot",
		author: "Retro Typing Academy",
		sourceUrl: "",
		license: "original",
		licenseUrl: null,
		checkedOn: "2026-12-25",
		files: ["public/assets/cosmic-rescue/robot.svg"],
		modifications: "None",
	},
	{
		name: "Frog and pond",
		author: "Retro Typing Academy",
		sourceUrl: "",
		license: "original",
		licenseUrl: null,
		checkedOn: "2026-12-28",
		files: [
			"public/assets/frog-hop/bank-bottom.svg",
			"public/assets/frog-hop/bank-top.svg",
			"public/assets/frog-hop/frog-leap.svg",
			"public/assets/frog-hop/frog-sit.svg",
			"public/assets/frog-hop/frog-swim.svg",
			"public/assets/frog-hop/pond.svg",
			"public/assets/frog-hop/water.svg",
		],
		modifications: "None",
	},
	{
		name: "Racing Pack",
		author: "Kenney",
		sourceUrl: "https://kenney.nl/assets/racing-pack",
		license: "CC0-1.0",
		licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
		checkedOn: "2026-12-28",
		files: [
			"public/assets/turbo-typers/car-1.svg",
			"public/assets/turbo-typers/car-2.svg",
			"public/assets/turbo-typers/car-3.svg",
			"public/assets/turbo-typers/car-you.svg",
			"public/assets/turbo-typers/kerb.svg",
			"public/assets/turbo-typers/tree.svg",
		],
		modifications:
			"Single pictures cut out of vector_objects.svg and vector_roads.svg, and renamed. The cars are turned to the right.",
	},
	{
		name: "Road",
		author: "Retro Typing Academy",
		sourceUrl: "",
		license: "original",
		licenseUrl: null,
		checkedOn: "2026-12-27",
		files: ["public/assets/turbo-typers/road.svg"],
		modifications: "None",
	},
	{
		name: "Interface Sounds",
		author: "Kenney",
		sourceUrl: "https://kenney.nl/assets/interface-sounds",
		license: "CC0-1.0",
		licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
		checkedOn: "2026-12-25",
		files: [
			"public/assets/sounds/pop.wav",
			"public/assets/sounds/mistake.wav",
			"public/assets/sounds/wave.wav",
		],
		modifications:
			"drop_003, error_004 and confirmation_001, converted to mono WAV and renamed.",
	},
	{
		name: "Music Jingles",
		author: "Kenney",
		sourceUrl: "https://kenney.nl/assets/music-jingles",
		license: "CC0-1.0",
		licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
		checkedOn: "2026-12-25",
		files: ["public/assets/sounds/finish.wav"],
		modifications: "jingles_STEEL02, converted to 22 kHz mono WAV and renamed.",
	},
	{
		name: "Righteous",
		author: "Astigmatic",
		sourceUrl: "https://fonts.google.com/specimen/Righteous",
		license: "OFL-1.1",
		licenseUrl: "https://openfontlicense.org",
		checkedOn: "2026-12-23",
		files: [
			"public/assets/fonts/righteous.woff2",
			"public/assets/fonts/righteous-OFL.txt",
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
	{
		name: "Atkinson Hyperlegible Mono",
		author: "The Atkinson Hyperlegible Mono Project Authors",
		sourceUrl: "https://github.com/googlefonts/atkinson-hyperlegible-next-mono",
		license: "OFL-1.1",
		licenseUrl: "https://openfontlicense.org",
		checkedOn: "2026-12-23",
		files: [
			"public/assets/fonts/atkinson-hyperlegible-mono.woff2",
			"public/assets/fonts/atkinson-hyperlegible-mono-OFL.txt",
		],
		modifications: "Latin subset, as packaged by Fontsource 5.3.1. Renamed.",
	},
];
