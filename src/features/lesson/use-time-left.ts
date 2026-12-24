import { useEffect, useState } from "react";
import { createTimer } from "#/domain/practice/timer";
import type { TypingSession } from "#/domain/typing/session";

const TICK_MS = 200;

/**
 * Ends the session when its time is up. The clock waits for the first key, and
 * again after a pause. Null when there is no limit.
 */
export function useTimeLeft(session: TypingSession, limitMs: number | null) {
	const [left, setLeft] = useState(limitMs);
	useEffect(() => {
		if (limitMs === null) return;
		const timer = createTimer(limitMs);
		const unsubscribe = session.on(({ type }) => {
			if (type === "correct" || type === "mistake")
				timer.start(performance.now());
			if (type === "paused") timer.stop(performance.now());
		});
		const interval = setInterval(() => {
			const now = performance.now();
			setLeft(timer.left(now));
			if (timer.left(now) === 0) session.finish(now);
		}, TICK_MS);
		return () => {
			unsubscribe();
			clearInterval(interval);
		};
	}, [session, limitMs]);
	return left;
}
