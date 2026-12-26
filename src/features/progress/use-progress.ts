import { useSyncExternalStore } from "react";
import type { Progress } from "#/domain/progress/progress";
import type { Settings } from "#/domain/progress/settings";
import { createProgressStore, notLoaded } from "#/platform/progress-store";

let store: ReturnType<typeof createProgressStore> | undefined;

// Created on first use, because there is no window during pre-rendering.
function getStore() {
	store ??= createProgressStore(window);
	return store;
}

export function useProgress() {
	return useSyncExternalStore(
		(listener) => getStore().subscribe(listener),
		() => getStore().getSnapshot(),
		() => notLoaded,
	);
}

export function updateProgress(change: (progress: Progress) => Progress) {
	getStore().update(change);
}

export function changeSettings(change: Partial<Settings>) {
	updateProgress((latest) => ({
		...latest,
		settings: { ...latest.settings, ...change },
	}));
}

export function resetProgress() {
	getStore().reset();
}
