import { Link, type LinkProps } from "@tanstack/react-router";
import { cn } from "#/lib/utils";

const PAGES: { to: LinkProps["to"]; label: string }[] = [
	{ to: "/", label: "Home" },
	{ to: "/lessons", label: "Lessons" },
	{ to: "/practice", label: "Practice" },
	{ to: "/games", label: "Games" },
	{ to: "/profile", label: "Profile" },
	{ to: "/settings", label: "Settings" },
];

/** The same buttons on every page. The current page's is yellow, with a
 * bump like the ones on the F and J keys. */
export function SiteNav({ className }: { className?: string }) {
	return (
		<nav aria-label="Main" className={className}>
			<ul className="flex flex-wrap gap-2">
				{PAGES.map(({ to, label }) => (
					<li key={to}>
						<Link
							to={to}
							activeOptions={{ exact: to === "/" }}
							className="relative inline-flex min-h-11 items-center rounded-xl px-4 pt-1 pb-2 font-display text-lg"
							inactiveProps={{
								className:
									"bg-cap text-ink shadow-[inset_0_-4px_0_var(--cap-deep)] hover:bg-white forced-colors:border-2",
							}}
							activeProps={{
								className:
									"bg-yellow text-ink shadow-[inset_0_-4px_0_var(--yellow-deep)] after:absolute after:bottom-2 after:left-1/2 after:h-[3px] after:w-4 after:-translate-x-1/2 after:rounded-full after:bg-ink forced-colors:border-2 forced-colors:underline",
							}}
						>
							{label}
						</Link>
					</li>
				))}
			</ul>
		</nav>
	);
}

type PageHeaderProps = { title: string; className?: string };

export function PageHeader({ title, className }: PageHeaderProps) {
	return (
		<div
			className={cn(
				"flex flex-wrap items-center justify-between gap-x-6 gap-y-4",
				className,
			)}
		>
			<h1 className="font-display text-4xl">{title}</h1>
			<SiteNav />
		</div>
	);
}
