import { createFileRoute, Link } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";
import { Panel } from "#/components/panel";
import { Button, buttonVariants } from "#/components/ui/button";
import { activeProfile, type Profile } from "#/domain/progress/progress";
import { learnedKeys } from "#/domain/progress/unlock";
import { BalloonGame } from "#/features/games/balloon-game";
import { useProgress } from "#/features/progress/use-progress";
import type { Mode } from "#/games/balloon-pop/round";

export const Route = createFileRoute("/games/balloon-pop")({
	component: BalloonPopPage,
});

const MODES: { mode: Mode; title: string; about: string }[] = [
	{
		mode: "relaxed",
		title: "Relaxed",
		about: "The balloons wait for you. Take your time.",
	},
	{
		mode: "adventure",
		title: "Adventure",
		about: "The balloons float up. Pop five waves of them.",
	},
];

function BalloonPopPage() {
	const { loaded, progress } = useProgress();
	const profile = activeProfile(progress);
	if (loaded && profile) return <Playing key={profile.id} profile={profile} />;
	return (
		<GameLayout>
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

function GameLayout({ children }: { children: ReactNode }) {
	return (
		<main className="mx-auto grid max-w-5xl gap-6 p-6">
			<div className="flex flex-wrap items-center justify-between gap-4">
				<h1 className="font-display text-4xl">Balloon Pop</h1>
				<Link to="/" className="rounded-md text-lg underline">
					Home
				</Link>
			</div>
			{children}
		</main>
	);
}

function Playing({ profile }: { profile: Profile }) {
	const [mode, setMode] = useState<Mode | null>(null);
	const [run, setRun] = useState(0);
	const learned = learnedKeys(profile);

	if (mode)
		return (
			<main className="px-4 pt-4 pb-8 md:px-0">
				<h1 className="mb-3 text-center font-display text-2xl">Balloon Pop</h1>
				<p className="mb-4 hidden text-center font-bold pointer-coarse:block">
					You need a keyboard with real keys for this.
				</p>
				<BalloonGame
					key={run}
					mode={mode}
					profile={profile}
					learned={learned}
					onAgain={() => setRun(run + 1)}
					onChange={() => setMode(null)}
				/>
			</main>
		);

	if (!learned)
		return (
			<GameLayout>
				<Panel className="grid justify-items-start gap-6">
					<p className="text-xl">
						Finish lesson 1 first. Then you will have keys to play with.
					</p>
					<Link
						to="/lessons/$lessonId"
						params={{ lessonId: "1" }}
						className={buttonVariants()}
					>
						Start lesson 1
					</Link>
				</Panel>
			</GameLayout>
		);

	return (
		<GameLayout>
			<p className="text-xl">Type a letter to pop its balloon.</p>
			<div className="grid gap-6 sm:grid-cols-2">
				{MODES.map(({ mode, title, about }) => (
					<Panel
						key={mode}
						aria-labelledby={mode}
						className="grid content-between justify-items-start gap-6"
					>
						<div>
							<h2 id={mode} className="mb-2 font-display text-3xl">
								{title}
							</h2>
							<p className="text-lg">{about}</p>
						</div>
						<Button aria-describedby={mode} onClick={() => setMode(mode)}>
							Play
						</Button>
					</Panel>
				))}
			</div>
		</GameLayout>
	);
}
