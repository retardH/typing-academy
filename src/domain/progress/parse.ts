import {
	AVATARS,
	type LessonRecord,
	MAX_NAME_LENGTH,
	MAX_PROFILES,
	type Profile,
	type Progress,
} from "./progress";
import { parseSettings } from "./settings";

type Fields = Record<string, unknown>;

const isObject = (value: unknown): value is Fields =>
	typeof value === "object" && value !== null && !Array.isArray(value);

const isNumberUpTo = (value: unknown, max: number) =>
	typeof value === "number" && value >= 0 && value <= max;

function isLessonRecord(value: unknown): value is LessonRecord {
	return (
		isObject(value) &&
		[1, 2, 3].includes(value.stars as number) &&
		isNumberUpTo(value.bestAccuracy, 1) &&
		(value.bestWpm === null || isNumberUpTo(value.bestWpm, 1000))
	);
}

const isAttemptList = (value: unknown) =>
	Array.isArray(value) && value.every((hit) => typeof hit === "boolean");

function isProfile(value: unknown): value is Profile {
	return (
		isObject(value) &&
		typeof value.id === "string" &&
		/^[1-9]\d{0,8}$/.test(value.id) &&
		typeof value.name === "string" &&
		value.name.trim() !== "" &&
		value.name.length <= MAX_NAME_LENGTH &&
		(AVATARS as readonly unknown[]).includes(value.avatar) &&
		isObject(value.lessons) &&
		Object.values(value.lessons).every(isLessonRecord) &&
		Array.isArray(value.skippedLessons) &&
		value.skippedLessons.every((id) => typeof id === "string") &&
		isObject(value.keyAttempts) &&
		Object.values(value.keyAttempts).every(isAttemptList)
	);
}

/** Saves made before lessons could be skipped do not have the list. */
const withSkipped = (value: unknown) =>
	isObject(value) ? { skippedLessons: [], ...value } : value;

/**
 * Reads saved progress, or returns null if any of it is not as expected.
 * When version 2 arrives, convert version 1 here before checking.
 */
export function parseProgress(json: string): Progress | null {
	let data: unknown;
	try {
		data = JSON.parse(json);
	} catch {
		return null;
	}
	if (!isObject(data) || data.version !== 1) return null;
	const { activeProfileId } = data;
	if (!Array.isArray(data.profiles) || data.profiles.length > MAX_PROFILES)
		return null;
	const profiles = data.profiles.map(withSkipped);
	if (!profiles.every(isProfile)) return null;
	const ids = profiles.map((profile) => profile.id);
	if (new Set(ids).size !== ids.length) return null;
	if (activeProfileId !== null && !ids.includes(activeProfileId as string))
		return null;
	return {
		version: 1,
		activeProfileId: activeProfileId as string | null,
		profiles,
		settings: parseSettings(data.settings),
	};
}
