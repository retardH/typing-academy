import type { ReactNode } from "react";

type GameMessageProps = {
	/** How far the round has come. */
	progress: string;
	/** What to say after a mistake. */
	nearly: ReactNode;
};

/** The words below a game whose letters are large enough to read in it. */
export function GameMessage({ progress, nearly }: GameMessageProps) {
	return (
		<div className="flex min-w-48 flex-1 flex-wrap gap-x-4 text-lg">
			<p className="font-semibold">{progress}</p>
			<p aria-live="polite">
				{nearly && (
					<span className="inline-block rounded-lg bg-red-light px-3">
						Nearly. {nearly}
					</span>
				)}
			</p>
		</div>
	);
}
