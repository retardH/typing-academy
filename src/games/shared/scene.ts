import Phaser from "phaser";
import { BURST, type Size, VIEW } from "./pictures";

const BURST_MS = 260;

export type SceneOptions = {
	/** Leaves out movement that only decorates. */
	reducedMotion: boolean;
	onReady: () => void;
	onError: () => void;
};

/** What the scenes of every game need. */
export abstract class GameScene extends Phaser.Scene {
	/** A picture did not load. Known from `create` on. */
	protected failed = false;

	constructor(
		key: string,
		/** Canvas pixels in one unit of `VIEW`. */
		protected readonly zoom: number,
		private readonly reducedMotion: boolean,
	) {
		super(key);
	}

	/** Turns units of `VIEW` into canvas pixels. */
	protected at(units: number) {
		return units * this.zoom;
	}

	/** Call from `preload`. The texture has the file's name. */
	protected loadPicture(folder: string, name: string, size: Size) {
		if (this.load.listenerCount("loaderror") === 0)
			this.load.on("loaderror", () => {
				this.failed = true;
			});
		this.load.svg(name, `/assets/${folder}/${name}.svg`, {
			width: Math.ceil(this.at(size.width)),
			height: Math.ceil(this.at(size.height)),
		});
	}

	/** Makes a texture by drawing in the units of `VIEW`. */
	protected paint(
		key: string,
		{ width, height }: Size,
		draw: (context: CanvasRenderingContext2D) => void,
	) {
		const texture = this.textures.createCanvas(
			key,
			Math.ceil(width * this.zoom),
			Math.ceil(height * this.zoom),
		);
		if (!texture) return;
		texture.context.scale(this.zoom, this.zoom);
		draw(texture.context);
		texture.refresh();
	}

	/** Spreads pictures along the way, and brings them round again. */
	protected scroll(
		images: Phaser.GameObjects.Image[],
		size: number,
		moved: number,
	) {
		const width = VIEW.width + size * 2;
		for (const [index, image] of images.entries()) {
			const x = (index * width) / images.length - moved;
			image.setX(this.at((((x % width) + width) % width) - size));
		}
	}

	/** Shows a texture made with `paintBurst` for a moment. */
	protected burst(x: number, y: number, texture: string) {
		const drops = this.add
			.image(x, y, texture)
			.setDisplaySize(BURST.width * this.zoom, BURST.height * this.zoom);
		const full = drops.scale;
		this.tweens.add({
			targets: drops,
			alpha: { from: 1, to: 0 },
			scale: this.reducedMotion ? full * 0.8 : { from: full / 2, to: full },
			duration: BURST_MS,
			onComplete: () => drops.destroy(),
		});
	}
}

export function startScene(
	parent: HTMLElement,
	makeScene: (zoom: number) => Phaser.Scene,
) {
	// As many pixels as the screen will show, so that the letters are sharp.
	const width = Math.round(
		parent.clientWidth * Math.min(window.devicePixelRatio, 2),
	);
	const zoom = width / VIEW.width;
	return new Phaser.Game({
		type: Phaser.AUTO,
		// The page draws the background behind the canvas.
		transparent: true,
		banner: false,
		// The typing session does this. Phaser must not listen as well.
		input: false,
		autoFocus: false,
		audio: { noAudio: true },
		scale: {
			parent,
			mode: Phaser.Scale.FIT,
			expandParent: false,
			width,
			height: Math.round(VIEW.height * zoom),
		},
		scene: makeScene(zoom),
	});
}
