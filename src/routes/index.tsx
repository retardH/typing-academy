import { createFileRoute, Link } from "@tanstack/react-router";
import { Computer } from "#/components/computer/computer";
import { Keyboard } from "#/components/computer/keyboard";
import { SiteNav } from "#/components/page-header";
import { buttonVariants } from "#/components/ui/button";
import { ALL_KEYS } from "#/domain/curriculum/keyboard";
import { activeProfile } from "#/domain/progress/progress";
import { learnedKeys, nextLesson } from "#/domain/progress/unlock";
import { FingerGuideButton } from "#/features/finger-guide/finger-guide-button";
import { AvatarPicture } from "#/features/profile/avatar-picture";
import { useProgress } from "#/features/progress/use-progress";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
	const { loaded, progress } = useProgress();
	const profile = activeProfile(progress);
	const next = profile && nextLesson(profile);
	const learned = profile ? learnedKeys(profile) : "";
	return (
		<main className="[--around:14.25rem] grid min-h-dvh content-center gap-3.5 px-4 py-4 md:px-0">
			<SiteNav className="justify-self-center" />
			<h1 className="text-center font-display text-[clamp(2rem,1rem+3vw,3.5rem)] leading-tight">
				Typing Steps
			</h1>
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
								<p className="font-display text-[2.25em] group-hover:underline">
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
							<p className="font-display text-[2.25em]">Ready to type?</p>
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
						next ? (
							<Link
								to="/lessons/$lessonId"
								params={{ lessonId: next.id }}
								className={buttonVariants({ size: "inline" })}
							>
								Start lesson {next.id}
							</Link>
						) : (
							<Link
								to="/lessons"
								className={buttonVariants({ size: "inline" })}
							>
								See all lessons
							</Link>
						)
					) : (
						<Link to="/profile" className={buttonVariants({ size: "inline" })}>
							Start
						</Link>
					))
				}
				keyboard={<Keyboard coloured={profile ? learned : ALL_KEYS} />}
			/>
			<FingerGuideButton />
		</main>
	);
}
