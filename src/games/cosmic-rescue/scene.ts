import type Phaser from "phaser";
import type { TypingSession } from "#/domain/typing/session";
import { BURST, paintBurst, VIEW } from "#/games/shared/pictures";
import { GameScene, type SceneOptions, startScene } from "#/games/shared/scene";
import {
	CELL_COLOURS,
	FLAME,
	LABEL,
	paintFlame,
	paintLabel,
	paintRing,
	paintStar,
	RING,
	ROCK_COLOURS,
	SHIELD_COLOURS,
	SHIP,
	STAR,
} from "./pictures";
import { MAX_SHIELDS, type RescueRound, type Thing } from "./round";

const ROCKS = ["rock-1", "rock-2", "rock-3", "rock-4"];
const SIZES: Record<string, number> = {
	...Object.fromEntries(ROCKS.map((rock) => [rock, 190])),
	ship: SHIP.size,
	cell: 120,
	robot: 150,
};
const START_X = 1420;
const END_X = 290;
const LANE_HEIGHT = 215;
/** How much of its lane's height a thing loses on the way to the ship. */
const CONVERGE = 0.65;
const STARS = 70;

type RescueOptions = SceneOptions & {
	session: TypingSession;
	round: RescueRound;
};

type Drawn = {
	kind: Thing["kind"];
	box: Phaser.GameObjects.Container;
	picture: Phaser.GameObjects.Image;
	/** The label's texture, and what it shows now. */
	label: string;
	shows: string;
};

/** Draws the round. The rules are all in `round.ts`. */
class RescueScene extends GameScene {
	private readonly drawn = new Map<string, Drawn>();
	private readonly completed = new Set<string>();
	private readonly stars: {
		image: Phaser.GameObjects.Image;
		speed: number;
	}[] = [];
	private ship?: Phaser.GameObjects.Image;
	private ring?: Phaser.GameObjects.Image;
	private flame?: Phaser.GameObjects.Image;
	private shields = MAX_SHIELDS;
	private failed = false;
	/** Runs only while the learner can type. */
	private clock = 0;

	constructor(
		zoom: number,
		private readonly options: RescueOptions,
	) {
		super("rescue", zoom, options.reducedMotion);
	}

	preload() {
		this.load.on("loaderror", () => {
			this.failed = true;
		});
		for (const [name, size] of Object.entries(SIZES)) {
			const pixels = Math.ceil(size * this.zoom);
			this.load.svg(name, `/assets/cosmic-rescue/${name}.svg`, {
				width: pixels,
				height: pixels,
			});
		}
	}

	create() {
		if (this.failed) return this.options.onError();
		this.paint("ring", RING, paintRing);
		this.paint("flame", FLAME, paintFlame);
		this.paint("star", STAR, paintStar);
		for (const [name, colours] of [
			["rock", ROCK_COLOURS],
			["cell", CELL_COLOURS],
			["shield", SHIELD_COLOURS],
		] as const)
			this.paint(`${name}-burst`, BURST, (to) => paintBurst(to, colours));

		for (let i = 0; i < STARS; i += 1) {
			// Far stars are smaller, dimmer and slower.
			const near = Math.random();
			const image = this.add
				.image(this.at(Math.random() * VIEW.width), 0, "star")
				.setY(this.at(Math.random() * VIEW.height))
				.setScale(0.25 + near * 0.55)
				.setAlpha(0.3 + near * 0.5);
			this.stars.push({ image, speed: 10 + near * 40 });
		}
		const { x, y, size } = SHIP;
		this.flame = this.add
			.image(this.at(x - size / 3), this.at(y), "flame")
			.setOrigin(1, 0.5);
		this.ship = this.add.image(this.at(x), this.at(y), "ship").setAngle(90);
		this.ring = this.add.image(this.at(x), this.at(y), "ring");

		const { session, onReady } = this.options;
		const unsubscribe = session.on((event) => {
			if (event.type === "targetCompleted") this.completed.add(event.targetId);
		});
		// Destroying the game does not shut its scenes down first.
		this.events.once("destroy", unsubscribe);
		onReady();
	}

