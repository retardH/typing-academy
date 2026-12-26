import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { type AssetEntry, assets } from "#/assets/manifest";
import { Panel } from "#/components/panel";
import { pageTitle } from "#/lib/page-title";

export const Route = createFileRoute("/about")({
	head: () => pageTitle("About"),
	component: AboutPage,
});

/**
 * Our own work needs no credit. The fonts' licence asks for its text to be
 * shipped with them, and it is, in public/assets/fonts.
 */
const credited = assets.filter(
	({ license }) => license !== "original" && license !== "OFL-1.1",
);

function AboutPage() {
	return (
		<main className="mx-auto grid max-w-4xl gap-6 p-6">
			<div className="flex flex-wrap items-center justify-between gap-4">
				<h1 className="font-display text-4xl">About</h1>
				<nav className="flex gap-6 text-lg">
					<Link to="/settings" className="rounded-md underline">
						Settings
					</Link>
					<Link to="/" className="rounded-md underline">
						Home
					</Link>
				</nav>
			</div>
			<Panel aria-labelledby="privacy" className="grid gap-4 text-lg">
				<h2 id="privacy" className="font-display text-3xl">
					Privacy
				</h2>
				<p>
					Retro Typing Academy is free. It has no accounts, no ads and no
					tracking.
				</p>
				<ul className="grid list-disc gap-3 pl-6">
					<li>
						<strong>What is saved:</strong> nicknames, characters, lesson
						results, which keys were right or wrong, and settings. Your place on
						each page is kept until you close the tab.
					</li>
					<li>
						<strong>Where it is saved:</strong> only in this browser, on this
						computer. It is not sent to us or to anyone else. Other people who
						use this browser can see it.
					</li>
					<li>
						<strong>Nicknames:</strong> a made-up name works just as well as a
						real one.
					</li>
					<li>
						<strong>How to delete it:</strong> choose "Delete everything" in{" "}
						<Link to="/settings" className="rounded-md underline">
							Settings
						</Link>
						. Clearing this browser's data deletes it too. There is no other
						copy, so it cannot be brought back.
					</li>
					<li>
						<strong>Visiting the site:</strong> as with any website, the service
						that hosts it may keep basic records of visits, such as an internet
						(IP) address.
					</li>
					<li>
						<strong>Other sites:</strong> the links under Credits go to websites
						we do not run. They have their own privacy rules.
					</li>
				</ul>
				<p>If this changes, we will update this page.</p>
				<p className="text-base text-ink-soft">
					Last updated: 27 December 2026
				</p>
			</Panel>
			<Panel aria-labelledby="credits" className="grid gap-4 text-lg">
				<h2 id="credits" className="font-display text-3xl">
					Credits
				</h2>
				<p>Thank you to the people who share the work this site uses.</p>
				<ul className="grid gap-3">
					{credited.map((asset) => (
						<Credit key={asset.name} asset={asset} />
					))}
				</ul>
				<p>
					This site is built with Phaser, React, TanStack, Tailwind CSS and
					other open-source software.{" "}
					<OutsideLink href="/licences.txt">
						Read the software licences
					</OutsideLink>
					.
				</p>
			</Panel>
		</main>
	);
}

/** Art or sounds, with who made them and their licence. */
function Credit({ asset }: { asset: AssetEntry }) {
	const { name, author, sourceUrl, license, licenseUrl } = asset;
	return (
		<li>
			<strong>
				<OutsideLink href={sourceUrl}>{name}</OutsideLink>
			</strong>{" "}
			by {author}
			{licenseUrl && (
				<span className="block text-base">
					<OutsideLink href={licenseUrl}>{license}</OutsideLink>
				</span>
			)}
		</li>
	);
}

/** For addresses that are not pages of this app. */
function OutsideLink({
	href,
	children,
}: {
	href: string;
	children: ReactNode;
}) {
	return (
		<a href={href} className="rounded-md underline">
			{children}
		</a>
	);
}
