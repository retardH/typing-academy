import { createFileRoute, Link } from "@tanstack/react-router";
import { buttonVariants } from "#/components/ui/button";
import { FrogGame } from "#/features/games/frog-game";
import { GamePage } from "#/features/games/game-page";
import { FrogPicture } from "#/features/games/game-pictures";
import { pageTitle } from "#/lib/page-title";

export const Route = createFileRoute("/games/frog-hop")({
	head: () => pageTitle("Frog Hop"),
	component: FrogHopPage,
});

/** F, J, D, K and Space. With fewer, every pattern looks the same. */
const ENOUGH_KEYS = 5;

function FrogHopPage() {
	return (
		<GamePage
			title="Frog Hop"
			picture={<FrogPicture />}
			intro="Type the letter on the yellow pad to hop. Look ahead to see what comes next."
			about={{
				relaxed: "The lily pads stay still. Take your time.",
				adventure: "The lily pads slowly sink. Hop through five waves.",
			}}
			locked={(learned) =>
				learned.length < ENOUGH_KEYS && (
					<>
						<p className="text-xl">
							This game needs a few more keys. It opens after lesson 2.
						</p>
						<Link to="/lessons" className={buttonVariants()}>
							Go to lessons
						</Link>
					</>
				)
			}
		>
			{({ key, ...run }) => <FrogGame key={key} {...run} />}
		</GamePage>
	);
}
