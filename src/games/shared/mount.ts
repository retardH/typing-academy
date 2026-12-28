import { gameFont, lineFont } from "./pictures";
import type { SceneOptions } from "./scene";

/** Starts a game inside `parent`. */
export type StartGame = (
	parent: HTMLElement,
	options: SceneOptions,
) => {
	/** Safe to call twice, and before the game has arrived. */
	destroy: () => void;
};

type PhaserGame = { destroy: (removeCanvas: boolean) => void };

/**
 * Wraps a game so that Phaser is downloaded only when it starts. `load` imports
 * the scene and returns a function that starts it.
 */
export function createStart(
	load: () => Promise<(...args: Parameters<StartGame>) => PhaserGame>,
): StartGame {
	return (parent, options) => {
		let game: PhaserGame | null = null;
		let destroyed = false;

		// A canvas does not wait for fonts. Without these, others are used.
		const fonts = Promise.all(
			[gameFont(16), lineFont(16)].map((font) => document.fonts.load(font)),
		).catch(() => []);

		Promise.all([load(), fonts])
			.then(([start]) => {
				if (!destroyed) game = start(parent, options);
			})
			.catch((error) => {
				console.error(error);
				if (!destroyed) options.onError();
			});

		return {
			destroy() {
				destroyed = true;
				game?.destroy(true);
				game = null;
			},
		};
	};
}
