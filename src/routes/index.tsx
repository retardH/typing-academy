import { createFileRoute, Link } from "@tanstack/react-router";
import { Computer } from "#/components/computer/computer";
import { Keyboard } from "#/components/computer/keyboard";
import { buttonVariants } from "#/components/ui/button";
import { KEY_ROWS } from "#/domain/curriculum/keyboard";
import { activeProfile } from "#/domain/progress/progress";
import { learnedKeys, nextLesson } from "#/domain/progress/unlock";
import { AvatarPicture } from "#/features/profile/avatar-picture";
import { useProgress } from "#/features/progress/use-progress";

export const Route = createFileRoute("/")({ component: Home });

const ALL_KEYS = `${KEY_ROWS.join("")} `;

function Home() {
	const { loaded, progress } = useProgress();
	const profile = activeProfile(progress);
	const next = profile && nextLesson(profile);
	const learned = profile ? learnedKeys(profile) : "";
	return (
		<main className="relative grid min-h-dvh content-center gap-6 px-4 py-6 md:px-0">
			<h1 className="text-center font-display text-[clamp(2rem,1rem+3vw,3.5rem)] leading-tight">
				Retro Typing Academy
			</h1>
			<nav className="flex justify-center gap-6 text-lg lg:absolute lg:top-4 lg:right-6">
				<Link to="/profile" className="rounded-md underline">
					Profile
				</Link>
				<Link to="/settings" className="rounded-md underline">
					Settings
				</Link>
			</nav>
			<Computer
				screen={
					profile ? (
						<Link
							to="/profile"
							aria-label={`Hello, ${profile.name}! Your profile`}
							className="group flex flex-wrap items-center justify-center gap-[1.5em] rounded-[1em] p-[0.5em] text-left [--focus:var(--glow)]"
						>
							<AvatarPicture
								avatar={profile.avatar}
								className="h-[6em] w-[6em]"
							/>
							<div>
								<p className="font-screen text-[2.25em] group-hover:underline">
									Hello, {profile.name}!
								</p>
								<p className="mt-[0.25em] text-glow-dim text-[1.125em]">
									{learned
										? "Coloured keys are the ones you know."
										: "Learn keys to colour in your keyboard."}
								</p>
							</div>
						</Link>
					) : (
						<>
							<p className="font-screen text-[2.25em]">Ready to type?</p>
							<p className="text-glow-dim text-[1.125em]">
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
							{learned && (
								<>
									<Link
										to="/practice"
										className={buttonVariants({
											variant: "quiet",
											size: "inline",
										})}
									>
										Practice
									</Link>
									<Link
										to="/games"
										className={buttonVariants({
											variant: "quiet",
											size: "inline",
										})}
									>
										Games
									</Link>
								</>
							)}
							<Link
								to="/lessons"
								className={buttonVariants({
									variant: next ? "quiet" : "primary",
									size: "inline",
								})}
							>
								Lessons
							</Link>
							{next && (
								<Link
									to="/lessons/$lessonId"
									params={{ lessonId: next.id }}
									className={buttonVariants({ size: "inline" })}
								>
									Start lesson {next.id}
								</Link>
							)}
						</>
					) : (
						<Link to="/profile" className={buttonVariants({ size: "inline" })}>
							Start
						</Link>
					))
				}
				keyboard={<Keyboard coloured={profile ? learned : ALL_KEYS} />}
			/>
		</main>
	);
}
