import { type ReactNode, useState } from "react";
import { PageHeader } from "#/components/page-header";
import { Panel } from "#/components/panel";
import { Button } from "#/components/ui/button";
import { activeProfile, type Profile } from "#/domain/progress/progress";
import { learnedKeys } from "#/domain/progress/unlock";
import { NeedsProfile } from "#/features/profile/needs-profile";
import { useProgress } from "#/features/progress/use-progress";
import { LevelChoice } from "#/features/settings/level-choice";
import type { Level, Mode } from "#/games/shared/difficulty";
import type { GameRunProps } from "./game-shell";

type GamePageProps = {
	title: string;
	/** Shown beside the choices. */
	picture: ReactNode;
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
		<GameLayout title={props.title}>{loaded && <NeedsProfile />}</GameLayout>
	);
}

export function GameLayout({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<main className="mx-auto grid max-w-5xl gap-6 p-6">
			<PageHeader title={title} />
			{children}
		</main>
	);
}

function Playing({
	profile,
	title,
	picture,
	intro,
	about,
	locked,
	children,
}: GamePageProps & { profile: Profile }) {
	const [mode, setMode] = useState<Mode | null>(null);
	const { level } = useProgress().progress.settings;
	const [run, setRun] = useState(0);
	const learned = learnedKeys(profile);

	if (mode)
		return (
			<main className="px-4 pt-4 pb-8 md:px-0">
				<h1 className="mb-3 text-center font-display text-2xl">{title}</h1>
				<p className="mb-4 hidden text-center font-semibold pointer-coarse:block">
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
			<GameLayout title={title}>
				<Panel className="grid justify-items-start gap-6">{lock}</Panel>
			</GameLayout>
		);

	return (
		<GameLayout title={title}>
			<div className="grid gap-6 lg:grid-cols-2">
				<Panel aria-label="How to play" className="flex flex-col gap-6">
					<div className="min-h-48 flex-1 overflow-hidden rounded-xl">
						{picture}
					</div>
					<p className="text-xl">{intro}</p>
				</Panel>
				<div className="grid gap-4">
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
							<legend className="mb-2 font-semibold text-lg">
								How fast do you want to start?
							</legend>
							<LevelChoice />
						</fieldset>
					</ModePanel>
				</div>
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
