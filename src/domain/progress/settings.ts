export const LEVELS = ["easy", "medium", "hard"] as const;
export const MOTIONS = ["system", "less"] as const;

/** How fast an adventure starts. */
export type Level = (typeof LEVELS)[number];
/** "system" follows what the computer asks for. */
export type Motion = (typeof MOTIONS)[number];

/** Shared by every profile on this browser. */
export type Settings = { sound: boolean; level: Level; motion: Motion };

export const defaultSettings: Settings = {
	sound: true,
	level: "easy",
	motion: "system",
};

/**
 * Keeps each setting that makes sense and uses the default for the rest. A bad
 * setting is no reason to refuse a learner's progress.
 */
export function parseSettings(value: unknown): Settings {
	const saved = (value ?? {}) as Record<string, unknown>;
	const { sound, level, motion } = defaultSettings;
	return {
		sound: typeof saved.sound === "boolean" ? saved.sound : sound,
		level: LEVELS.find((option) => option === saved.level) ?? level,
		motion: MOTIONS.find((option) => option === saved.motion) ?? motion,
	};
}
