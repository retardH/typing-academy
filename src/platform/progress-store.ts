import { parseProgress } from "#/domain/progress/parse";
import { emptyProgress, type Progress } from "#/domain/progress/progress";

export const STORAGE_KEY = "typing-academy:progress";

export type ProgressSnapshot = {
	/** False while pages are pre-rendered and until the browser takes over. */
	loaded: boolean;
	/** False when the browser refuses to keep progress after this visit. */
	canSave: boolean;
	progress: Progress;
};

export const notLoaded: ProgressSnapshot = {
	loaded: false,
	canSave: true,
	progress: emptyProgress,
};

export function createProgressStore(win: Window) {
	const listeners = new Set<() => void>();
	let snapshot = notLoaded;

	function set(next: ProgressSnapshot) {
		snapshot = next;
		for (const listener of [...listeners]) listener();
	}

	/** Reads storage. Throws if it is blocked or a bad save cannot be set aside. */
	function read(): Progress {
		const { localStorage } = win;
		const json = localStorage.getItem(STORAGE_KEY);
		if (json === null) return emptyProgress;
		const progress = parseProgress(json);
		if (progress) return progress;
		localStorage.setItem(`${STORAGE_KEY}:unreadable:${Date.now()}`, json);
		localStorage.removeItem(STORAGE_KEY);
		return emptyProgress;
	}

	function load(): ProgressSnapshot {
		try {
			return { loaded: true, canSave: true, progress: read() };
		} catch {
			return { loaded: true, canSave: false, progress: snapshot.progress };
		}
	}

	win.addEventListener("storage", (event) => {
		// A null key means all of storage was cleared.
		if (event.key !== STORAGE_KEY && event.key !== null) return;
		if (snapshot.canSave) set(load());
	});

	return {
		getSnapshot() {
			if (!snapshot.loaded) snapshot = load();
			return snapshot;
		},

		subscribe(listener: () => void) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},

		update(change: (progress: Progress) => Progress) {
			// Read again first, in case another tab has saved since. Once saving
			// has failed, memory is ahead of storage, so keep using memory.
			const latest = snapshot.loaded && !snapshot.canSave ? snapshot : load();
			const progress = change(latest.progress);
			let { canSave } = latest;
			try {
				if (canSave)
					win.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
			} catch {
				canSave = false;
			}
			set({ loaded: true, canSave, progress });
		},

		/** Deletes everything, with any unreadable saves that were set aside. */
		reset() {
			let canSave = true;
			try {
				const { localStorage } = win;
				for (const key of Object.keys(localStorage))
					if (key.startsWith(STORAGE_KEY)) localStorage.removeItem(key);
			} catch {
				canSave = false;
			}
			set({ loaded: true, canSave, progress: emptyProgress });
		},
	};
}
