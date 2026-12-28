import { createFileRoute, Link } from "@tanstack/react-router";
import { buttonVariants } from "#/components/ui/button";
import { hasWordsFor } from "#/domain/practice/practice";
import { GamePage } from "#/features/games/game-page";
import { TurboPicture } from "#/features/games/game-pictures";
import { TurboGame } from "#/features/games/turbo-game";
import { pageTitle } from "#/lib/page-title";

export const Route = createFileRoute("/games/turbo-typers")({
	head: () => pageTitle("Turbo Typers"),
	component: TurboTypersPage,
});

function TurboTypersPage() {
	return (
		<GamePage
			title="Turbo Typers"
			picture={<TurboPicture />}
			intro="Type the words to drive your yellow car. Press Space between words."
			about={{
				relaxed: "The road is all yours. Take your time.",
				adventure: "Drive three laps with some friends.",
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
			{({ key, ...run }) => <TurboGame key={key} {...run} />}
		</GamePage>
	);
}
