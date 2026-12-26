import type Phaser from "phaser";
import type { TypingSession } from "#/domain/typing/session";
import { BURST, paintBurst, VIEW } from "#/games/shared/pictures";
import { GameScene, type SceneOptions, startScene } from "#/games/shared/scene";
import {
	BALLOON,
	BALLOON_COLOURS,
	LETTER,
	LETTER_RISE,
	paintBalloon,
	paintLetter,
} from "./pictures";
import type { BalloonRound } from "./round";

type BalloonOptions = SceneOptions & {
	session: TypingSession;
	round: BalloonRound;
	/** Every key that can come up. */
	letters: string;
};

type Drawn = {
	box: Phaser.GameObjects.Container;
	colour: number;
	/** So that balloons do not bob in step. */
	phase: number;
};

/** Draws the round. The rules are all in `round.ts`. */
class BalloonScene extends GameScene {
	private readonly drawn = new Map<string, Drawn>();
	/** Runs only while the learner can type. */
	private clock = 0;

	constructor(
		zoom: number,
		private readonly options: BalloonOptions,
	) {
		super("balloons", zoom, options.reducedMotion);
	}

	create() {
		const { letters, onReady } = this.options;
		for (const char of letters)
			this.paint(`letter-${char}`, LETTER, (to) => paintLetter(to, char));
		for (const [index, colours] of BALLOON_COLOURS.entries()) {
			this.paint(`balloon-${index}`, BALLOON, (to) =>
				paintBalloon(to, colours),
			);
			this.paint(`pop-${index}`, BURST, (to) =>
				paintBurst(to, [colours.edge, colours.body]),
			);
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
			const travel = VIEW.height + BALLOON.height;
			box.setPosition(
				x * VIEW.width * this.zoom,
				(VIEW.height + BALLOON.height / 2 - height * travel + bob) * this.zoom,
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
		this.burst(x, y - LETTER_RISE * this.zoom, `pop-${drawn.colour}`);
	}
}

export function startBalloonPop(parent: HTMLElement, options: BalloonOptions) {
	return startScene(parent, (zoom) => new BalloonScene(zoom, options));
}
