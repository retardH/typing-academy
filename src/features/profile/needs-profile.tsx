import { Link } from "@tanstack/react-router";
import { Panel } from "#/components/panel";
import { buttonVariants } from "#/components/ui/button";

/** Shown in place of a page that cannot work without a profile. */
export function NeedsProfile() {
	return (
		<Panel className="grid justify-items-start gap-6">
			<p className="text-xl">
				You need a profile first. It keeps your stars and the keys you know.
			</p>
			<Link to="/profile" className={buttonVariants()}>
				Go to profile
			</Link>
		</Panel>
	);
}
