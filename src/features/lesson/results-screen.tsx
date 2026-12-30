import { useEffect, useRef } from "react";
import { Stars } from "#/components/stars";
import { keyLabel } from "#/domain/curriculum/keyboard";
import type { StarCount } from "#/domain/progress/progress";
import { accuracy, weakKeys, wordsPerMinute } from "#/domain/stats/stats";
import type { SessionResult } from "#/domain/typing/session";

/** More would not fit on one line. The weakest come first. */
const MAX_KEYS_SHOWN = 3;

type ResultsScreenProps = {
	headline: string;
	result: SessionResult;
	/** Lessons give stars; practice does not. */
	stars?: StarCount;
	isBest?: boolean;
};

/** What the computer shows after typing. Takes the focus, so it is read out. */
export function ResultsScreen({
	headline,
	result,
	stars,
	isBest = false,
}: ResultsScreenProps) {
	const heading = useRef<HTMLHeadingElement>(null);
	useEffect(() => heading.current?.focus(), []);

	const wpm = wordsPerMinute(result);
	const practise = weakKeys(result.keyAttempts)
		.slice(0, MAX_KEYS_SHOWN)
		.map(keyLabel);
	return (
		<div className="grid items-center gap-x-[2.5em] gap-y-[0.5em] @3xl:grid-cols-[auto_auto]">
			<div className="grid justify-items-center gap-[0.4em]">
				<h2
					ref={heading}
					tabIndex={-1}
					className="font-screen text-[2.25em] leading-tight shadow-none outline-none"
				>
					{headline}
				</h2>
				{stars && <Stars earned={stars} />}
				{isBest && (
					<p className="font-semibold text-[1.125em]">That is your best yet!</p>
				)}
			</div>
			<div className="grid gap-[0.25em] @3xl:text-left">
				<p className="text-[1.5em]">
					<strong>{Math.floor((accuracy(result) ?? 0) * 100)}%</strong> of your
					key presses were right.
				</p>
				{wpm !== null && (
					<p className="text-glow-dim text-[1.125em]">
						Speed: {Math.round(wpm)} words a minute
					</p>
				)}
				{practise.length > 0 && (
					<p className="text-[1.125em]">
						Keys to practise: {practise.join(", ")}
					</p>
				)}
				{stars === 1 && (
					<p className="text-[1.125em]">Go slowly next time. Slow is good.</p>
				)}
			</div>
		</div>
	);
}