	update(_time: number, delta: number) {
		if (this.failed) return;
		const { session, round, reducedMotion } = this.options;
		const { status, lockedId, targets } = session.getState();
		const moves = status === "running" && !reducedMotion;
		if (status === "running") this.clock += delta;
		round.advance(delta);
		if (moves) this.moveStars((round.isSlow() ? 0.4 : 1) * delta);
		this.drawShip();

		const typed = new Map(targets.map((target) => [target.id, target.typed]));
		const gone = new Set(this.drawn.keys());
		for (const thing of round.getThings()) {
			gone.delete(thing.id);
			const drawn = this.drawn.get(thing.id) ?? this.addThing(thing);
			const { box, picture, kind } = drawn;
			const { progress, lane } = thing;
			box.setPosition(
				this.at(START_X - progress * (START_X - END_X)),
				this.at(SHIP.y + lane * LANE_HEIGHT * (1 - CONVERGE * progress)),
			);
			if (moves && kind === "rock")
				picture.angle += delta * (Number(thing.id) % 2 ? 0.012 : -0.012);
			this.drawLabel(drawn, {
				text: thing.text,
				typed: typed.get(thing.id) ?? 0,
				locked: thing.id === lockedId,
			});
		}
		for (const id of gone) this.removeThing(id);
	}

	private at(units: number) {
		return units * this.zoom;
	}

	private moveStars(ms: number) {
		const width = this.at(VIEW.width);
		for (const { image, speed } of this.stars) {
			image.x -= this.at((speed * ms) / 1000);
			if (image.x < 0) image.x += width;
		}
	}

	private drawShip() {
		const { round, reducedMotion } = this.options;
		const shields = round.getShields();
		if (shields < this.shields)
			this.burst(this.at(SHIP.x), this.at(SHIP.y), "shield-burst");
		this.shields = shields;
		this.ring?.setAlpha(shields / MAX_SHIELDS);

		const sway = reducedMotion ? 0 : Math.sin(this.clock / 600) * 6;
		for (const part of [this.ship, this.ring, this.flame])
			part?.setY(this.at(SHIP.y + sway));
		const flicker = reducedMotion ? 1 : 1 + Math.sin(this.clock / 60) * 0.1;
		this.flame?.setVisible(!round.isSlow()).setScale(flicker, 1);
	}

	private addThing({ id, kind }: Thing): Drawn {
		const label = `label-${id}`;
		this.paint(label, LABEL, () => {});
		const isRock = kind === "rock";
		const picture = this.add.image(
			0,
			isRock ? 0 : this.at(-72),
			isRock ? ROCKS[Number(id) % ROCKS.length] : kind,
		);
		const words = this.add.image(0, isRock ? 0 : this.at(48), label);
		const box = this.add.container(0, 0, [picture, words]);
		const drawn = { kind, box, picture, label, shows: "" };
		this.drawn.set(id, drawn);
		return drawn;
	}

	private drawLabel(drawn: Drawn, word: Parameters<typeof paintLabel>[1]) {
		const shows = `${word.typed} ${word.locked}`;
		if (drawn.shows === shows) return;
		drawn.shows = shows;
		drawn.box.setDepth(word.locked ? 1 : 0);
		const texture = this.textures.get(
			drawn.label,
		) as Phaser.Textures.CanvasTexture;
		paintLabel(texture.context, word);
		texture.refresh();
	}

	private removeThing(id: string) {
		const drawn = this.drawn.get(id);
		if (!drawn) return;
		this.drawn.delete(id);
		const { box, kind, label } = drawn;
		const { x, y } = box;
		const isDone = this.completed.delete(id);
		box.destroy();
		this.textures.remove(label);
		if (kind === "rock") this.burst(x, y, "rock-burst");
		else if (!isDone) this.flyTo(kind, { x, y }, { x: this.at(-150), y });
		else {
			if (kind === "cell") this.burst(x, y, "cell-burst");
			this.flyTo(kind, { x, y }, { x: this.at(SHIP.x), y: this.at(SHIP.y) });
		}
	}

	/** Sends a picture on its way out, such as the robot to the ship. */
	private flyTo(
		name: string,
		from: { x: number; y: number },
		to: { x: number; y: number },
	) {
		const picture = this.add.image(from.x, from.y - this.at(72), name);
		this.tweens.add({
			targets: picture,
			...(this.options.reducedMotion ? { alpha: 0 } : { ...to, scale: 0.3 }),
			duration: 900,
			ease: "Sine.easeIn",
			onComplete: () => picture.destroy(),
		});
	}
}

export function startCosmicRescue(parent: HTMLElement, options: RescueOptions) {
	return startScene(parent, (zoom) => new RescueScene(zoom, options));
}
