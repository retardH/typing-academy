import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Modal } from "#/components/modal";
import { Stripes } from "#/components/stripes";
import { Button } from "#/components/ui/button";
import { createRandom } from "#/domain/challenges/random";
import { keyLabel } from "#/domain/curriculum/keyboard";
import { weakLearnedKeys } from "#/domain/practice/practice";
import { type Profile, recordPractice } from "#/domain/progress/progress";
import {
	createTypingSession,
	type SessionResult,
} from "#/domain/typing/session";
import { updateProgress } from "#/features/progress/use-progress";
import { createGame } from "#/games/balloon-pop/create-game";
import {
	createBalloonRound,
	type Level,
	type Mode,
	RELAXED_POPS,
	WAVES,
} from "#/games/balloon-pop/round";
import { connectKeyboard } from "#/platform/keyboard";
import {
	isSoundOn,
	playSound,
	prepareSounds,
	setSoundOn,
} from "#/platform/sound";
import { GameResults } from "./game-results";

type BalloonGameProps = {
	mode: Mode;
	level: Level;
	profile: Profile;
	/** Every key the learner has reached. */
	learned: string;
	onAgain: () => void;
	/** Go back to choosing. */
	onChange: () => void;
};

/** One round of Balloon Pop. Needs a new `key` each time. */
export function BalloonGame({
	mode,
	level,
	profile,
	learned,
	onAgain,
	onChange,
}: BalloonGameProps) {
	const [wave, setWave] = useState(1);
	const [{ session, round }] = useState(() => {
		const session = createTypingSession({ ignoreCase: true });
		const round = createBalloonRound({
			session,
			mode,
			level,
			learned,
			weak: weakLearnedKeys(profile.keyAttempts, learned),
			random: createRandom(Math.floor(Math.random() * 1_000_000)),
			now: () => performance.now(),
			onWave: (next) => {
				setWave(next);
				playSound("wave");
			},
		});
		return { session, round };
	});
	const [loading, setLoading] = useState<"loading" | "ready" | "failed">(
		"loading",
	);
	const [playing, setPlaying] = useState(false);
	const [menuOpen, setMenuOpen] = useState(false);
	const [popped, setPopped] = useState(0);
	const [missed, setMissed] = useState<string | null>(null);
	const [result, setResult] = useState<SessionResult | null>(null);
	const [sound, setSound] = useState(isSoundOn);
	const screen = useRef<HTMLDivElement>(null);
	const done = useEffectEvent((finished: SessionResult) => {
		if (finished.correct + finished.mistakes === 0) return onChange();
		setMenuOpen(false);
		setResult(finished);
		playSound("finish");
		updateProgress((latest) => recordPractice(latest, profile.id, finished));
	});

	useEffect(() => {
		if (!screen.current) return;
		const unsubscribe = session.on((event) => {
			if (event.type === "mistake") {
				setMissed(event.char);
				playSound("mistake");
			}
			if (event.type === "correct") setMissed(null);
			if (event.type === "targetCompleted") {
				setPopped((count) => count + 1);
				playSound("pop");
			}
			if (event.type === "paused") {
				setPlaying(false);
				setMenuOpen(true);
			}
			if (event.type === "finished") done(event.result);
		});
		const disconnect = connectKeyboard(session);
		const game = createGame(screen.current, session, round, {
			letters: learned,
			reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
			onReady: () => setLoading("ready"),
			onError: () => setLoading("failed"),
		});
		return () => {
			unsubscribe();
			disconnect();
			game.destroy();
		};
	}, [session, round, learned]);

	function play() {
		prepareSounds();
		setPlaying(true);
		session.start();
		session.resume(performance.now());
	}

	function toggleSound() {
		setSoundOn(!sound);
		setSound(!sound);
	}

	const finish = () => session.finish(performance.now());

	return (
		<>
			<div className="plastic mx-auto w-fit rounded-3xl bg-case p-4 text-ink shadow-[0_10px_0_var(--case-deep)]">
				<div className="game-size @container relative grid place-items-center overflow-hidden rounded-xl bg-[#cfeffc] text-glow">
					<img
						src="/assets/balloon-pop/meadow.svg"
						alt=""
						className="absolute inset-0 size-full"
					/>
					<div ref={screen} aria-hidden="true" className="absolute inset-0" />
					{!playing && !menuOpen && !result && (
						<div className="relative grid justify-items-center gap-4 rounded-2xl bg-screen px-8 py-6 [--focus:var(--glow)]">
							{loading === "loading" && (
								<p className="font-screen text-2xl">Loading...</p>
							)}
							{loading === "failed" && (
								<>
									<p className="font-screen text-2xl">The game did not load.</p>
									<Button onClick={() => location.reload()}>Try again</Button>
								</>
							)}
							{loading === "ready" && (
								<>
									<p className="font-screen text-3xl">Ready?</p>
									<Button autoFocus onClick={play}>
										Press Space
									</Button>
								</>
							)}
						</div>
					)}
					{result && (
						<GameResults
							headline="Great popping!"
							result={result}
							countLabel={
								result.completedTargets === 1
									? "balloon popped"
									: "balloons popped"
							}
						/>
					)}
				</div>
				{/* As wide as the screen above, whichever buttons it holds. */}
				<div className="flex min-h-14 w-0 min-w-full flex-wrap items-center gap-4 px-1 pt-4">
					<Stripes className="h-7 w-24 shrink-0 -skew-x-20 overflow-hidden rounded-sm" />
					<div className="flex min-w-48 flex-1 flex-wrap gap-x-4 text-lg">
						{!result && (
							<>
								<p className="font-bold">
									{mode === "adventure"
										? `Wave ${wave} of ${WAVES}`
										: `${popped} of ${RELAXED_POPS} popped`}
								</p>
								<p aria-live="polite">
									{missed !== null && (
										<span className="inline-block rounded-lg bg-red-light px-3">
											Nearly. No balloon has {keyLabel(missed)}.
										</span>
									)}
								</p>
							</>
						)}
					</div>
					<Button
						variant="quiet"
						onClick={toggleSound}
						className="min-w-40 gap-2 px-5"
					>
						{sound ? (
							<Volume2 aria-hidden="true" />
						) : (
							<VolumeX aria-hidden="true" />
						)}
						{sound ? "Sound on" : "Sound off"}
					</Button>
					{result ? (
						<>
							<Button variant="quiet" onClick={onChange}>
								Change game
							</Button>
							<Button onClick={onAgain}>Go again</Button>
						</>
					) : (
						<Button
							variant="quiet"
							disabled={!playing}
							onClick={() => session.pause(performance.now())}
						>
							Pause
						</Button>
					)}
				</div>
			</div>
			{menuOpen && (
				<Modal title="Paused" onClose={() => setMenuOpen(false)}>
					<form method="dialog" className="flex flex-wrap gap-4">
						<Button type="submit">Keep going</Button>
						<Button variant="quiet" onClick={finish}>
							Finish
						</Button>
					</form>
				</Modal>
			)}
		</>
	);
}
