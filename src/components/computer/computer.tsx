import type { ReactNode } from "react";
import { Stripes } from "#/components/stripes";

type ComputerProps = {
	/** What the screen shows. */
	screen: ReactNode;
	/** Buttons on the case, between the screen and the keyboard. */
	controls?: ReactNode;
	keyboard: ReactNode;
};

/**
 * The toy computer that holds lessons and the home page. It takes a share of
 * the window's width, unless that would make it too tall to fit. Parts inside
 * are sized in `em`, so they grow and shrink with it. The screen has room for
 * typing and for results, so the keyboard stays still from one to the other.
 */
export function Computer({ screen, controls, keyboard }: ComputerProps) {
	return (
		<div className="computer-size @container mx-auto">
			<div className="plastic rounded-[2em] bg-case p-[1em] text-[clamp(0.9rem,1.8cqi,2.25rem)] text-ink shadow-[0_0.6em_0_var(--case-deep)]">
				<div className="plastic grid min-h-[11.5em] content-center justify-items-center gap-[0.5em] rounded-[1em] bg-screen px-[1.5em] py-[1em] text-center text-glow shadow-[inset_0_0.4em_0_rgb(0_0_0/0.35),0_0.2em_0_var(--cap)]">
					{screen}
				</div>
				<div className="flex min-h-[4em] items-center justify-between gap-[1em] px-[0.5em] pt-[0.75em] pb-[0.5em]">
					<Stripes className="h-[1.75em] w-[7em] shrink-0 -skew-x-20 overflow-hidden rounded-[0.25em]" />
					<div className="flex flex-wrap items-center justify-end gap-[0.75em]">
						{controls}
					</div>
				</div>
				{keyboard}
			</div>
		</div>
	);
}
