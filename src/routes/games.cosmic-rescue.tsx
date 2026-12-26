import { createFileRoute, Link } from "@tanstack/react-router";
import { buttonVariants } from "#/components/ui/button";
import { hasWordsFor } from "#/domain/practice/practice";
import { GamePage } from "#/features/games/game-page";
import { RescueGame } from "#/features/games/rescue-game";

export const Route = createFileRoute("/games/cosmic-rescue")({
	component: CosmicRescuePage,
});

function CosmicRescuePage() {
	return (
		<GamePage
			title="Cosmic Rescue"
			intro="Type the words to clear a path and bring the lost robot home. To let go of a word, press Backspace."
			about={{
				relaxed: "The words wait for you. Take your time.",
				adventure: "The rocks fly at your ship. Get through four waves.",
			}}
			locked={(learned) =>
				!hasWordsFor(learned) && (
					<>
						<p className="text-xl">
							This game has whole words. It opens after lesson 4.
						</p>
						<Link to="/lessons" className={buttonVariants()}>
							Go to lessons
						</Link>
					</>
				)
			}
		>
			{({ key, ...run }) => <RescueGame key={key} {...run} />}
		</GamePage>
	);
}
