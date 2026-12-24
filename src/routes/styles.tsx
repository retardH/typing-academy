import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Computer } from "#/components/computer/computer";
import { Keyboard } from "#/components/computer/keyboard";
import { Panel } from "#/components/panel";
import { Stars } from "#/components/stars";
import { TypingLine } from "#/components/typing-line";
import { Button } from "#/components/ui/button";
import { KEY_ROWS } from "#/domain/curriculum/keyboard";

/** For development: the basic components in their states. Not pre-rendered. */
export const Route = createFileRoute("/styles")({ component: Styles });

const COLOURS = [
	"bg-teal",
	"bg-case",
	"bg-cap",
	"bg-screen",
	"bg-glow",
	"bg-ink",
	"bg-red",
	"bg-orange",
	"bg-yellow",
	"bg-green",
	"bg-blue",
	"bg-violet",
];

function Styles() {
	return (
		<main className="mx-auto grid max-w-5xl gap-8 p-8">
			<h1 className="font-display text-5xl">Look and feel</h1>
			<Sample title="Colours">
				{COLOURS.map((colour) => (
					<div key={colour} className="text-center">
						<div className={`h-14 w-16 rounded-xl border-2 ${colour}`} />
						{colour.slice(3)}
					</div>
				))}
			</Sample>
			<Sample title="Type">
				<div className="grid gap-2 text-2xl">
					<p className="font-display text-4xl">Righteous for headings</p>
					<p>Atkinson Hyperlegible Next for reading. I l 1 | O 0 o</p>
					<p className="font-screen">
						Atkinson Mono for the screen. I l 1 | O 0 o
					</p>
				</div>
			</Sample>
			<Sample title="Buttons and stars">
				<Button>Start lesson</Button>
				<Button variant="quiet">Skip ahead</Button>
				<Button size="inline">Inline</Button>
				<Stars earned={2} />
			</Sample>
			<Computer
				screen={
					<>
						<TypingLine text="a sad lad asks" typed={5} />
						<TypingLine text="a sad lad asks" typed={7} missed />
					</>
				}
				keyboard={
					<Keyboard coloured={`${KEY_ROWS.join("")} `} next="t" missed="p" />
				}
			/>
		</main>
	);
}

function Sample({ title, children }: { title: string; children: ReactNode }) {
	return (
		<Panel>
			<h2 className="mb-4 font-display text-2xl">{title}</h2>
			<div className="flex flex-wrap items-center gap-6">{children}</div>
		</Panel>
	);
}
