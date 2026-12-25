import Phaser from "phaser";
import type { TypingSession } from "#/domain/typing/session";
import {
	BALLOON,
	BALLOON_COLOURS,
	LETTER,
	LETTERS,
	type Paint,
	POP_FRAMES,
	paintBalloon,
	paintLetter,
	paintPop,
	paintSky,
	SKY,
} from "./pictures";
import type { BalloonRound } from "./round";

const POP_FRAME_MS = 70;
const WOBBLE_MS = 300;

type SceneOptions = {
	session: TypingSession;
	round: BalloonRound;
	/** Leaves out bobbing and wobbling. */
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
	private wobbleUntil = 0;

	constructor(options: SceneOptions) {
		super("balloons");
		this.options = options;
	}

	create() {
		this.paint("sky", SKY, paintSky);
		for (const char of LETTERS)
			this.paint(`letter-${char}`, LETTER, (paint) => paintLetter(paint, char));
		for (const [index, colours] of BALLOON_COLOURS.entries()) {
			this.paint(`balloon-${index}`, BALLOON, (paint) =>
				paintBalloon(paint, colours),
			);
			for (let frame = 0; frame < POP_FRAMES; frame += 1)
				this.paint(`pop-${index}-${frame}`, BALLOON, (paint) =>
					paintPop(paint, colours, frame),
				);
		}
		this.add.image(0, 0, "sky").setOrigin(0);

		const { session, reducedMotion, onReady } = this.options;
		const unsubscribe = session.on(({ type }) => {
			if (type === "mistake" && !reducedMotion)
				this.wobbleUntil = this.clock + WOBBLE_MS;
		});
		// Destroying the game does not shut its scenes down first.
		this.events.once(Phaser.Scenes.Events.DESTROY, unsubscribe);
		onReady();
	}

	update(_time: number, delta: number) {
		const { session, round, reducedMotion } = this.options;
		if (session.getState().status === "running") this.clock += delta;
		round.advance(delta);

		const wobble =
			this.clock < this.wobbleUntil
				? Math.round(Math.sin(this.clock / 20) * 2)
				: 0;
		const gone = new Set(this.drawn.keys());
		for (const { id, char, x, height } of round.getBalloons()) {
			gone.delete(id);
			const { box, phase } = this.drawn.get(id) ?? this.addBalloon(id, char);
			const bob =
				round.mode === "relaxed" && !reducedMotion
					? Math.round(Math.sin(this.clock / 700 + phase) * 3)
					: 0;
			const travel = SKY.height + BALLOON.height;
			box.setPosition(
				Math.round(x * SKY.width) + wobble,
				Math.round(SKY.height + BALLOON.height / 2 - height * travel) + bob,
			);
		}
		for (const id of gone) this.pop(id);
	}

	private addBalloon(id: string, char: string): Drawn {
		const colour = Number(id) % BALLOON_COLOURS.length;
		const box = this.add.container(0, 0, [
			this.add.image(0, 0, `balloon-${colour}`),
			this.add.image(0, -5, `letter-${char}`),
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
		const burst = this.add.image(x, y, `pop-${drawn.colour}-0`);
		for (let frame = 1; frame <= POP_FRAMES; frame += 1)
			this.time.delayedCall(frame * POP_FRAME_MS, () => {
				if (frame === POP_FRAMES) burst.destroy();
				else burst.setTexture(`pop-${drawn.colour}-${frame}`);
			});
	}

	private paint(
		key: string,
		{ width, height }: { width: number; height: number },
		draw: (paint: Paint) => void,
	) {
		const texture = this.textures.createCanvas(key, width, height);
		if (!texture) return;
		const { context } = texture;
		draw((colour, x, y, w, h) => {
			context.fillStyle = colour;
			context.fillRect(x, y, w, h);
		});
		texture.refresh();
	}
}

export function startPhaser(parent: HTMLElement, options: SceneOptions) {
	return new Phaser.Game({
		type: Phaser.AUTO,
		pixelArt: true,
		banner: false,
		// The typing session does this. Phaser must not listen as well.
		input: false,
		autoFocus: false,
		audio: { noAudio: true },
		scale: {
			parent,
			// CSS gives the parent a size that keeps the pixels even.
			mode: Phaser.Scale.FIT,
			expandParent: false,
			width: SKY.width,
			height: SKY.height,
		},
		scene: new BalloonScene(options),
	});
}
