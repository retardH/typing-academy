import type { TypingSession } from "#/domain/typing/session";

type Options = {
	/** Called when Caps Lock is seen to change, starting from off. */
	onCapsLock?: (on: boolean) => void;
	/** Lessons ignore Backspace. Games pass this to let go of a word. */
	onBackspace?: () => void;
	/** Called once if a letter is not where US QWERTY puts it. */
	onOtherLayout?: () => void;
	win?: Window;
};

function isEditable(target: EventTarget | null) {
	const element = target as Partial<HTMLElement> | null;
	return (
		element?.isContentEditable === true ||
		["INPUT", "TEXTAREA", "SELECT"].includes(element?.tagName ?? "")
	);
}

function isOtherLayout({ code, key }: KeyboardEvent) {
	return /^Key[A-Z]$/.test(code) && key.toUpperCase() !== code[3];
}

/**
 * Sends key presses to a session until the returned function is called.
 * Keys are captured only while the session is running, so the pause menu
 * and browser shortcuts keep working.
 */
export function connectKeyboard(
	session: TypingSession,
	{ onBackspace, onCapsLock, onOtherLayout, win = window }: Options = {},
) {
	let capsLock = false;
	let layoutReported = false;

	function onKeyDown(event: KeyboardEvent) {
		if (session.getState().status !== "running") return;
		if (event.isComposing || event.ctrlKey || event.altKey || event.metaKey)
			return;
		if (isEditable(event.target)) return;

		const capsLockNow = event.getModifierState("CapsLock");
		if (capsLockNow !== capsLock) {
			capsLock = capsLockNow;
			onCapsLock?.(capsLock);
		}

		const isCharacter = event.key.length === 1;
		if (!isCharacter && event.key !== "Escape" && event.key !== "Backspace")
			return;

		// Before the repeat check: a held Space must not scroll the page.
		event.preventDefault();
		if (event.repeat) return;

		if (event.key === "Escape") {
			session.pause(event.timeStamp);
		} else if (event.key === "Backspace") {
			onBackspace?.();
		} else {
			if (!layoutReported && isOtherLayout(event)) {
				layoutReported = true;
				onOtherLayout?.();
			}
			session.press(event.key, event.timeStamp);
		}
	}

	const onBlur = (event: Event) => session.pause(event.timeStamp);
	const onVisibilityChange = (event: Event) => {
		if (win.document.hidden) session.pause(event.timeStamp);
	};

	win.addEventListener("keydown", onKeyDown);
	win.addEventListener("blur", onBlur);
	win.document.addEventListener("visibilitychange", onVisibilityChange);

	return () => {
		win.removeEventListener("keydown", onKeyDown);
		win.removeEventListener("blur", onBlur);
		win.document.removeEventListener("visibilitychange", onVisibilityChange);
	};
}
