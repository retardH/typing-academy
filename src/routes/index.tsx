import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
	return (
		<main className="mx-auto max-w-2xl p-8">
			<h1 className="text-4xl font-bold">Retro Typing Academy</h1>
			<p className="mt-4 text-lg">Learn to type, one key at a time.</p>
		</main>
	);
}
