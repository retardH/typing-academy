import { useState } from "react";
import { createRandom } from "#/domain/challenges/random";
import { keyLabel } from "#/domain/curriculum/keyboard";
import { weakLearnedKeys } from "#/domain/practice/practice";
import type { Profile } from "#/domain/progress/progress";
import { createTypingSession } from "#/domain/typing/session";
import {
	createBalloonRound,
	RELAXED_POPS,
	WAVES,
} from "#/games/balloon-pop/round";
import type { Level, Mode } from "#/games/shared/difficulty";
import { createStart } from "#/games/shared/mount";
import { playSound } from "#/platform/sound";
import { GameMessage } from "./game-message";
import { type GameRunProps, GameShell } from "./game-shell";

export type BalloonGameProps = GameRunProps & {
	mode: Mode;
	level: Level;
	profile: Profile;
	/** Every key the learner has reached. */
	learned: string;
};

/** One round of Balloon Pop. Needs a new `key` each time. */
export function BalloonGame({
	mode,
	level,
	profile,
	learned,
	...run
}: BalloonGameProps) {
	const [wave, setWave] = useState(1);
	const [{ session, start }] = useState(() => {
		const session = createTypingSession({ ignoreCase: true });
		const round = createBalloonRound({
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
		});
		const start = createStart(async () => {
			const { startBalloonPop } = await import("#/games/balloon-pop/scene");
			return (parent, options) =>
				startBalloonPop(parent, {
					...options,
					session,
					round,
					letters: learned,
				});
		});
		return { session, start };
	});

	return (
		<GameShell
			{...run}
			session={session}
			start={start}
			profileId={profile.id}
			headline="Great popping!"
			countLabel={(count) =>
				count === 1 ? "balloon popped" : "balloons popped"
			}
			background={
				<img
					src="/assets/balloon-pop/meadow.svg"
					alt=""
					className="absolute inset-0 size-full bg-[#cfeffc]"
				/>
			}
			status={({ completed, missed, over }) =>
				!over && (
					<GameMessage
						progress={
							mode === "adventure"
								? `Wave ${wave} of ${WAVES}`
								: `${completed} of ${RELAXED_POPS} popped`
						}
						nearly={missed !== null && `No balloon has ${keyLabel(missed)}.`}
					/>
				)
			}
		/>
	);
}
