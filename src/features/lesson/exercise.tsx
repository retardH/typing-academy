import { Link } from "@tanstack/react-router";
import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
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
import { createLineSession } from "#/domain/curriculum/line-session";
import { formatTime } from "#/domain/practice/timer";
import type { SessionResult } from "#/domain/typing/session";
import { FingerGuide } from "#/features/finger-guide/finger-guide";
import { connectKeyboard } from "#/platform/keyboard";
import { useTimeLeft } from "./use-time-left";

type ExerciseProps = {
	/** Shown small at the top of the screen. */
	heading: string;
	/** May be endless, if there is a time limit or it can be finished early. */
	lines: Iterable<string>;
	/** Keys to colour in. */
	keys: string;
	timeLimitMs?: number | null;
	/** Lets the learner end early and still see results. */
	canFinish?: boolean;
	/** Opens the finger guide before the typing starts. */
	guideFirst?: boolean;
	onDone: (result: SessionResult) => void;
};

/** The typing screen for lessons and practice. Needs a new `key` each time. */
export function Exercise({
	heading,
	lines,
	keys,
	timeLimitMs = null,
	canFinish = false,
	guideFirst = false,
	onDone,
}: ExerciseProps) {
	const [session] = useState(() =>
		createLineSession(lines, () => performance.now()),
	);
	const [state, setState] = useState(() => session.getState());
	const [missed, setMissed] = useState<string | null>(null);
	const [capsLock, setCapsLock] = useState(false);
	const [guideOpen, setGuideOpen] = useState(guideFirst);
	const [otherLayout, setOtherLayout] = useState(false);
	const timeLeft = useTimeLeft(session, timeLimitMs);
	const done = useEffectEvent(onDone);
	const begin = useEffectEvent(() => {
		session.start();
		if (guideFirst) session.pause(performance.now());
	});
	const typing = useRef<HTMLDivElement>(null);
	const headingId = useId();
	const helpId = useId();
	const focusTyping = () => typing.current?.focus({ preventScroll: true });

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
		begin();
		typing.current?.focus({ preventScroll: true });
		return () => {
			unsubscribe();
			disconnect();
		};
	}, [session]);

	function resume() {
		// Also keeps Space from pressing the Pause button that opened the menu.
		focusTyping();
		session.resume(performance.now());
	}

	function openGuide() {
		setGuideOpen(true);
		session.pause(performance.now());
	}

	function closeGuide() {
		setGuideOpen(false);
		resume();
	}

	const finish = () => session.finish(performance.now());

	const [line] = state.targets;
	const next = line ? line.text[line.typed] : null;
	const finger = next === null ? null : fingerFor(next);

	return (
		<>
			<Computer
				screen={
					<>
						<p id={headingId} className="text-glow-dim">
							{heading}
							{timeLeft !== null && `, ${formatTime(timeLeft)} left`}
						</p>
						{/* Screen readers keep letter keys for their own shortcuts, except
						    inside an application that has the focus. */}
						<div
							ref={typing}
							role="application"
							tabIndex={-1}
							aria-labelledby={headingId}
							aria-describedby={helpId}
							className="outline-none"
						>
							{line && (
								<TypingLine
									text={line.text}
									typed={line.typed}
									missed={missed !== null}
								/>
							)}
						</div>
						<p id={helpId} aria-live="polite" className="text-[1.25em]">
							{missed !== null && <strong>Nearly. </strong>}
							Press <strong>{next !== null && keyLabel(next)}</strong>
							{finger && ` with your ${describeFinger(finger)}`}.
						</p>
					</>
				}
				controls={
					<>
						{canFinish && (
							<Button variant="quiet" size="inline" onClick={finish}>
								Finish
							</Button>
						)}
						<Button variant="quiet" size="inline" onClick={openGuide}>
							Finger guide
						</Button>
						<Button
							variant="quiet"
							size="inline"
							onClick={() => session.pause(performance.now())}
						>
							Pause
						</Button>
					</>
				}
				keyboard={<Keyboard coloured={keys} next={next} missed={missed} />}
			/>
			<div aria-live="polite" className="text-center *:mt-4">
				{capsLock && <p>Caps Lock is on. That is fine here.</p>}
				{otherLayout && (
					<p>
						Your keyboard letters may be in different places from this picture.
					</p>
				)}
			</div>
			{state.status === "paused" && guideOpen && (
				<FingerGuide onClose={closeGuide} />
			)}
			{state.status === "paused" && !guideOpen && (
				<Modal title="Paused" onClose={resume}>
					<form method="dialog" className="flex flex-wrap gap-4">
						<Button type="submit">Keep going</Button>
						{canFinish ? (
							<Button variant="quiet" onClick={finish}>
								Finish
							</Button>
						) : (
							<Link
								to="/lessons"
								className={buttonVariants({ variant: "quiet" })}
							>
								Stop
							</Link>
						)}
					</form>
				</Modal>
			)}
		</>
	);
}
