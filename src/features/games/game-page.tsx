import { Link } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";
import { Choice } from "#/components/choice";
import { Panel } from "#/components/panel";
import { Button, buttonVariants } from "#/components/ui/button";
import { activeProfile, type Profile } from "#/domain/progress/progress";
import { learnedKeys } from "#/domain/progress/unlock";
import { useProgress } from "#/features/progress/use-progress";
import type { Level, Mode } from "#/games/shared/difficulty";
import type { GameRunProps } from "./game-shell";

const LEVELS: { level: Level; label: string }[] = [
	{ level: "easy", label: "Easy" },
	{ level: "medium", label: "Medium" },
	{ level: "hard", label: "Hard" },
];

const GAMES_LINK = (
	<Link to="/games" className="rounded-md underline">
		Games
	</Link>
);

type GamePageProps = {
	title: string;
	/** How to play. */
	intro: ReactNode;
	/** One line about each mode. */
	about: Record<Mode, string>;
	/** What to show a learner who knows too few keys. Null when they can play. */
	locked: (learned: string) => ReactNode;
	/** Shows one run of the game. */
	children: (
		run: GameRunProps & {
			/** Changes for each run. */
			key: number;
			mode: Mode;
			level: Level;
			profile: Profile;
			learned: string;
		},
	) => ReactNode;
};

/** Choose how to play, then play. */
export function GamePage(props: GamePageProps) {
	const { loaded, progress } = useProgress();
	const profile = activeProfile(progress);
	if (loaded && profile)
		return <Playing key={profile.id} profile={profile} {...props} />;
	return (
		<GameLayout title={props.title} nav={GAMES_LINK}>
			{loaded && (
				<Panel className="grid justify-items-start gap-6">
					<p className="text-xl">Choose a player first, to see their keys.</p>
					<Link to="/players" className={buttonVariants()}>
						Choose a player
					</Link>
				</Panel>
			)}
		</GameLayout>
	);
}

export function GameLayout({
	title,
	nav,
	children,
}: {
	title: string;
	/** Links to put before "Home". */
	nav?: ReactNode;
	children: ReactNode;
}) {
	return (
		<main className="mx-auto grid max-w-5xl gap-6 p-6">
			<div className="flex flex-wrap items-center justify-between gap-4">
				<h1 className="font-display text-4xl">{title}</h1>
				<nav className="flex gap-6 text-lg">
					{nav}
					<Link to="/" className="rounded-md underline">
						Home
					</Link>
				</nav>
			</div>
			{children}
		</main>
	);
}

function Playing({
	profile,
	title,
	intro,
	about,
	locked,
	children,
}: GamePageProps & { profile: Profile }) {
	const [mode, setMode] = useState<Mode | null>(null);
	const [level, setLevel] = useState<Level>("easy");
	const [run, setRun] = useState(0);
	const learned = learnedKeys(profile);

	if (mode)
		return (
			<main className="px-4 pt-4 pb-8 md:px-0">
				<h1 className="mb-3 text-center font-display text-2xl">{title}</h1>
				<p className="mb-4 hidden text-center font-bold pointer-coarse:block">
					You need a keyboard with real keys for this.
				</p>
				{children({
					key: run,
					mode,
					level,
					profile,
					learned,
					onAgain: () => setRun(run + 1),
					onChange: () => setMode(null),
				})}
			</main>
		);

	const lock = locked(learned);
	if (lock)
		return (
			<GameLayout title={title} nav={GAMES_LINK}>
				<Panel className="grid justify-items-start gap-6">{lock}</Panel>
			</GameLayout>
		);

	return (
		<GameLayout title={title} nav={GAMES_LINK}>
			<p className="text-xl">{intro}</p>
			<div className="grid gap-6 sm:grid-cols-2">
				<ModePanel
					title="Relaxed"
					about={about.relaxed}
					onPlay={() => setMode("relaxed")}
				/>
				<ModePanel
					title="Adventure"
					about={about.adventure}
					onPlay={() => setMode("adventure")}
				>
					<fieldset className="mt-5">
						<legend className="mb-2 font-bold text-lg">
							How fast do you want to start?
						</legend>
						<div className="flex flex-wrap gap-3">
							{LEVELS.map(({ level: value, label }) => (
								<Choice
									key={value}
									type="radio"
									name="level"
									value={value}
									checked={level === value}
									onChange={() => setLevel(value)}
									className="bg-cap px-5 py-3 text-lg"
								>
									{label}
								</Choice>
							))}
						</div>
					</fieldset>
				</ModePanel>
			</div>
		</GameLayout>
	);
}

type ModePanelProps = {
	title: string;
	about: string;
	onPlay: () => void;
	children?: ReactNode;
};

function ModePanel({ title, about, onPlay, children }: ModePanelProps) {
	return (
		<Panel
			aria-labelledby={title}
			className="grid content-between justify-items-start gap-6"
		>
			<div>
				<h2 id={title} className="mb-2 font-display text-3xl">
					{title}
				</h2>
				<p className="text-lg">{about}</p>
				{children}
			</div>
			<Button aria-describedby={title} onClick={onPlay}>
				Play
			</Button>
		</Panel>
	);
}
