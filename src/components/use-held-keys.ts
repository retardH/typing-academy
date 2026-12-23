import { useEffect, useState } from "react";

/** The physical keys held down now, as `KeyboardEvent.code` values. */
export function useHeldKeys() {
	const [held, setHeld] = useState<ReadonlySet<string>>(new Set());
	useEffect(() => {
		const down = (event: KeyboardEvent) => {
			if (event.repeat) return;
			setHeld((codes) => new Set(codes).add(event.code));
		};
		const up = (event: KeyboardEvent) =>
			setHeld((codes) => {
				const next = new Set(codes);
				next.delete(event.code);
				return next;
			});
		// The key-up never arrives if the window loses focus first.
		const clear = () => setHeld(new Set());
		window.addEventListener("keydown", down);
		window.addEventListener("keyup", up);
		window.addEventListener("blur", clear);
		return () => {
			window.removeEventListener("keydown", down);
			window.removeEventListener("keyup", up);
			window.removeEventListener("blur", clear);
		};
	}, []);
	return held;
}
