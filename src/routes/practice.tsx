import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Panel } from "#/components/panel";
import { buttonVariants } from "#/components/ui/button";
import { activeProfile, type Profile } from "#/domain/progress/progress";
import { learnedKeys } from "#/domain/progress/unlock";
import {
	type PracticeChoice,
	PracticeForm,
} from "#/features/practice/practice-form";
import { PracticeRun } from "#/features/practice/practice-run";
import { useProgress } from "#/features/progress/use-progress";

export const Route = createFileRoute("/practice")({
	/** `keys` ticks those keys at first, such as from a lesson's results. */
	validateSearch: (search): { keys?: string } =>
		typeof search.keys === "string" ? { keys: search.keys } : {},
	component: PracticePage,
});

function PracticePage() {
	const { loaded, progress } = useProgress();
	const profile = activeProfile(progress);
	if (loaded && profile)
		return <Practising key={profile.id} profile={profile} />;
	return (
		<PracticeLayout>
			{loaded && (
				<Panel className="grid justify-items-start gap-6">
					<p className="text-xl">Choose a player first, to see their keys.</p>
					<Link to="/players" className={buttonVariants()}>
						Choose a player
					</Link>
				</Panel>
			)}
		</PracticeLayout>
	);
}

function PracticeLayout({ children }: { children: React.ReactNode }) {
	return (
		<main className="mx-auto grid max-w-5xl gap-6 p-6">
			<div className="flex flex-wrap items-center justify-between gap-4">
				<h1 className="font-display text-4xl">Practice</h1>
				<Link to="/" className="rounded-md text-lg underline">
					Home
				</Link>
			</div>
			{children}
		</main>
	);
}

function Practising({ profile }: { profile: Profile }) {
	const { keys = "" } = Route.useSearch();
	const [choice, setChoice] = useState<PracticeChoice | null>(null);
	const [run, setRun] = useState(0);
	const learned = learnedKeys(profile);

	if (choice)
		return (
			<main className="px-4 pt-4 pb-8 md:px-0">
				<h1 className="mb-3 text-center font-display text-2xl">Practice</h1>
				<PracticeRun
					key={run}
					choice={choice}
					profileId={profile.id}
					learned={learned}
					onAgain={() => setRun(run + 1)}
					onChange={() => setChoice(null)}
				/>
			</main>
		);

	return (
		<PracticeLayout>
			<Panel>
				{learned ? (
					<PracticeForm
						profile={profile}
						learned={learned}
						suggested={keys}
						onStart={setChoice}
					/>
				) : (
					<div className="grid justify-items-start gap-6">
						<p className="text-xl">
							Finish lesson 1 first. Then you will have keys to practise.
						</p>
						<Link
							to="/lessons/$lessonId"
							params={{ lessonId: "1" }}
							className={buttonVariants()}
						>
							Start lesson 1
						</Link>
					</div>
				)}
			</Panel>
		</PracticeLayout>
	);
}
