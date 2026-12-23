import type { ReactNode } from "react";
import { Stripes } from "#/components/stripes";

type ComputerProps = {
	/** What the screen shows. */
	screen: ReactNode;
	/** Buttons on the case, between the screen and the keyboard. */
	controls?: ReactNode;
	keyboard: ReactNode;
};

/** The toy computer that holds lessons and the home page. */
export function Computer({ screen, controls, keyboard }: ComputerProps) {
	return (
		<div className="plastic mx-auto w-full max-w-4xl rounded-[2rem] bg-case p-4 text-ink shadow-[0_10px_0_var(--case-deep)]">
			<div className="plastic grid min-h-40 content-center justify-items-center gap-2 rounded-2xl bg-screen px-6 py-4 text-center text-glow shadow-[inset_0_6px_0_rgb(0_0_0/0.35),0_3px_0_var(--cap)]">
				{screen}
			</div>
			<div className="flex min-h-16 items-center justify-between gap-4 px-2 pt-3 pb-2">
				<Stripes className="h-7 w-28 -skew-x-20 overflow-hidden rounded-sm" />
				<div className="flex items-center gap-3">{controls}</div>
			</div>
			{keyboard}
		</div>
	);
}
