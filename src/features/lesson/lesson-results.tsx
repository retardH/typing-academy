import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { Computer } from "#/components/computer/computer";
import { Keyboard } from "#/components/computer/keyboard";
import { Stars } from "#/components/stars";
import { Button, buttonVariants } from "#/components/ui/button";
import { type LessonRecord, starsFor } from "#/domain/progress/progress";
import { accuracy, weakKeys, wordsPerMinute } from "#/domain/stats/stats";
import type { SessionResult } from "#/domain/typing/session";

const HEADLINES = {
	1: "You finished!",
	2: "Great typing!",
	3: "Amazing typing!",
};

type LessonResultsProps = {
	/** The lesson's keys, shown coloured in. */
	keys: string;
	result: SessionResult;
	/** The learner's record before this run, if they had one. */
	before: LessonRecord | undefined;
	onAgain: () => void;
};

export function LessonResults({
	keys,
	result,
	before,
	onAgain,
}: LessonResultsProps) {
	const heading = useRef<HTMLHeadingElement>(null);
	useEffect(() => heading.current?.focus(), []);

	const stars = starsFor(result);
	const score = accuracy(result) ?? 0;
	const wpm = wordsPerMinute(result);
	const practise = weakKeys(result.keyAttempts).map((key) =>
		key === " " ? "Space" : key.toUpperCase(),
	);
	const isBest = before !== undefined && score > before.bestAccuracy;

	return (
		<Computer
			screen={
				<>
					<h2
						ref={heading}
						tabIndex={-1}
						className="font-screen text-[2.25em] shadow-none outline-none"
					>
						{HEADLINES[stars]}
					</h2>
					<Stars earned={stars} />
					<p className="text-[1.5em]">
						<strong>{Math.floor(score * 100)}%</strong> of your key presses were
						right.
					</p>
					{isBest && (
						<p className="font-bold text-[1.125em]">That is your best yet!</p>
					)}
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
				</>
			}
			controls={
				<>
					<Link
						to="/"
						className={buttonVariants({ variant: "quiet", size: "inline" })}
					>
						Home
					</Link>
					<Button size="inline" onClick={onAgain}>
						Go again
					</Button>
				</>
			}
			keyboard={<Keyboard coloured={keys} />}
		/>
	);
}
