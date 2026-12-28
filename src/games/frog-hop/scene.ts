import type Phaser from "phaser";
import type { TypingSession } from "#/domain/typing/session";
import { BURST, paintBurst, type Size } from "#/games/shared/pictures";
import { GameScene, type SceneOptions, startScene } from "#/games/shared/scene";
import { PAD, type PadLook, paintPad, paintRipple } from "./pictures";
import type { FrogRound } from "./round";

/** Seen from above. The pictures of the frog face right. */
const FROG: Size = { width: 144, height: 144 };
/** The pond is made of pieces that join up, each this far from the last. */
const PIECE = 640;
/** Enough to fill the view with one coming in and one going out. */
const PIECES = 4;
/** A little wider than `PIECE`, so that no gap shows between two. */
const BANK: Size = { width: 644, height: 130 };
const WATER: Size = { width: 644, height: 440 };
/** From the back to the front, with the middle of each. */
const SCENERY = [
	{ name: "water", size: WATER, y: 360 },
	{ name: "bank-top", size: BANK, y: 65 },
	{ name: "bank-bottom", size: BANK, y: 655 },
];

/** Where the frog comes to rest. The pads move past it. */
const FROG_X = 150;
const MIDDLE_Y = 360;
/** How far the path swings up and down. */
const SWING = 78;
/** Between two pads of one pattern. */
const GAP = 180;
const PATTERN_GAP = 34;
const FLOWER_GAP = 26;
/** Pads kept behind the frog until they are out of sight. */
const BEHIND = 3;

/** Short, so that a hop is over before the next key. */
const HOP_MS = 150;
/** How much larger the frog is in the middle of a hop. */
const HOP_GROW = 0.22;
/** How long the view takes to catch up with the frog, about. */
const EASE_MS = 150;
const FADE_MS = 200;
const RIPPLE_MS = 1400;
const SPLASH_COLOURS: [string, string] = ["#ffffff", "#5fb9dc"];
const DEPTH = { ripple: 1, pad: 2, frog: 3 };

type FrogOptions = SceneOptions & {
	session: TypingSession;
	round: FrogRound;
};

type Point = { x: number; y: number };

/** Draws the round. The rules are all in `round.ts`. */
class FrogScene extends GameScene {
	private readonly pads = new Map<number, Phaser.GameObjects.Image>();
	/** Where each pad is, along the whole path. */
	private readonly points: Point[] = [];
	private frog?: Phaser.GameObjects.Image;
	private ripple?: Phaser.GameObjects.Image;
	private scenery: Phaser.GameObjects.Image[][] = [];
	private place = 0;
	private from: Point = { x: 0, y: 0 };
	private frogAt: Point = { x: 0, y: 0 };
	private hopMs = HOP_MS;
	private viewX = 0;
	private waterMs = 0;
	private wasSwimming = false;

	constructor(
		zoom: number,
		private readonly options: FrogOptions,
	) {
		super("frog", zoom, options.reducedMotion);
	}

	preload() {
		for (const name of ["frog-sit", "frog-leap", "frog-swim"])
			this.loadPicture("frog-hop", name, FROG);
		for (const { name, size } of SCENERY)
			this.loadPicture("frog-hop", name, size);
	}

	create() {
		if (this.failed) return this.options.onError();
		this.paint("burst", BURST, (to) => paintBurst(to, SPLASH_COLOURS));
		this.paint("ripple", PAD, paintRipple);
		this.ripple = this.add
			.image(0, 0, "ripple")
			.setDepth(DEPTH.ripple)
			.setVisible(false);
		this.scenery = SCENERY.map(({ name, y }) =>
			Array.from({ length: PIECES }, () => this.add.image(0, this.at(y), name)),
		);
		this.frog = this.add.image(0, 0, "frog-sit").setDepth(DEPTH.frog);
		this.frogAt = this.pointOf(0);
		this.from = this.frogAt;
		this.options.onReady();
	}

