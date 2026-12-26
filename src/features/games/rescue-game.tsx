import { Shield } from "lucide-react";
import { useEffect, useState } from "react";
import { Stripes } from "#/components/stripes";
import { TypingLine } from "#/components/typing-line";
import { createRandom } from "#/domain/challenges/random";
import { keyLabel } from "#/domain/curriculum/keyboard";
import { weakLearnedKeys } from "#/domain/practice/practice";
import type { Profile } from "#/domain/progress/progress";
import { createTypingSession } from "#/domain/typing/session";
import {
	createRescueRound,
	MAX_SHIELDS,
	RELAXED_WORDS,
	WAVES,
} from "#/games/cosmic-rescue/round";
import type { Level, Mode } from "#/games/shared/difficulty";
import { createStart } from "#/games/shared/mount";
import { cn } from "#/lib/utils";
import { playSound } from "#/platform/sound";
import { type GameRunProps, GameShell } from "./game-shell";

type RescueGameProps = GameRunProps & {
	mode: Mode;
	level: Level;
	profile: Profile;
	/** Every key the learner has reached. */
	learned: string;
};

/** One round of Cosmic Rescue. Needs a new `key` each time. */
export function RescueGame({
	mode,
	level,
	profile,
	learned,
	...run
}: RescueGameProps) {
	const [wave, setWave] = useState(1);
	const [robot, setRobot] = useState<"away" | "coming" | "safe">("away");
	const [shields, setShields] = useState(MAX_SHIELDS);
	const [{ session, start }] = useState(() => {
		const session = createTypingSession({ ignoreCase: true });
		const round = createRescueRound({
			session,
			mode,
			level,
			learned,
			weak: weakLearnedKeys(profile.keyAttempts, learned),
			random: createRandom(Math.floor(Math.random() * 1_000_000)),
			now: () => performance.now(),
			onWave: (next) => {
				setWave(next);
				playSound("wave");
			},
			onRobot: (next) => {
				setRobot(next);
				playSound("wave");
			},
			onShields: (next, bumped) => {
				setShields(next);
				if (bumped) playSound("bump");
			},
		});
		const start = createStart(async () => {
			const { startCosmicRescue } = await import("#/games/cosmic-rescue/scene");
			return (parent, options) =>
				startCosmicRescue(parent, { ...options, session, round });
		});
		return { session, start };
	});

	/** The locked word, which is also shown below the game. */
	const [word, setWord] = useState<{ text: string; typed: number } | null>(
		null,
	);
	useEffect(
		() =>
			session.on(() => {
				const { lockedId, targets } = session.getState();
				setWord(targets.find(({ id }) => id === lockedId) ?? null);
			}),
		[session],
	);

	return (
		<GameShell
			{...run}
			session={session}
			start={start}
			profileId={profile.id}
			headline={robot === "safe" ? "Robot rescued!" : "Good flying!"}
			countLabel={(count) => (count === 1 ? "word typed" : "words typed")}
			background={<div className="absolute inset-0 bg-[#1f2350]" />}
			status={({ completed, missed, over }) =>
				over ? (
					<Stripes className="h-7 w-24 shrink-0 -skew-x-20 overflow-hidden rounded-sm" />
				) : (
					<div className="flex min-w-72 flex-1 items-center gap-4">
						<div className="shrink-0">
							<p className="font-bold text-lg leading-tight">
								{robot !== "away"
									? "Last word!"
									: mode === "adventure"
										? `Wave ${wave} of ${WAVES}`
										: `${completed} of ${RELAXED_WORDS} words`}
							</p>
							{mode === "adventure" && <Shields left={shields} />}
						</div>
						<div className="grid h-14 min-w-0 flex-1 content-center overflow-hidden rounded-xl bg-screen px-3 text-center text-glow leading-tight">
							{word ? (
								<div className="text-center text-[0.65rem]">
									<TypingLine
										text={word.text}
										typed={word.typed}
										missed={missed !== null}
										still
									/>
								</div>
							) : (
								<p aria-live="polite">
									{missed !== null
										? `Nearly. No word starts with ${keyLabel(missed)}.`
										: robot === "coming"
											? "Type the word to save the robot."
											: "Type a word you can see."}
								</p>
							)}
						</div>
					</div>
				)
			}
		/>
	);
}

function Shields({ left }: { left: number }) {
	return (
		<p
			role="img"
			aria-label={`${left} of ${MAX_SHIELDS} shields`}
			className="flex gap-0.5"
		>
			{Array.from({ length: MAX_SHIELDS }, (_, index) => (
				<Shield
					// biome-ignore lint/suspicious/noArrayIndexKey: position is identity here
					key={index}
					aria-hidden="true"
					className={cn("size-6", index < left && "fill-blue")}
				/>
			))}
		</p>
	);
}
