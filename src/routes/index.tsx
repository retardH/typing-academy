import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Keycap } from "#/components/keycap";
import { PixelArt } from "#/components/pixel-art";
import { PixelHills } from "#/components/pixel-hills";

export const Route = createFileRoute("/")({ component: Home });

const CLOUD = [
	"0000011100000",
	"0001111111000",
	"0111111111110",
	"1111111111111",
	"0111111111110",
];

function Home() {
	const held = useHeldKeys();
	return (
		<main className="relative flex min-h-dvh flex-col items-center overflow-hidden px-6 pt-10 pb-24 text-center">
			<p className="font-pixel text-base">Retro Typing Academy</p>
			<h1 className="mt-10 max-w-4xl font-pixel text-[clamp(1.5rem,0.5rem+2.8vw,3rem)] leading-tight">
				Find the two keys with bumps
			</h1>
			<p className="mt-5 max-w-[45ch] text-xl">
				Rest your pointing fingers on F and J. Press them and watch.
			</p>
			<div className="relative z-10 mt-auto flex gap-10 pt-12">
				<Keycap label="F" size="giant" pressed={held.has("f")} />
				<Keycap label="J" size="giant" pressed={held.has("j")} />
			</div>
			<span className="absolute top-[18%] left-[5%] text-paper">
				<PixelArt rows={CLOUD} pixel={8} />
			</span>
			<span className="absolute top-[40%] right-[6%] text-paper">
				<PixelArt rows={CLOUD} pixel={12} />
			</span>
			<PixelHills className="absolute inset-x-0 bottom-0 h-[32vh] w-full" />
		</main>
	);
}

function useHeldKeys() {
	const [held, setHeld] = useState<ReadonlySet<string>>(new Set());
	useEffect(() => {
		const down = (event: KeyboardEvent) => {
			if (event.repeat) return;
			setHeld((keys) => new Set(keys).add(event.key.toLowerCase()));
		};
		const up = (event: KeyboardEvent) =>
			setHeld((keys) => {
				const next = new Set(keys);
				next.delete(event.key.toLowerCase());
				return next;
			});
		// The key-up never arrives if the window loses focus first.
		const clear = () => setHeld(new Set());
		window.addEventListener("keydown", down);
		window.addEventListener("keyup", up);
		window.addEventListener("blur", clear);
		return () => {
			window.removeEventListener("keydown", down);
			window.removeEventListener("keyup", up);
			window.removeEventListener("blur", clear);
		};
	}, []);
	return held;
}
