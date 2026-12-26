import { expect, test, vi } from "vitest";
import { addProfile, emptyProgress } from "#/domain/progress/progress";
import { createProgressStore, STORAGE_KEY } from "./progress-store";

function fakeWindow({ full = false, blocked = false } = {}) {
	const data = new Map<string, string>();
	const localStorage = {
		getItem: (key: string) => data.get(key) ?? null,
		removeItem: (key: string) => data.delete(key),
		setItem: (key: string, value: string) => {
			if (full) throw new Error("full");
			data.set(key, value);
		},
	};
	// Real storage lists its saved keys as its own properties.
	const listed = new Proxy(localStorage, {
		ownKeys: () => [...data.keys()],
		getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }),
	});
	const win = new EventTarget();
	Object.defineProperty(win, "localStorage", {
		get() {
			if (blocked) throw new Error("blocked");
			return listed;
		},
	});
	return { win: win as unknown as Window, data };
}

const addSam = (progress: Parameters<typeof addProfile>[0]) =>
	addProfile(progress, { name: "Sam", avatar: "cat" });

test("saves, tells listeners, and loads again", () => {
	const { win } = fakeWindow();
	const store = createProgressStore(win);
	const listener = vi.fn();
	store.subscribe(listener);
	store.update(addSam);
	expect(listener).toHaveBeenCalledTimes(1);
	const reloaded = createProgressStore(win).getSnapshot();
	expect(reloaded.progress.profiles[0].name).toBe("Sam");
});

test("gives React the same snapshot until something changes", () => {
	const store = createProgressStore(fakeWindow().win);
	expect(store.getSnapshot()).toBe(store.getSnapshot());
});

test("sets an unreadable save aside instead of losing it", () => {
	const { win, data } = fakeWindow();
	data.set(STORAGE_KEY, "{oops");
	const store = createProgressStore(win);
	expect(store.getSnapshot()).toMatchObject({ loaded: true, canSave: true });
	store.update(addSam);
	expect([...data.values()]).toContain("{oops");
});

test("never overwrites an unreadable save it could not set aside", () => {
	const { win, data } = fakeWindow({ full: true });
	data.set(STORAGE_KEY, "{oops");
	const store = createProgressStore(win);
	store.update(addSam);
	expect(store.getSnapshot().canSave).toBe(false);
	expect(data.get(STORAGE_KEY)).toBe("{oops");
});

test.each([
	{ blocked: true },
	{ full: true },
])("keeps working in memory when storage is %o", (problem) => {
	const store = createProgressStore(fakeWindow(problem).win);
	store.update(addSam);
	store.update(addSam);
	expect(store.getSnapshot()).toMatchObject({ canSave: false });
	expect(store.getSnapshot().progress.profiles).toHaveLength(2);
});

test("two tabs do not overwrite each other", () => {
	const { win } = fakeWindow();
	const first = createProgressStore(win);
	const second = createProgressStore(win);
	first.getSnapshot();
	second.getSnapshot();
	first.update(addSam);
	second.update(addSam);
	const event = Object.assign(new Event("storage"), { key: STORAGE_KEY });
	win.dispatchEvent(event);
	expect(first.getSnapshot().progress.profiles).toHaveLength(2);
});

test("reset deletes our saves, set-aside ones too, and nothing else", () => {
	const { win, data } = fakeWindow();
	data.set("another-app", "keep");
	data.set(STORAGE_KEY, "{oops");
	const store = createProgressStore(win);
	store.update(addSam);
	expect(data.size).toBe(3);
	store.reset();
	expect([...data.keys()]).toEqual(["another-app"]);
	expect(store.getSnapshot().progress).toEqual(emptyProgress);
});

test("reset still clears memory when storage is blocked", () => {
	const store = createProgressStore(fakeWindow({ blocked: true }).win);
	store.update(addSam);
	store.reset();
	expect(store.getSnapshot()).toMatchObject({ canSave: false });
	expect(store.getSnapshot().progress.profiles).toHaveLength(0);
});
