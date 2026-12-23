import { createFileRoute, Link } from "@tanstack/react-router";
import { Computer } from "#/components/computer/computer";
import { Keyboard } from "#/components/computer/keyboard";
import { Stars } from "#/components/stars";
import { Stripes } from "#/components/stripes";
import { buttonVariants } from "#/components/ui/button";
import { KEY_ROWS } from "#/domain/curriculum/keyboard";
import { lessons } from "#/domain/curriculum/lessons";
import { activeProfile } from "#/domain/progress/progress";
import { AvatarPicture } from "#/features/players/avatar-picture";
import { useProgress } from "#/features/progress/use-progress";

export const Route = createFileRoute("/")({ component: Home });

const ALL_KEYS = `${KEY_ROWS.join("")} `;

function Home() {
	const { loaded, progress } = useProgress();
	const profile = activeProfile(progress);
	const [lesson] = lessons;
	const learned = lessons
		.filter(({ id }) => profile?.lessons[id])
		.map(({ keys }) => keys)
		.join("");
	return (
		<main className="relative isolate grid min-h-dvh content-center gap-6 overflow-hidden px-6 py-8">
			<Stripes className="absolute inset-x-0 top-1/2 -z-10 h-40" />
			<h1 className="text-center font-display text-[clamp(2rem,1rem+3vw,3.5rem)] leading-tight">
				Retro Typing Academy
			</h1>
			<Computer
				screen={
					profile ? (
						<div className="flex flex-wrap items-center justify-center gap-6 text-left">
							<AvatarPicture avatar={profile.avatar} pixel={6} />
							<div>
								<p className="font-screen text-4xl">Hello, {profile.name}!</p>
								<p className="mt-1 text-glow-dim text-lg">
									{learned
										? "Coloured keys are the ones you know."
										: "Learn keys to colour in your keyboard."}
								</p>
							</div>
							<Stars earned={profile.lessons[lesson.id]?.stars ?? 0} />
						</div>
					) : (
						<>
							<p className="font-screen text-4xl">Ready to type?</p>
							<p className="text-glow-dim text-lg">
								Find F and J, the two keys with bumps. Press them and watch.
							</p>
						</>
					)
				}
				controls={
					// Left out until saved progress is read, so the buttons do not change.
					loaded &&
					(profile ? (
						<>
							<Link
								to="/players"
								className={buttonVariants({ variant: "quiet", size: "small" })}
							>
								Change player
							</Link>
							<Link
								to="/lessons/$lessonId"
								params={{ lessonId: lesson.id }}
								className={buttonVariants({ size: "small" })}
							>
								Start lesson {lesson.id}
							</Link>
						</>
					) : (
						<Link to="/players" className={buttonVariants({ size: "small" })}>
							Start
						</Link>
					))
				}
				keyboard={<Keyboard coloured={profile ? learned : ALL_KEYS} />}
			/>
		</main>
	);
}
