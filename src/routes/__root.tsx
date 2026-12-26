import { TanStackDevtools } from "@tanstack/react-devtools";
import {
	createRootRoute,
	HeadContent,
	Link,
	Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { useEffect } from "react";
import { useFocusHeading } from "#/components/use-focus-heading";
import { useProgress } from "#/features/progress/use-progress";
import { SITE_NAME } from "#/lib/page-title";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: SITE_NAME,
			},
		],
		links: [
			{
				rel: "icon",
				href: "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E",
			},
			...[
				"righteous",
				"atkinson-hyperlegible-next",
				"atkinson-hyperlegible-mono",
			].map((font) => ({
				rel: "preload",
				as: "font",
				type: "font/woff2",
				href: `/assets/fonts/${font}.woff2`,
				crossOrigin: "anonymous" as const,
			})),
			{
				rel: "stylesheet",
				href: appCss,
			},
		],
	}),
	shellComponent: RootDocument,
	notFoundComponent: NotFound,
});

function RootDocument({ children }: { children: React.ReactNode }) {
	useFocusHeading();
	const { motion } = useProgress().progress.settings;
	return (
		// styles.css turns off extra movement when this says "less".
		<html lang="en" data-motion={motion}>
			<head>
				<HeadContent />
			</head>
			<body>
				{children}
				<TanStackDevtools
					config={{
						position: "bottom-right",
					}}
					plugins={[
						{
							name: "Tanstack Router",
							render: <TanStackRouterDevtoolsPanel />,
						},
					]}
				/>
				<Scripts />
			</body>
		</html>
	);
}

function NotFound() {
	// No route matched, so no route's `head` can set this.
	useEffect(() => {
		const title = `Page not found - ${SITE_NAME}`;
		document.title = title;
		return () => {
			// Unless the next page has set its own.
			if (document.title === title) document.title = SITE_NAME;
		};
	}, []);
	return (
		<main className="p-10 text-center">
			<h1 className="mb-6 font-display text-4xl">This page is not here</h1>
			<Link to="/" className="text-xl underline">
				Go home
			</Link>
		</main>
	);
}
