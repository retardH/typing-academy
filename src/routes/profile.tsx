import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Panel } from "#/components/panel";
import { Button } from "#/components/ui/button";
import {
	activeProfile,
	addProfile,
	editProfile,
	type Profile,
} from "#/domain/progress/progress";
import { ProfileForm } from "#/features/profile/profile-form";
import { ProfileList } from "#/features/profile/profile-list";
import { updateProgress, useProgress } from "#/features/progress/use-progress";
import { pageTitle } from "#/lib/page-title";

export const Route = createFileRoute("/profile")({
	head: () => pageTitle("Your profile"),
	component: ProfilePage,
});

function ProfilePage() {
	const { loaded, canSave, progress } = useProgress();
	const profile = activeProfile(progress);
	const hasProfiles = progress.profiles.length > 0;
	return (
		<main className="mx-auto grid max-w-4xl gap-6 p-6">
			<div className="flex flex-wrap items-center justify-between gap-4">
				<h1 className="font-display text-4xl">Your profile</h1>
				<Link to="/" className="rounded-md text-lg underline">
					Home
				</Link>
			</div>
			{!canSave && (
				<p className="font-bold text-lg">
					This browser is not letting us save. You can still type, but your
					progress will be gone when you close the page.
				</p>
			)}
			{loaded && !hasProfiles && (
				<Panel aria-label="New profile">
					<FirstProfile />
				</Panel>
			)}
			{loaded && profile && (
				<Panel aria-label="Name and character">
					<EditProfile key={profile.id} profile={profile} />
				</Panel>
			)}
			{loaded && hasProfiles && (
				<Panel aria-labelledby="profiles">
					<h2 id="profiles" className="mb-6 font-display text-3xl">
						Switch profile
					</h2>
					<ProfileList progress={progress} />
				</Panel>
			)}
		</main>
	);
}

function FirstProfile() {
	const navigate = useNavigate();
	return (
		<ProfileForm
			onSave={(info) => {
				updateProgress((latest) => addProfile(latest, info));
				navigate({ to: "/" });
			}}
		>
			<Button type="submit">Save</Button>
		</ProfileForm>
	);
}

function EditProfile({ profile }: { profile: Profile }) {
	const [saved, setSaved] = useState(false);
	return (
		<ProfileForm
			info={profile}
			onEdit={() => setSaved(false)}
			onSave={(info) => {
				updateProgress((latest) => editProfile(latest, profile.id, info));
				setSaved(true);
			}}
		>
			<Button type="submit">Save</Button>
			<p aria-live="polite" className="font-bold text-lg">
				{saved && "Saved."}
			</p>
		</ProfileForm>
	);
}
