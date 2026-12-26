import { createFileRoute, Link, type LinkProps } from "@tanstack/react-router";
import { type ReactNode, useId } from "react";
import { Panel } from "#/components/panel";
import { buttonVariants } from "#/components/ui/button";
import { GameLayout } from "#/features/games/game-page";
import { BALLOON_COLOURS, BALLOON_PATHS } from "#/games/balloon-pop/pictures";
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
					<div className="flex size-full items-center justify-around bg-[#cfeffc] bg-[url(/assets/balloon-pop/meadow.svg)] bg-cover px-[8%]">
						{BALLOON_COLOURS.slice(0, 3).map(({ body, edge }, index) => (
							<svg
								key={body}
								aria-hidden="true"
								viewBox="0 0 168 240"
								className={index === 1 ? "mb-[14%] w-1/5" : "w-1/5"}
							>
								<path
									d={BALLOON_PATHS.string}
									className="fill-none stroke-ink"
									strokeWidth={3}
								/>
								<path d={BALLOON_PATHS.knot} fill={edge} />
								<path d={BALLOON_PATHS.round} fill={body} />
							</svg>
						))}
					</div>
				</GameCard>
				<GameCard
					title="Cosmic Rescue"
					about="Type whole words. Opens after lesson 4."
					to="/games/cosmic-rescue"
				>
					<div className="flex size-full items-center justify-around bg-[#1f2350]">
						<img
							src="/assets/cosmic-rescue/ship.svg"
							alt=""
							className="w-1/4 rotate-90"
						/>
						<img
							src="/assets/cosmic-rescue/rock-1.svg"
							alt=""
							className="w-1/5"
						/>
						<img
							src="/assets/cosmic-rescue/robot.svg"
							alt=""
							className="w-1/4"
						/>
					</div>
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
