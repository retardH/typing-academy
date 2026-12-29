import { useState } from "react";
import { createRandom } from "#/domain/challenges/random";
import { keyLabel } from "#/domain/curriculum/keyboard";
import { weakLearnedKeys } from "#/domain/practice/practice";
import type { Profile } from "#/domain/progress/progress";
import { createTypingSession } from "#/domain/typing/session";
import { createFrogRound, RELAXED_HOPS, WAVES } from "#/games/frog-hop/round";
import type { Level, Mode } from "#/games/shared/difficulty";
import { createStart } from "#/games/shared/mount";
import { playSound } from "#/platform/sound";
import { GameMessage } from "./game-message";
import { type GameRunProps, GameShell } from "./game-shell";

type FrogGameProps = GameRunProps & {
	mode: Mode;
	level: Level;
	profile: Profile;
	/** Every key the learner has reached. */
	learned: string;
};

/** One round of Frog Hop. Needs a new `key` each time. */
export function FrogGame({
	mode,
	level,
	profile,
	learned,
	...run
}: FrogGameProps) {
	const [wave, setWave] = useState(1);
	const [{ session, start }] = useState(() => {
		const session = createTypingSession({ ignoreCase: true });
		const round = createFrogRound({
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
			onSplash: () => playSound("bump"),
		});
		const start = createStart(async () => {
			const { startFrogHop } = await import("#/games/frog-hop/scene");
			return (parent, options) =>
				startFrogHop(parent, { ...options, session, round });
		});
		return { session, start };
	});

	return (
		<GameShell
			{...run}
			session={session}
			start={start}
			profileId={profile.id}
			headline="Great hopping!"
			countLabel={(count) => (count === 1 ? "hop" : "hops")}
			background={
				<img
					src="/assets/frog-hop/pond.svg"
					alt=""
					className="absolute inset-0 size-full bg-[#a9dff0]"
				/>
			}
			status={({ completed, expected, over }) =>
				!over && (
					<GameMessage
						progress={
							mode === "adventure"
								? `Wave ${wave} of ${WAVES}`
								: `${completed} of ${RELAXED_HOPS} hops`
						}
						nearly={expected !== null && `Press ${keyLabel(expected)}.`}
					/>
				)
			}
		/>
	);
}
