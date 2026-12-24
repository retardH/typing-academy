import { createTypingSession } from "#/domain/typing/session";

/**
 * A session that asks for one line at a time and finishes after the last.
 * With endless lines, call `finish` to end it.
 */
export function createLineSession(lines: Iterable<string>, now: () => number) {
	const session = createTypingSession({ ignoreCase: true });
	const source = lines[Symbol.iterator]();
	let count = 0;
	const addNext = () => {
		const { value, done } = source.next();
		if (done) return false;
		session.addTarget({ id: String(count), text: value });
		count += 1;
		return true;
	};
	addNext();
	session.on((event) => {
		if (event.type === "targetCompleted" && !addNext()) session.finish(now());
	});
	return session;
}
