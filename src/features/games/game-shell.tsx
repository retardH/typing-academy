import { Volume2, VolumeX } from "lucide-react";
import {
	type ReactNode,
	useEffect,
	useEffectEvent,
	useRef,
	useState,
} from "react";
import { Modal } from "#/components/modal";
import { Button } from "#/components/ui/button";
import { recordPractice } from "#/domain/progress/progress";
import type { SessionResult, TypingSession } from "#/domain/typing/session";
import {
	changeSettings,
	updateProgress,
	useProgress,
} from "#/features/progress/use-progress";
import type { StartGame } from "#/games/shared/mount";
import { connectKeyboard } from "#/platform/keyboard";
import { playSound, prepareSounds, setSoundOn } from "#/platform/sound";
import { GameResults } from "./game-results";

/** What every game's page is told about a run. */
export type GameRunProps = {
	onAgain: () => void;
	/** Go back to choosing. */
	onChange: () => void;
};

type GameShellProps = GameRunProps & {
	/** Must stay the same for the whole run. */
	session: TypingSession;
	/** Must stay the same for the whole run. */
	start: StartGame;
	profileId: string;
	/** Behind the game, and seen while it loads. */
	background: ReactNode;
	/** Shown on the left below the game. */
	status: (state: {
		/** How many targets are done. */
		completed: number;
		/** The last key, if it was wrong. */
		missed: string | null;
		/** What it should have been, when only one key was right. */
		expected: string | null;
		over: boolean;
	}) => ReactNode;
	headline: string;
	/** What was completed, such as "balloons popped". */
	countLabel: (count: number) => string;
	/** Backspace lets go of a word. Otherwise it does nothing. */
	canLetGo?: boolean;
};

/** The frame round a game, with loading, pausing, sound and results. */
export function GameShell({
	session,
	start,
	profileId,
	background,
	status,
	headline,
	countLabel,
	canLetGo = false,
	onAgain,
	onChange,
}: GameShellProps) {
	const [loading, setLoading] = useState<"loading" | "ready" | "failed">(
		"loading",
	);
	const [playing, setPlaying] = useState(false);
	const [menuOpen, setMenuOpen] = useState(false);
	const [completed, setCompleted] = useState(0);
	const [mistake, setMistake] = useState<{
		char: string;
		expected: string | null;
	} | null>(null);
	const [result, setResult] = useState<SessionResult | null>(null);
	const { sound, motion } = useProgress().progress.settings;
	const screen = useRef<HTMLDivElement>(null);
	const done = useEffectEvent((finished: SessionResult) => {
		if (finished.correct + finished.mistakes === 0) return onChange();
		setMenuOpen(false);
		setResult(finished);
		playSound("finish");
		updateProgress((latest) => recordPractice(latest, profileId, finished));
	});

	const isMotionReduced = useEffectEvent(
		() =>
			motion === "less" ||
			matchMedia("(prefers-reduced-motion: reduce)").matches,
	);

	useEffect(() => setSoundOn(sound), [sound]);

	useEffect(() => {
		if (!screen.current) return;
		const unsubscribe = session.on((event) => {
			if (event.type === "mistake") {
				setMistake(event);
				playSound("mistake");
			}
			if (event.type === "correct") setMistake(null);
			if (event.type === "targetCompleted") {
				setCompleted((count) => count + 1);
				playSound("pop");
			}
			if (event.type === "paused") {
				setPlaying(false);
				setMenuOpen(true);
			}
			if (event.type === "finished") done(event.result);
		});
		const disconnect = connectKeyboard(session, {
			onBackspace: canLetGo ? () => session.release() : undefined,
		});
		const game = start(screen.current, {
			reducedMotion: isMotionReduced(),
			onReady: () => setLoading("ready"),
			onError: () => setLoading("failed"),
		});
		return () => {
			unsubscribe();
			disconnect();
			game.destroy();
		};
	}, [session, start, canLetGo]);

	function play() {
		prepareSounds();
		setPlaying(true);
		session.start();
		session.resume(performance.now());
	}

	const finish = () => session.finish(performance.now());

	return (
		<>
			<div className="plastic mx-auto w-fit rounded-3xl bg-case p-4 text-ink shadow-[0_10px_0_var(--case-deep)]">
				<div className="game-size @container relative grid place-items-center overflow-hidden rounded-xl text-glow">
					{background}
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
							headline={headline}
							result={result}
							countLabel={countLabel(result.completedTargets)}
						/>
					)}
				</div>
				{/* As wide as the screen above, whichever buttons it holds. */}
				<div className="flex min-h-14 w-0 min-w-full flex-wrap items-center gap-4 px-1 pt-4">
					{status({
						completed,
						missed: mistake?.char ?? null,
						expected: mistake?.expected ?? null,
						over: result !== null,
					})}
					<Button
						variant="quiet"
						onClick={() => changeSettings({ sound: !sound })}
						className="ml-auto min-w-40 gap-2 px-5"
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
