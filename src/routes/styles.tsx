import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Keycap } from "#/components/keycap";
import { Panel } from "#/components/panel";
import { Stars } from "#/components/stars";
import { TypingLine } from "#/components/typing-line";
import { Button } from "#/components/ui/button";

/** For development: every basic component in every state. Not pre-rendered. */
export const Route = createFileRoute("/styles")({ component: Styles });

const COLOURS = [
	"bg-ink",
	"bg-paper",
	"bg-mist",
	"bg-sky",
	"bg-sun",
	"bg-coral",
	"bg-leaf",
	"bg-leaf-deep",
	"bg-grape",
];

function Styles() {
	return (
		<main className="mx-auto grid max-w-5xl gap-8 p-8">
			<h1 className="font-pixel text-4xl">Look and feel</h1>
			<Sample title="Colours">
				{COLOURS.map((colour) => (
					<div key={colour} className="text-center">
						<div className={`pixel-box m-1 h-14 w-20 ${colour}`} />
						<span>{colour.slice(3)}</span>
					</div>
				))}
			</Sample>
			<Sample title="Type">
				<div className="grid gap-3">
					<p className="font-pixel text-2xl">Press Start 2P: Find keys</p>
					<p className="max-w-[60ch] text-xl">
						Atkinson Hyperlegible Next for everything you read or type.
					</p>
					<p className="text-4xl">I l 1 i j | O 0 o | rn m | , . ; :</p>
				</div>
			</Sample>
			<Sample title="Buttons">
				<Button>Start lesson</Button>
				<Button variant="secondary">Try again</Button>
				<Button variant="quiet">Skip ahead</Button>
				<Button disabled>Locked</Button>
			</Sample>
			<Sample title="Keys">
				<div className="flex gap-3 pt-8">
					<Keycap label="D" />
					<Keycap label="F" state="next" />
					<Keycap label="G" pressed />
					<Keycap label="H" state="missed" />
					<Keycap label="J" />
				</div>
			</Sample>
			<Sample title="Typing">
				<div className="grid gap-6">
					<TypingLine text="a sad lad asks" typed={5} />
					<TypingLine text="a sad lad asks" typed={5} missed />
				</div>
			</Sample>
			<Sample title="Stars">
				<Stars earned={0} />
				<Stars earned={2} />
				<Stars earned={3} />
			</Sample>
		</main>
	);
}

function Sample({ title, children }: { title: string; children: ReactNode }) {
	return (
		<Panel>
			<h2 className="mb-4 font-pixel text-base">{title}</h2>
			<div className="flex flex-wrap items-center gap-6">{children}</div>
		</Panel>
	);
}
