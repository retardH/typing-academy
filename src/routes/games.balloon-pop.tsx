import { createFileRoute, Link } from "@tanstack/react-router";
import { buttonVariants } from "#/components/ui/button";
import { BalloonGame } from "#/features/games/balloon-game";
import { GamePage } from "#/features/games/game-page";
import { BalloonPicture } from "#/features/games/game-pictures";
import { pageTitle } from "#/lib/page-title";

export const Route = createFileRoute("/games/balloon-pop")({
	head: () => pageTitle("Balloon Pop"),
	component: BalloonPopPage,
});

function BalloonPopPage() {
	return (
		<GamePage
			title="Balloon Pop"
			picture={<BalloonPicture />}
			intro="Type a letter to pop its balloon."
			about={{
				relaxed: "The balloons wait for you. Take your time.",
				adventure: "The balloons float up. Pop five waves of them.",
			}}
			locked={(learned) =>
				!learned && (
					<>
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
					</>
				)
			}
		>
			{({ key, ...run }) => <BalloonGame key={key} {...run} />}
		</GamePage>
	);
}
