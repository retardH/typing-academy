import { useState } from "react";
import { createRandom } from "#/domain/challenges/random";
import { keyLabel } from "#/domain/curriculum/keyboard";
import { weakLearnedKeys } from "#/domain/practice/practice";
import type { Profile } from "#/domain/progress/progress";
import { createTypingSession } from "#/domain/typing/session";
import type { Level, Mode } from "#/games/shared/difficulty";
import { createStart } from "#/games/shared/mount";
import {
	createTurboRound,
	LAPS,
	RELAXED_LINES,
} from "#/games/turbo-typers/round";
import { playSound } from "#/platform/sound";
import { GameMessage } from "./game-message";
import { type GameRunProps, GameShell } from "./game-shell";

type TurboGameProps = GameRunProps & {
	mode: Mode;
	level: Level;
	profile: Profile;
	/** Every key the learner has reached. */
	learned: string;
};

/** One round of Turbo Typers. Needs a new `key` each time. */
export function TurboGame({
	mode,
	level,
	profile,
	learned,
	...run
}: TurboGameProps) {
	const [lap, setLap] = useState(1);
	const [{ session, start }] = useState(() => {
		const session = createTypingSession({ ignoreCase: true });
		const round = createTurboRound({
			session,
			mode,
			level,
			learned,
			weak: weakLearnedKeys(profile.keyAttempts, learned),
			random: createRandom(Math.floor(Math.random() * 1_000_000)),
			now: () => performance.now(),
			onLap: (next) => {
				setLap(next);
				playSound("wave");
			},
		});
		const start = createStart(async () => {
			const { startTurboTypers } = await import("#/games/turbo-typers/scene");
			return (parent, options) =>
				startTurboTypers(parent, { ...options, session, round });
		});
		return { session, start };
	});

	return (
		<GameShell
			{...run}
			session={session}
			start={start}
			profileId={profile.id}
			headline="Great driving!"
			countLabel={(count) => (count === 1 ? "line typed" : "lines typed")}
			background={
				<img
					src="/assets/turbo-typers/road.svg"
					alt=""
					className="absolute inset-0 size-full bg-[#2fc06c]"
				/>
			}
			status={({ completed, expected, over }) =>
				!over && (
					<GameMessage
						progress={
							mode === "adventure"
								? `Lap ${lap} of ${LAPS}`
								: `${completed} of ${RELAXED_LINES} lines`
						}
						nearly={expected !== null && `Press ${keyLabel(expected)}.`}
					/>
				)
			}
		/>
	);
}
