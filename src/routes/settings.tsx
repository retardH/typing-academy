import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Choice } from "#/components/choice";
import { Modal } from "#/components/modal";
import { Panel } from "#/components/panel";
import { Button } from "#/components/ui/button";
import {
	changeSettings,
	resetProgress,
	useProgress,
} from "#/features/progress/use-progress";
import { LevelChoice } from "#/features/settings/level-choice";
import { pageTitle } from "#/lib/page-title";

export const Route = createFileRoute("/settings")({
	head: () => pageTitle("Settings"),
	component: SettingsPage,
});

const SOUNDS = [
	{ value: true, label: "On" },
	{ value: false, label: "Off" },
];

const MOTIONS = [
	{ value: "system", label: "Same as this computer" },
	{ value: "less", label: "Less movement" },
] as const;

function SettingsPage() {
	const { loaded, canSave, progress } = useProgress();
	const { sound, motion } = progress.settings;
	return (
		<main className="mx-auto grid max-w-4xl gap-6 p-6">
			<div className="flex flex-wrap items-center justify-between gap-4">
				<h1 className="font-display text-4xl">Settings</h1>
				<nav className="flex gap-6 text-lg">
					<Link to="/about" className="rounded-md underline">
						About
					</Link>
					<Link to="/" className="rounded-md underline">
						Home
					</Link>
				</nav>
			</div>
			{!canSave && (
				<p className="font-bold text-lg">
					This browser is not letting us save. Your choices will last until you
					close the page.
				</p>
			)}
			{loaded && (
				<>
					<Panel aria-label="Choices for every profile" className="grid gap-7">
						<p className="text-lg">These are for every profile.</p>
						<fieldset>
							<legend className="mb-2 font-bold text-lg">Game sounds</legend>
							<div className="flex flex-wrap gap-3">
								{SOUNDS.map(({ value, label }) => (
									<Choice
										key={label}
										type="radio"
										name="sound"
										checked={sound === value}
										onChange={() => changeSettings({ sound: value })}
										className="min-w-20 bg-cap px-5 py-3 text-lg"
									>
										{label}
									</Choice>
								))}
							</div>
						</fieldset>
						<fieldset>
							<legend className="mb-2 font-bold text-lg">
								Starting speed in Adventure games
							</legend>
							<LevelChoice />
						</fieldset>
						<fieldset aria-describedby="about-motion">
							<legend className="mb-2 font-bold text-lg">Movement</legend>
							<div className="flex flex-wrap gap-3">
								{MOTIONS.map(({ value, label }) => (
									<Choice
										key={value}
										type="radio"
										name="motion"
										checked={motion === value}
										onChange={() => changeSettings({ motion: value })}
										className="bg-cap px-5 py-3 text-lg"
									>
										{label}
									</Choice>
								))}
							</div>
							<p id="about-motion" className="mt-3 text-lg">
								Less movement turns off extra movement. Adventure games still
								move, because that is how you play them.
							</p>
						</fieldset>
					</Panel>
					<StartOver />
				</>
			)}
		</main>
	);
}

function StartOver() {
	const [asking, setAsking] = useState(false);
	const [done, setDone] = useState(false);
	function reset() {
		resetProgress();
		setDone(true);
	}
	return (
		<Panel
			aria-labelledby="start-over"
			className="grid justify-items-start gap-5"
		>
			<div>
				<h2 id="start-over" className="mb-2 font-display text-3xl">
					Start over
				</h2>
				<p className="text-lg">
					Ask a grown-up first. This deletes every profile, all stars and these
					settings from this browser.
				</p>
			</div>
			<div className="flex flex-wrap items-center gap-4">
				<Button variant="quiet" onClick={() => setAsking(true)}>
					Delete everything
				</Button>
				<p aria-live="polite" className="font-bold text-lg">
					{done && "Everything is deleted."}
				</p>
			</div>
			{asking && (
				<Modal title="Delete everything?" onClose={() => setAsking(false)}>
					<p className="mb-6 text-lg">
						Every profile and all stars will be gone for good.
					</p>
					<form method="dialog" className="flex flex-wrap gap-4">
						<Button type="submit">Keep everything</Button>
						<Button type="submit" variant="quiet" onClick={reset}>
							Delete everything
						</Button>
					</form>
				</Modal>
			)}
		</Panel>
	);
}
