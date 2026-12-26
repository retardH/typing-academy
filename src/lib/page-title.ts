export const SITE_NAME = "Retro Typing Academy";

/** For a route's `head`, so tabs, history and screen readers tell pages apart. */
export const pageTitle = (title: string) => ({
	meta: [{ title: `${title} - ${SITE_NAME}` }],
});
