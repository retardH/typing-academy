import { useEffect, useState } from "react";
import { FINGER_COLOURS } from "#/components/computer/finger-colours";
import { Keyboard } from "#/components/computer/keyboard";
import { KEYS } from "#/components/computer/layout";
import { Modal } from "#/components/modal";
import { Button } from "#/components/ui/button";
import {
	ALL_KEYS,
	describeFinger,
	type Finger,
	fingerFor,
	keyLabel,
	keysFor,
} from "#/domain/curriculum/keyboard";
import { cn } from "#/lib/utils";
import { Hand } from "./hand";

const FINGER_NAMES: Finger["name"][] = [
	"little",
	"ring",
	"middle",
	"pointing",
	"thumb",
];

/** The last key pressed that has a finger. It stays, so a quick tap is seen. */
function useLastKey() {
	const [char, setChar] = useState<string | null>(null);
	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.ctrlKey || event.altKey || event.metaKey) return;
			const key = KEYS.find(({ code }) => code === event.code);
			if (key?.char) setChar(key.char);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, []);
	return char;
}

/** Shows which finger goes with each colour. Press a key to see its finger. */
export function FingerGuide({ onClose }: { onClose: () => void }) {
	const char = useLastKey();
	const finger = char === null ? null : fingerFor(char);
	return (
		<Modal reference title="Finger guide" onClose={onClose}>
			<div className="grid gap-4">
				<p className="text-lg text-zinc-800">
					Each colour is one finger on each hand. Rest your pointing fingers on{" "}
					<strong>F</strong> and <strong>J</strong>, the keys with bumps.
				</p>
				<div className="mx-auto w-full max-w-[max(18rem,min(42rem,(100dvh-33.5rem)*3))]">
					<Keyboard coloured={ALL_KEYS} next={char} />
				</div>
				<p aria-live="polite" className="text-center text-xl">
					{char !== null && finger ? (
						<>
							Press <strong>{keyLabel(char)}</strong> with your{" "}
							<strong>{describeFinger(finger)}</strong>.
						</>
					) : (
						"Press any letter to see its finger."
					)}
				</p>
				<div className="grid grid-cols-2 items-center justify-items-center gap-x-6 gap-y-4 md:grid-cols-[1fr_auto_1fr]">
					<Hand side="left" active={finger} className="w-32 md:w-44" />
					<FingerTable active={finger} />
					<Hand side="right" active={finger} className="w-32 md:w-44" />
				</div>
				<form method="dialog" className="flex justify-center">
					<Button type="submit">Got it</Button>
				</form>
			</div>
		</Modal>
	);
}

const showKeys = (hand: "left" | "right", name: Finger["name"]) =>
	name === "thumb"
		? keyLabel(" ")
		: [...keysFor(hand, name)].join(" ").toUpperCase();

function FingerTable({ active }: { active: Finger | null }) {
	return (
		<table className="order-last col-span-2 whitespace-nowrap text-sm md:order-none md:col-span-1 md:text-base">
			<thead>
				<tr className="text-ink-soft text-sm">
					<th scope="col" className="px-2 md:px-3 text-right font-semibold">
						Left hand
					</th>
					<th scope="col" className="px-2 md:px-3 font-semibold">
						Finger
					</th>
					<th scope="col" className="px-2 md:px-3 text-left font-semibold">
						Right hand
					</th>
				</tr>
			</thead>
			<tbody>
				{FINGER_NAMES.map((name) => (
					<tr key={name} className={cn(active?.name === name && "bg-white")}>
						<td className="rounded-l-lg px-2 md:px-3 py-0.5 text-right">
							{showKeys("left", name)}
						</td>
						<th
							scope="row"
							className="px-2 md:px-3 text-left font-semibold capitalize"
						>
							<span className="flex items-center gap-2">
								<svg
									aria-hidden="true"
									viewBox="0 0 20 20"
									className="size-5 shrink-0"
								>
									<circle
										cx={10}
										cy={10}
										r={10}
										className={FINGER_COLOURS[name].edge}
									/>
									<circle
										cx={10}
										cy={9}
										r={8}
										className={FINGER_COLOURS[name].face}
									/>
								</svg>
								{name}
							</span>
						</th>
						<td className="rounded-r-lg px-2 md:px-3 text-left">
							{showKeys("right", name)}
						</td>
					</tr>
				))}
			</tbody>
		</table>
	);
}
