import { createFileRoute } from "@tanstack/react-router";
import { Panel } from "#/components/panel";
import { MAX_PROFILES } from "#/domain/progress/progress";
import { NewPlayerForm } from "#/features/players/player-form";
import { PlayerList } from "#/features/players/player-list";
import { useProgress } from "#/features/progress/use-progress";

export const Route = createFileRoute("/players")({ component: Players });

function Players() {
	const { loaded, canSave, progress } = useProgress();
	const { length } = progress.profiles;
	return (
		<main className="mx-auto grid max-w-4xl gap-6 p-6">
			<h1 className="font-display text-4xl">Who is typing?</h1>
			{!canSave && (
				<p className="font-bold text-lg">
					This browser is not letting us save. You can still play, but progress
					will be gone when you close the page.
				</p>
			)}
			{loaded && length > 0 && (
				<Panel aria-label="Players">
					<PlayerList progress={progress} />
				</Panel>
			)}
			{loaded && length < MAX_PROFILES && (
				<Panel aria-labelledby="new-player">
					<h2 id="new-player" className="mb-6 font-display text-3xl">
						New player
					</h2>
					<NewPlayerForm />
				</Panel>
			)}
		</main>
	);
}
