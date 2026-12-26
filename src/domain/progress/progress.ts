import {
	accuracy,
	mergeKeyAttempts,
	wordsPerMinute,
} from "#/domain/stats/stats";
import type { KeyAttempts, SessionResult } from "#/domain/typing/session";
import { defaultSettings, type Settings } from "./settings";

export const MAX_PROFILES = 4;
export const MAX_NAME_LENGTH = 12;
export const AVATARS = [
	"cat",
	"robot",
	"frog",
	"ghost",
	"owl",
	"alien",
	"bear",
	"rabbit",
] as const;

export type Avatar = (typeof AVATARS)[number];
export type StarCount = 1 | 2 | 3;

export type LessonRecord = {
	stars: StarCount;
	bestAccuracy: number;
	/** Null until a run is long enough to measure. */
	bestWpm: number | null;
};

export type Profile = {
	id: string;
	name: string;
	avatar: Avatar;
	lessons: Record<string, LessonRecord>;
	/** Lessons the learner chose to go past. They can still be played. */
	skippedLessons: string[];
	keyAttempts: KeyAttempts;
};

export type Progress = {
	version: 1;
	activeProfileId: string | null;
	profiles: Profile[];
	settings: Settings;
};

export const emptyProgress: Progress = {
	version: 1,
	activeProfileId: null,
	profiles: [],
	settings: defaultSettings,
};

export function activeProfile(progress: Progress) {
	return progress.profiles.find(({ id }) => id === progress.activeProfileId);
}

const cleanName = (name: string) => name.trim().slice(0, MAX_NAME_LENGTH);

/** Adds a profile and makes it the active one. */
export function addProfile(
	progress: Progress,
	{ name, avatar }: Pick<Profile, "name" | "avatar">,
): Progress {
	const { profiles } = progress;
	if (profiles.length >= MAX_PROFILES || !cleanName(name)) return progress;
	const id = String(Math.max(0, ...profiles.map((p) => Number(p.id))) + 1);
	const profile = {
		id,
		name: cleanName(name),
		avatar,
		lessons: {},
		skippedLessons: [],
		keyAttempts: {},
	};
	return { ...progress, activeProfileId: id, profiles: [...profiles, profile] };
}

function updateProfile(
	progress: Progress,
	id: string,
	change: (profile: Profile) => Profile,
): Progress {
	return {
		...progress,
		profiles: progress.profiles.map((p) => (p.id === id ? change(p) : p)),
	};
}

export function editProfile(
	progress: Progress,
	id: string,
	{ name, avatar }: Pick<Profile, "name" | "avatar">,
) {
	if (!cleanName(name)) return progress;
	return updateProfile(progress, id, (profile) => ({
		...profile,
		name: cleanName(name),
		avatar,
	}));
}

export function selectProfile(progress: Progress, id: string): Progress {
	const exists = progress.profiles.some((p) => p.id === id);
	return exists ? { ...progress, activeProfileId: id } : progress;
}

export function removeProfile(progress: Progress, id: string): Progress {
	return {
		...progress,
		activeProfileId:
			progress.activeProfileId === id ? null : progress.activeProfileId,
		profiles: progress.profiles.filter((p) => p.id !== id),
	};
}

/** Practice adds to the learner's key history, but gives no stars. */
export function recordPractice(
	progress: Progress,
	profileId: string,
	{ keyAttempts }: SessionResult,
): Progress {
	return updateProfile(progress, profileId, (profile) => ({
		...profile,
		keyAttempts: mergeKeyAttempts(profile.keyAttempts, keyAttempts),
	}));
}

/** Opens the next lesson without marking this one as done. */
export function skipLesson(
	progress: Progress,
	profileId: string,
	lessonId: string,
): Progress {
	return updateProfile(progress, profileId, (profile) =>
		profile.skippedLessons.includes(lessonId)
			? profile
			: { ...profile, skippedLessons: [...profile.skippedLessons, lessonId] },
	);
}

export function starsFor(result: SessionResult): StarCount {
	const score = accuracy(result) ?? 0;
	if (score >= 0.95) return 3;
	return score >= 0.85 ? 2 : 1;
}

/** Saves a finished lesson. Stars and bests never go down. */
export function recordLesson(
	progress: Progress,
	profileId: string,
	lessonId: string,
	result: SessionResult,
): Progress {
	return updateProfile(progress, profileId, (profile) => {
		const before = profile.lessons[lessonId];
		const wpm = wordsPerMinute(result);
		const stars = starsFor(result);
		const record: LessonRecord = {
			stars: before && before.stars > stars ? before.stars : stars,
			bestAccuracy: Math.max(before?.bestAccuracy ?? 0, accuracy(result) ?? 0),
			bestWpm:
				wpm === null
					? (before?.bestWpm ?? null)
					: Math.max(before?.bestWpm ?? 0, wpm),
		};
		return {
			...profile,
			lessons: { ...profile.lessons, [lessonId]: record },
			keyAttempts: mergeKeyAttempts(profile.keyAttempts, result.keyAttempts),
		};
	});
}
