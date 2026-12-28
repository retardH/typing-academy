import type Phaser from "phaser";
import type { TypingSession } from "#/domain/typing/session";
import { type Size, VIEW } from "#/games/shared/pictures";
import { GameScene, type SceneOptions, startScene } from "#/games/shared/scene";
import {
	BOARD,
	DASH,
	FINISH,
	paintBoard,
	paintDash,
	paintFinish,
	paintLine,
	paintNotice,
} from "./pictures";
import type { TurboRound } from "./round";

/** Seen from above, driving to the right. */
const CAR: Size = { width: 160, height: 90 };
const TREE: Size = { width: 130, height: 130 };
/** One piece of the striped edge of the road. */
const KERB: Size = { width: 128, height: 20 };
const OTHERS = ["car-1", "car-2", "car-3"];
/** The learner is in the lane nearest the bottom. */
const YOU = { x: 540, y: 596 };
const LANES = [508, 420, 332];
/** Between the kerbs. */
const ROAD = { top: 282, bottom: 648 };
/** Units of `VIEW` in one lap. */
const LAP = 5000;
const BOARD_TOP = 30;
const BOARD_Y = BOARD_TOP + BOARD.height / 2;
const DASHES = 6;
/** Between the lanes. */
const DASH_ROWS = [376, 464, 552];
const TREES = 5;
const KERBS = 11;
/** How long a car takes to catch up with its place, about. */
const EASE_MS = 220;

type TurboOptions = SceneOptions & {
	session: TypingSession;
	round: TurboRound;
};

type Car = { image: Phaser.GameObjects.Image; place: number };

/** Draws the round. The rules are all in `round.ts`. */
class TurboScene extends GameScene {
	private you?: Car;
	private readonly others: Car[] = [];
	private readonly finishes: Phaser.GameObjects.Image[] = [];
	private trees: Phaser.GameObjects.Image[] = [];
	private dashes: Phaser.GameObjects.Image[] = [];
	private kerbs: Phaser.GameObjects.Image[] = [];
	/** What the board shows now. */
	private shows = "";
	private missed = false;

	constructor(
		zoom: number,
		private readonly options: TurboOptions,
	) {
		super("turbo", zoom, options.reducedMotion);
	}

	preload() {
		for (const name of ["car-you", ...OTHERS])
			this.loadPicture("turbo-typers", name, CAR);
		this.loadPicture("turbo-typers", "kerb", KERB);
		this.loadPicture("turbo-typers", "tree", TREE);
	}

	create() {
		if (this.failed) return this.options.onError();
		const { session, round, onReady } = this.options;
		this.paint("board", BOARD, paintBoard);
		this.paint("words", BOARD, () => {});
		this.paint("finish", FINISH, paintFinish);
		this.paint("dash", DASH, paintDash);

		this.trees = Array.from({ length: TREES }, () =>
			this.add.image(0, this.at(150), "tree"),
		);
		this.dashes = Array.from(
			{ length: DASHES * DASH_ROWS.length },
			(_, index) =>
				this.add.image(
					0,
					this.at(DASH_ROWS[Math.floor(index / DASHES)]),
					"dash",
				),
		);
		this.kerbs = Array.from({ length: KERBS * 2 }, (_, index) =>
			this.add
				.image(0, this.at(index < KERBS ? ROAD.top : ROAD.bottom), "kerb")
				.setOrigin(0.5, index < KERBS ? 1 : 0),
		);
		for (let lap = 1; lap <= round.laps; lap += 1)
			this.finishes.push(
				this.add.image(0, this.at(ROAD.top), "finish").setOrigin(0.5, 0),
			);
		this.you = this.addCar("car-you", YOU.y, 0);
		const middle = this.at(VIEW.width / 2);
		this.add.image(middle, this.at(BOARD_Y), "board");
		this.add.image(middle, this.at(BOARD_Y), "words");

		const unsubscribe = session.on((event) => {
			if (event.type === "mistake") this.missed = true;
			if (event.type === "correct") this.missed = false;
		});
		// Destroying the game does not shut its scenes down first.
		this.events.once("destroy", unsubscribe);
		onReady();
	}

	update(_time: number, delta: number) {
		if (this.failed || !this.you) return;
		const { session, round, reducedMotion } = this.options;
		round.advance(delta);
		const isRunning = session.getState().status === "running";
		const ease = isRunning ? 1 - Math.exp(-delta / EASE_MS) : 0;
		const { you } = this;
		you.place += (round.getPlace() - you.place) * ease;

		const xAt = (place: number) => this.at(YOU.x + (place - you.place) * LAP);
		for (const [index, place] of round.getOthers().entries()) {
			this.others[index] ??= this.addCar(OTHERS[index], LANES[index], place);
			const car = this.others[index];
			car.place += (place - car.place) * ease;
			car.image.setX(xAt(car.place));
		}
		// A step down leaves fewer cars.
		for (const { image } of this.others.splice(round.getOthers().length))
			image.destroy();
		// A finished lap leaves the whole car past the line.
		for (const [index, finish] of this.finishes.entries())
			finish.setX(xAt(index + 1) - this.at((CAR.width + FINISH.width) / 2));

		const moved = reducedMotion ? 0 : you.place * LAP;
		this.scroll(this.trees, TREE.width, moved);
		// Eleven pieces of 128 are as wide as the view and one more, so none show a gap.
		this.scroll(this.kerbs.slice(0, KERBS), KERB.width / 2, moved);
		this.scroll(this.kerbs.slice(KERBS), KERB.width / 2, moved);
		for (const row of DASH_ROWS.keys())
			this.scroll(
				this.dashes.slice(row * DASHES, (row + 1) * DASHES),
				DASH.width,
				moved,
			);
		this.drawBoard();
	}

	private addCar(name: string, y: number, place: number): Car {
		const image = this.add.image(this.at(YOU.x), this.at(y), name);
		return { image, place };
	}

	private drawBoard() {
		const { round } = this.options;
		const line = round.getLine();
		const coming = round.getComing();
		const notice = coming ? "New lap!" : "Finish!";
		this.showWords(
			line ? `${line.text} ${line.typed} ${this.missed} ${line.next}` : notice,
			(to) =>
				line
					? paintLine(to, { ...line, missed: this.missed })
					: paintNotice(to, { notice, coming }),
		);
	}

	private showWords(
		shows: string,
		draw: (context: CanvasRenderingContext2D) => void,
	) {
		if (shows === this.shows) return;
		this.shows = shows;
		const texture = this.textures.get("words") as Phaser.Textures.CanvasTexture;
		draw(texture.context);
		texture.refresh();
	}
}

export function startTurboTypers(parent: HTMLElement, options: TurboOptions) {
	return startScene(parent, (zoom) => new TurboScene(zoom, options));
}
