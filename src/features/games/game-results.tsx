import { useEffect, useRef } from "react";
import { Stars } from "#/components/stars";
import { starsFor } from "#/domain/progress/progress";
import { accuracy } from "#/domain/stats/stats";
import type { SessionResult } from "#/domain/typing/session";

type GameResultsProps = {
	headline: string;
	result: SessionResult;
	/** What the learner did, such as "balloons popped". */
	countLabel: string;
};

/**
 * A card over the game's last picture. It is sized by the game's screen, which
 * must be a container. Takes the focus, so it is read out.
 */
export function GameResults({
	headline,
	result,
	countLabel,
}: GameResultsProps) {
	const heading = useRef<HTMLHeadingElement>(null);
	useEffect(() => heading.current?.focus(), []);

	const stars = starsFor(result);
	const stats = [
		{
			label: "right keys",
			value: `${Math.floor((accuracy(result) ?? 0) * 100)}%`,
		},
		{ label: countLabel, value: result.completedTargets },
	];
	return (
		<div className="relative grid justify-items-center gap-[0.75em] rounded-[1.25em] bg-screen px-[2.5em] py-[1.25em] text-center text-[clamp(0.6rem,2.4cqi,1.75rem)] leading-tight motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95">
			<h2
				ref={heading}
				tabIndex={-1}
				className="font-display text-[2.25em] outline-none"
			>
				{headline}
			</h2>
			<div className="text-[1.5em] leading-none">
				<Stars earned={stars} />
			</div>
			<dl className="flex gap-[2.5em]">
				{stats.map(({ label, value }) => (
					<div key={label} className="flex flex-col-reverse">
						<dt className="text-glow-dim">{label}</dt>
						<dd className="font-screen text-[2em]">{value}</dd>
					</div>
				))}
			</dl>
			{stars === 1 && <p>Go slowly next time. Slow is good.</p>}
		</div>
	);
}
