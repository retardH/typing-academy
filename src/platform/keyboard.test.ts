import { expect, test, vi } from "vitest";
import { createTypingSession } from "#/domain/typing/session";
import { connectKeyboard } from "./keyboard";

type KeyProps = Partial<KeyboardEvent> & { capsLock?: boolean };

function setup() {
	const doc = Object.assign(new EventTarget(), { hidden: false });
	const win = Object.assign(new EventTarget(), { document: doc });
	const session = createTypingSession();
	session.addTarget({ id: "a", text: "fj fj fj" });
	session.start();
	const onCapsLock = vi.fn();
	const onOtherLayout = vi.fn();
	const onBackspace = vi.fn();
	const disconnect = connectKeyboard(session, {
		win: win as unknown as Window,
		onCapsLock,
		onOtherLayout,
		onBackspace,
	});

	/** Returns true when the page's default action was prevented. */
	function press(key: string, { capsLock = false, ...props }: KeyProps = {}) {
		const event = new Event("keydown", { cancelable: true });
		const all = { key, code: "", getModifierState: () => capsLock, ...props };
		for (const [name, value] of Object.entries(all)) {
			Object.defineProperty(event, name, { value });
		}
		win.dispatchEvent(event);
		return event.defaultPrevented;
	}

	return {
		doc,
		win,
		session,
		press,
		disconnect,
		onBackspace,
		onCapsLock,
		onOtherLayout,
	};
}

test("sends typed characters and stops the page reacting to them", () => {
	const { session, press } = setup();
	expect(press("f")).toBe(true);
	expect(press("x")).toBe(true);
	expect(session.getState()).toMatchObject({ correct: 1, mistakes: 1 });
});

test("a held key counts once but still cannot scroll the page", () => {
	const { session, press } = setup();
	press("f");
	expect(press("f", { repeat: true })).toBe(true);
	expect(session.getState()).toMatchObject({ correct: 1, mistakes: 0 });
});

test.each<[string, string, KeyProps]>([
	["Ctrl", "r", { ctrlKey: true }],
	["Meta", "r", { metaKey: true }],
	["Alt", "r", { altKey: true }],
	["composition", "r", { isComposing: true }],
	["Tab", "Tab", {}],
	["Shift", "Shift", {}],
	["a text field", "r", { target: { tagName: "INPUT" } as HTMLElement }],
])("leaves %s to the browser", (_name, key, props) => {
	const { session, press } = setup();
	expect(press(key, props)).toBe(false);
	expect(session.getState()).toMatchObject({ correct: 0, mistakes: 0 });
});

test("Escape pauses, and keys are then left alone", () => {
	const { session, press } = setup();
	press("Escape");
	expect(session.getState().status).toBe("paused");
	expect(press(" ")).toBe(false);
});

test("Backspace is reported, and is not a mistake", () => {
	const { session, press, onBackspace } = setup();
	press("f");
	press("Backspace");
	expect(onBackspace).toHaveBeenCalledTimes(1);
	expect(session.getState()).toMatchObject({ correct: 1, mistakes: 0 });
	expect(session.getState().targets[0].typed).toBe(1);
});

test("losing focus pauses", () => {
	const { session, win } = setup();
	win.dispatchEvent(new Event("blur"));
	expect(session.getState().status).toBe("paused");
});

test("hiding the tab pauses", () => {
	const { session, doc } = setup();
	doc.dispatchEvent(new Event("visibilitychange"));
	expect(session.getState().status).toBe("running");
	doc.hidden = true;
	doc.dispatchEvent(new Event("visibilitychange"));
	expect(session.getState().status).toBe("paused");
});

test("reports Caps Lock changes and another layout once", () => {
	const { press, onCapsLock, onOtherLayout } = setup();
	press("F", { code: "KeyF", capsLock: true });
	press("J", { code: "KeyJ", capsLock: true });
	expect(onOtherLayout).not.toHaveBeenCalled();
	press("a", { code: "KeyQ" });
	press("z", { code: "KeyW" });
	expect(onOtherLayout).toHaveBeenCalledTimes(1);
	expect(onCapsLock.mock.calls).toEqual([[true], [false]]);
});

test("does nothing after disconnecting", () => {
	const { session, win, doc, press, disconnect } = setup();
	disconnect();
	doc.hidden = true;
	doc.dispatchEvent(new Event("visibilitychange"));
	win.dispatchEvent(new Event("blur"));
	expect(press("f")).toBe(false);
	expect(session.getState()).toMatchObject({ status: "running", correct: 0 });
});
