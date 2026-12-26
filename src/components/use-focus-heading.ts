import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

/**
 * Moves the focus to the new page's heading after a link is followed, as a full
 * page load would start from the top. Otherwise a screen reader says nothing.
 */
export function useFocusHeading() {
	const router = useRouter();
	useEffect(
		() =>
			router.subscribe("onRendered", ({ fromLocation, pathChanged }) => {
				if (!fromLocation || !pathChanged) return;
				// The page has already put the focus somewhere better.
				if (document.activeElement?.closest("main")) return;
				const heading = document.querySelector<HTMLElement>("main h1");
				if (!heading) return;
				heading.tabIndex = -1;
				heading.focus({ preventScroll: true });
			}),
		[router],
	);
}
