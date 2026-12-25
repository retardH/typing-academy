import type { TypingSession } from "#/domain/typing/session";
import type { BalloonRound } from "./round";

type Options = {
	reducedMotion: boolean;
	onReady: () => void;
	/** Phaser could not be downloaded or started. */
	onError: () => void;
};

/**
 * Downloads Phaser and starts the game inside `parent`. The game follows the
 * session, so pausing the session pauses the game.
 */
export function createGame(
	parent: HTMLElement,
	session: TypingSession,
	round: BalloonRound,
	{ onError, ...options }: Options,
) {
	let game: { destroy: (removeCanvas: boolean) => void } | null = null;
	let destroyed = false;

	import("./scene")
		.then(({ startPhaser }) => {
			if (!destroyed)
				game = startPhaser(parent, { session, round, ...options });
		})
		.catch((error) => {
			console.error(error);
			if (!destroyed) onError();
		});

	return {
		/** Safe to call twice, and before Phaser has arrived. */
		destroy() {
			destroyed = true;
			game?.destroy(true);
			game = null;
		},
	};
}
