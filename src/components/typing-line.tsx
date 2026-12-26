import { cn } from "#/lib/utils";

type TypingLineProps = {
	text: string;
	/** How many characters are done. */
	typed: number;
	/** The current character was just missed. */
	missed?: boolean;
	/** Leaves out the nudge on a missed character. */
	still?: boolean;
};

/** Text to type, for use on a dark screen. */
export function TypingLine({
	text,
	typed,
	missed = false,
	still = false,
}: TypingLineProps) {
	return (
		<p className="whitespace-pre-wrap font-screen text-[3em] leading-normal">
			{[...text].map((char, index) => (
				<span
					// biome-ignore lint/suspicious/noArrayIndexKey: position is identity here
					key={index}
					className={cn(
						"relative rounded-[0.12em] px-[0.08em]",
						index < typed && "text-glow-dim",
						index === typed && "bg-glow text-screen",
						index === typed &&
							missed &&
							// The bar sits below the box, clear of tails such as j's. It is a
							// border so that it still shows in forced colours.
							"bg-red after:absolute after:inset-x-0 after:top-[calc(100%+0.06em)] after:rounded-full after:border-[0.04em] after:border-red",
						index === typed && missed && !still && "motion-safe:animate-nudge",
					)}
				>
					{char}
				</span>
			))}
		</p>
	);
}
