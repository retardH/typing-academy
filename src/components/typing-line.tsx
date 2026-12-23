import { cn } from "#/lib/utils";

type TypingLineProps = {
	text: string;
	/** How many characters are done. */
	typed: number;
	/** The current character was just missed. */
	missed?: boolean;
};

/** Text to type, for use on a dark screen. */
export function TypingLine({ text, typed, missed = false }: TypingLineProps) {
	return (
		<p className="whitespace-pre-wrap font-screen text-5xl leading-normal">
			{[...text].map((char, index) => (
				<span
					// biome-ignore lint/suspicious/noArrayIndexKey: position is identity here
					key={index}
					className={cn(
						"relative rounded-md px-1",
						index < typed && "text-glow-dim",
						index === typed && "bg-glow text-screen",
						index === typed &&
							missed &&
							"bg-red underline decoration-4 underline-offset-8 motion-safe:animate-nudge",
					)}
				>
					{char}
				</span>
			))}
		</p>
	);
}
