import { createFileRoute, Link } from "@tanstack/react-router";
import { Computer } from "#/components/computer/computer";
import { Keyboard } from "#/components/computer/keyboard";
import { buttonVariants } from "#/components/ui/button";
import { KEY_ROWS } from "#/domain/curriculum/keyboard";
import { activeProfile } from "#/domain/progress/progress";
import { learnedKeys, nextLesson } from "#/domain/progress/unlock";
import { AvatarPicture } from "#/features/players/avatar-picture";
import { useProgress } from "#/features/progress/use-progress";

export const Route = createFileRoute("/")({ component: Home });

const ALL_KEYS = `${KEY_ROWS.join("")} `;

function Home() {
	const { loaded, progress } = useProgress();
	const profile = activeProfile(progress);
	const next = profile && nextLesson(profile);
	const learned = profile ? learnedKeys(profile) : "";
	return (
		<main className="grid min-h-dvh content-center gap-6 px-4 py-6 md:px-0">
			<h1 className="text-center font-display text-[clamp(2rem,1rem+3vw,3.5rem)] leading-tight">
				Retro Typing Academy
			</h1>
			<Computer
				screen={
					profile ? (
						<div className="flex flex-wrap items-center justify-center gap-[1.5em] text-left">
							<AvatarPicture
								avatar={profile.avatar}
								className="h-[6em] w-[6em]"
							/>
							<div>
								<p className="font-screen text-[2.25em]">
									Hello, {profile.name}!
								</p>
								<p className="mt-[0.25em] text-glow-dim text-[1.125em]">
									{learned
										? "Coloured keys are the ones you know."
										: "Learn keys to colour in your keyboard."}
								</p>
							</div>
						</div>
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
							<Link
								to="/players"
								className={buttonVariants({ variant: "quiet", size: "inline" })}
							>
								Change player
							</Link>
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
										to="/games/balloon-pop"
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
						<Link to="/players" className={buttonVariants({ size: "inline" })}>
							Start
						</Link>
					))
				}
				keyboard={<Keyboard coloured={profile ? learned : ALL_KEYS} />}
			/>
		</main>
	);
}
