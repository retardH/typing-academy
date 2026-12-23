import { cn } from "#/lib/utils";

type TypingLineProps = {
	text: string;
	/** How many characters are done. */
	typed: number;
	/** The current character was just missed. */
	missed?: boolean;
};

export function TypingLine({ text, typed, missed = false }: TypingLineProps) {
	return (
		<p className="whitespace-pre-wrap text-5xl leading-relaxed">
			{[...text].map((char, index) => (
				<span
					// biome-ignore lint/suspicious/noArrayIndexKey: position is identity here
					key={index}
					className={cn(
						"relative border-transparent border-b-6 px-1",
						index < typed && "text-leaf-deep",
						index === typed && "border-ink bg-sun",
						index === typed &&
							missed &&
							"bg-coral outline-4 outline-ink -outline-offset-4 motion-safe:animate-nudge",
					)}
				>
					{char}
				</span>
			))}
		</p>
	);
}