	update(_time: number, delta: number) {
		if (this.failed || !this.frog) return;
		const { session, round, reducedMotion } = this.options;
		round.advance(delta);
		const isRunning = session.getState().status === "running";
		const ms = isRunning ? delta : 0;
		this.waterMs += ms;

		if (round.getPlace() !== this.place) {
			// From wherever the frog is, so that fast typing never waits.
			this.place = round.getPlace();
			this.from = this.frogAt;
			this.hopMs = 0;
		}
		this.hopMs = Math.min(this.hopMs + ms, HOP_MS);
		const to = this.pointOf(this.place);
		const done = this.hopMs / HOP_MS;
		this.frogAt = {
			x: this.from.x + (to.x - this.from.x) * done,
			y: this.from.y + (to.y - this.from.y) * done,
		};
		this.viewX += (to.x - this.viewX) * (1 - Math.exp(-ms / EASE_MS));

		this.drawPads(ms);
		this.drawFrog(to, done);
		const moved = reducedMotion ? 0 : this.viewX;
		for (const row of this.scenery) this.scroll(row, PIECE, moved);
	}

	/** Pads swing up and down, and each pattern is a small group. */
	private pointOf(index: number): Point {
		const pads = this.options.round.getPads();
		for (let next = this.points.length; next <= index; next += 1) {
			const before = this.points[next - 1];
			let gap = GAP;
			if (pads[next].startsPattern) gap += PATTERN_GAP;
			if (pads[next].kind === "flower" || pads[next - 1]?.kind === "flower")
				gap += FLOWER_GAP;
			this.points.push({
				x: before ? before.x + gap : 0,
				y: MIDDLE_Y + Math.sin(next * 1.25) * SWING,
			});
		}
		return this.points[index];
	}

	private xOf({ x }: Point) {
		return this.at(FROG_X + x - this.viewX);
	}

	private drawPads(ms: number) {
		const { round, reducedMotion } = this.options;
		const all = round.getPads();
		const last = Math.min(this.place + round.getShown(), all.length - 1);
		for (let index = this.place; index <= last; index += 1) {
			if (this.pads.has(index)) continue;
			const pad = this.add
				.image(0, 0, "ripple")
				.setDepth(DEPTH.pad)
				.setAlpha(reducedMotion || this.waterMs === 0 ? 1 : 0);
			this.pads.set(index, pad);
		}
		for (const [index, image] of this.pads) {
			if (index < this.place - BEHIND) {
				image.destroy();
				this.pads.delete(index);
				continue;
			}
			const { kind, letter } = all[index];
			const point = this.pointOf(index);
			const sunk = index === this.place ? round.getSunk() : 0;
			const shown = index === this.place ? 1 - sunk * 0.55 : 1;
			image
				.setTexture(
					this.padTexture({
						kind,
						letter: index > this.place ? letter : "",
						isNext: index === this.place + 1,
					}),
				)
				.setPosition(this.xOf(point), this.at(point.y))
				.setScale(1 - sunk * 0.25)
				.setAlpha(Math.min(image.alpha + ms / FADE_MS, shown));
		}
	}

	/** Each look is painted once and kept, so that a hop costs nothing. */
	private padTexture(look: PadLook) {
		const key = `pad-${look.kind}-${look.letter}-${look.isNext}`;
		if (!this.textures.exists(key))
			this.paint(key, PAD, (to) => paintPad(to, look));
		return key;
	}

	private drawFrog(to: Point, done: number) {
		const { round, reducedMotion } = this.options;
		const { frog, ripple, from, frogAt } = this;
		if (!frog || !ripple) return;
		const x = this.xOf(frogAt);
		const y = this.at(frogAt.y);
		const isSwimming = round.isSwimming();
		const isHopping = done < 1;
		const sunk = round.getSunk();

		if (isSwimming && !this.wasSwimming) this.burst(x, y, "burst");
		this.wasSwimming = isSwimming;

		const grown = isHopping && !reducedMotion ? Math.sin(done * Math.PI) : 0;
		const sitting = isSwimming ? "frog-swim" : "frog-sit";
		frog
			.setTexture(isHopping ? "frog-leap" : sitting)
			.setPosition(x, y)
			.setScale(1 + grown * HOP_GROW - (isSwimming ? 0 : sunk * 0.12));
		if (isHopping) frog.setRotation(Math.atan2(to.y - from.y, to.x - from.x));
		else if (isSwimming) frog.setRotation(0);

		const spread = reducedMotion ? 0.5 : (this.waterMs % RIPPLE_MS) / RIPPLE_MS;
		ripple
			.setVisible(sunk > 0 && !isHopping)
			.setPosition(x, y)
			.setScale(0.8 + spread * 0.35)
			.setAlpha((1 - spread) * Math.min(0.3 + sunk, 1));
	}
}

export function startFrogHop(parent: HTMLElement, options: FrogOptions) {
	return startScene(parent, (zoom) => new FrogScene(zoom, options));
}
