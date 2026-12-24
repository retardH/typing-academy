import { Link } from "@tanstack/react-router";
import { useEffect, useEffectEvent, useState } from "react";
import { Computer } from "#/components/computer/computer";
import { Keyboard } from "#/components/computer/keyboard";
import { Modal } from "#/components/modal";
import { TypingLine } from "#/components/typing-line";
import { Button, buttonVariants } from "#/components/ui/button";
import {
	describeFinger,
	fingerFor,
	keyLabel,
} from "#/domain/curriculum/keyboard";
import type { LessonPart } from "#/domain/curriculum/lesson-parts";
import { createLineSession } from "#/domain/curriculum/line-session";
import type { SessionResult } from "#/domain/typing/session";
import { connectKeyboard } from "#/platform/keyboard";

type ExerciseProps = {
	/** Shown small at the top of the screen. */
	heading: string;
	part: LessonPart;
	keys: string;
	onDone: (result: SessionResult) => void;
};

/** Runs one part of a lesson. Give it a new `key` for each part. */
export function Exercise({ heading, part, keys, onDone }: ExerciseProps) {
	const [session] = useState(() =>
		createLineSession(part.lines, () => performance.now()),
	);
	const [state, setState] = useState(() => session.getState());
	const [missed, setMissed] = useState<string | null>(null);
	const [capsLock, setCapsLock] = useState(false);
	const [otherLayout, setOtherLayout] = useState(false);
	const done = useEffectEvent(onDone);

	useEffect(() => {
		const unsubscribe = session.on((event) => {
			setState(session.getState());
			if (event.type === "mistake") setMissed(event.char.toLowerCase());
			if (event.type === "correct") setMissed(null);
			if (event.type === "finished") done(event.result);
		});
		const disconnect = connectKeyboard(session, {
			onCapsLock: setCapsLock,
			onOtherLayout: () => setOtherLayout(true),
		});
		session.start();
		return () => {
			unsubscribe();
			disconnect();
		};
	}, [session]);

	function resume() {
		// Otherwise Space could press the Pause button that opened the menu.
		if (document.activeElement instanceof HTMLElement)
			document.activeElement.blur();
		session.resume(performance.now());
	}

	const [line] = state.targets;
	const next = line ? line.text[line.typed] : null;
	const finger = next === null ? null : fingerFor(next);

	return (
		<>
			<Computer
				screen={
					<>
						<p className="text-glow-dim">{heading}</p>
						{line && (
							<TypingLine
								text={line.text}
								typed={line.typed}
								missed={missed !== null}
							/>
						)}
						<p aria-live="polite" className="text-[1.25em]">
							{missed !== null && <strong>Nearly. </strong>}
							Press <strong>{next !== null && keyLabel(next)}</strong>
							{finger && ` with your ${describeFinger(finger)}`}.
						</p>
					</>
				}
				controls={
					<Button
						variant="quiet"
						size="inline"
						onClick={() => session.pause(performance.now())}
					>
						Pause
					</Button>
				}
				keyboard={<Keyboard coloured={keys} next={next} missed={missed} />}
			/>
			{capsLock && (
				<p className="mt-4 text-center">
					Caps Lock is on. That is fine for this lesson.
				</p>
			)}
			{otherLayout && (
				<p className="mt-4 text-center">
					Your keyboard letters may be in different places from this picture.
				</p>
			)}
			{state.status === "paused" && (
				<Modal title="Paused" onClose={resume}>
					<form method="dialog" className="flex flex-wrap gap-4">
						<Button type="submit">Keep going</Button>
						<Link
							to="/lessons"
							className={buttonVariants({ variant: "quiet" })}
						>
							Stop
						</Link>
					</form>
				</Modal>
			)}
		</>
	);
}
