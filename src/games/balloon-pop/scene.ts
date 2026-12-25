import Phaser from "phaser";
import type { TypingSession } from "#/domain/typing/session";
import {
	BALLOON,
	BALLOON_COLOURS,
	LETTER,
	LETTER_RISE,
	POP,
	paintBalloon,
	paintLetter,
	paintPop,
	type Size,
	SKY,
} from "./pictures";
import type { BalloonRound } from "./round";

const POP_MS = 260;

type SceneOptions = {
	session: TypingSession;
	round: BalloonRound;
	/** Every key that can come up. */
	letters: string;
	/** Leaves out bobbing and flying drops. */
	reducedMotion: boolean;
	onReady: () => void;
};

type Drawn = {
	box: Phaser.GameObjects.Container;
	colour: number;
	/** So that balloons do not bob in step. */
	phase: number;
};

/** Draws the round. The rules are all in `round.ts`. */
class BalloonScene extends Phaser.Scene {
	private readonly options: SceneOptions;
	private readonly drawn = new Map<string, Drawn>();
	/** Runs only while the learner can type. */
	private clock = 0;

	constructor(
		options: SceneOptions,
		/** Canvas pixels in one unit of `SKY`. */
		private readonly zoom: number,
	) {
		super("balloons");
		this.options = options;
	}

	create() {
		const { letters, onReady } = this.options;
		for (const char of letters)
			this.paint(`letter-${char}`, LETTER, (to) => paintLetter(to, char));
		for (const [index, colours] of BALLOON_COLOURS.entries()) {
			this.paint(`balloon-${index}`, BALLOON, (to) =>
				paintBalloon(to, colours),
			);
			this.paint(`pop-${index}`, POP, (to) => paintPop(to, colours));
		}

		onReady();
	}

	update(_time: number, delta: number) {
		const { session, round, reducedMotion } = this.options;
		if (session.getState().status === "running") this.clock += delta;
		round.advance(delta);

		const gone = new Set(this.drawn.keys());
		for (const { id, char, x, height } of round.getBalloons()) {
			gone.delete(id);
			const { box, phase } = this.drawn.get(id) ?? this.addBalloon(id, char);
			const bob =
				round.mode === "relaxed" && !reducedMotion
					? Math.sin(this.clock / 700 + phase) * 10
					: 0;
			const travel = SKY.height + BALLOON.height;
			box.setPosition(
				x * SKY.width * this.zoom,
				(SKY.height + BALLOON.height / 2 - height * travel + bob) * this.zoom,
			);
		}
		for (const id of gone) this.pop(id);
	}

	private addBalloon(id: string, char: string): Drawn {
		const colour = Number(id) % BALLOON_COLOURS.length;
		const box = this.add.container(0, 0, [
			this.add.image(0, 0, `balloon-${colour}`),
			this.add.image(0, -LETTER_RISE * this.zoom, `letter-${char}`),
		]);
		const drawn = { box, colour, phase: Number(id) * 2 };
		this.drawn.set(id, drawn);
		return drawn;
	}

	private pop(id: string) {
		const drawn = this.drawn.get(id);
		if (!drawn) return;
		this.drawn.delete(id);
		const { x, y } = drawn.box;
		drawn.box.destroy();
		const drops = this.add.image(
			x,
			y - LETTER_RISE * this.zoom,
			`pop-${drawn.colour}`,
		);
		this.tweens.add({
			targets: drops,
			alpha: { from: 1, to: 0 },
			scale: this.options.reducedMotion ? 0.8 : { from: 0.5, to: 1 },
			duration: POP_MS,
			onComplete: () => drops.destroy(),
		});
	}

	private paint(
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
}

export function startPhaser(parent: HTMLElement, options: SceneOptions) {
	// As many pixels as the screen will show, so that the letters are sharp.
	const width = Math.round(
		parent.clientWidth * Math.min(window.devicePixelRatio, 2),
	);
	const zoom = width / SKY.width;
	return new Phaser.Game({
		type: Phaser.AUTO,
		// The page draws the meadow behind the canvas.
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
			height: Math.round(SKY.height * zoom),
		},
		scene: new BalloonScene(options, zoom),
	});
}
