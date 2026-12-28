import { createFileRoute, Link, type LinkProps } from "@tanstack/react-router";
import { type ReactNode, useId } from "react";
import { Panel } from "#/components/panel";
import { buttonVariants } from "#/components/ui/button";
import { GameLayout } from "#/features/games/game-page";
import {
	BalloonPicture,
	FrogPicture,
	RescuePicture,
	TurboPicture,
} from "#/features/games/game-pictures";
import { pageTitle } from "#/lib/page-title";

export const Route = createFileRoute("/games/")({
	head: () => pageTitle("Games"),
	component: GamesPage,
});

function GamesPage() {
	return (
		<GameLayout title="Games">
			<div className="grid gap-6 sm:grid-cols-2">
				<GameCard
					title="Balloon Pop"
					about="Find single keys. Opens after lesson 1."
					to="/games/balloon-pop"
				>
					<BalloonPicture />
				</GameCard>
				<GameCard
					title="Frog Hop"
					about="Type short patterns. Opens after lesson 2."
					to="/games/frog-hop"
				>
					<FrogPicture />
				</GameCard>
				<GameCard
					title="Cosmic Rescue"
					about="Type whole words. Opens after lesson 4."
					to="/games/cosmic-rescue"
				>
					<RescuePicture />
				</GameCard>
				<GameCard
					title="Turbo Typers"
					about="Type lines of words. Opens after lesson 4."
					to="/games/turbo-typers"
				>
					<TurboPicture />
				</GameCard>
			</div>
		</GameLayout>
	);
}

type GameCardProps = {
	title: string;
	about: string;
	to: LinkProps["to"];
	/** The picture. */
	children: ReactNode;
};

function GameCard({ title, about, to, children }: GameCardProps) {
	const id = useId();
	return (
		<Panel aria-labelledby={id} className="grid gap-6">
			<div className="aspect-16/9 overflow-hidden rounded-xl">{children}</div>
			<div>
				<h2 id={id} className="mb-2 font-display text-3xl">
					{title}
				</h2>
				<p className="text-lg">{about}</p>
			</div>
			<Link
				to={to}
				aria-describedby={id}
				className={buttonVariants({ className: "justify-self-start" })}
			>
				Choose
			</Link>
		</Panel>
	);
}
