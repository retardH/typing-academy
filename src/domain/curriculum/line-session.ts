import { createTypingSession } from "#/domain/typing/session";

/** A session that asks for one line at a time and finishes after the last. */
export function createLineSession(lines: string[], now: () => number) {
	const session = createTypingSession({ ignoreCase: true });
	let next = 0;
	const addNext = () => {
		session.addTarget({ id: String(next), text: lines[next] });
		next += 1;
	};
	addNext();
	session.on((event) => {
		if (event.type !== "targetCompleted") return;
		if (next < lines.length) addNext();
		else session.finish(now());
	});
	return session;
}
