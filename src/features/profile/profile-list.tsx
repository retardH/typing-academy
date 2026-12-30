import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Modal } from "#/components/modal";
import { Button } from "#/components/ui/button";
import {
	addProfile,
	MAX_PROFILES,
	type Profile,
	type Progress,
	removeProfile,
	selectProfile,
} from "#/domain/progress/progress";
import { updateProgress } from "#/features/progress/use-progress";
import { AvatarPicture } from "./avatar-picture";
import { ProfileForm } from "./profile-form";

/** Every profile on this browser, to switch, delete or add one. */
export function ProfileList({ progress }: { progress: Progress }) {
	const navigate = useNavigate();
	const [adding, setAdding] = useState(false);
	const [deleting, setDeleting] = useState<Profile | null>(null);
	const { profiles, activeProfileId } = progress;

	function change(update: (latest: Progress) => Progress) {
		updateProgress(update);
		navigate({ to: "/" });
	}

	return (
		<>
			<ul className="mb-6 grid gap-4">
				{profiles.map((profile) => (
					<li
						key={profile.id}
						aria-current={profile.id === activeProfileId || undefined}
						className="flex flex-wrap items-center gap-4"
					>
						<AvatarPicture avatar={profile.avatar} />
						<span className="min-w-40 font-semibold text-2xl">
							{profile.name}
						</span>
						{profile.id !== activeProfileId && (
							<Button
								aria-label={`Switch to ${profile.name}`}
								onClick={() =>
									change((latest) => selectProfile(latest, profile.id))
								}
								className="w-32"
							>
								Switch
							</Button>
						)}
						<Button
							variant="quiet"
							aria-label={`Delete ${profile.name}`}
							onClick={() => setDeleting(profile)}
						>
							Delete
						</Button>
					</li>
				))}
			</ul>
			{profiles.length < MAX_PROFILES ? (
				<Button variant="quiet" onClick={() => setAdding(true)}>
					Add a profile
				</Button>
			) : (
				<p className="text-lg">
					There is room for {MAX_PROFILES} profiles. Delete one to add another.
				</p>
			)}
			{adding && (
				<Modal wide title="Add a profile" onClose={() => setAdding(false)}>
					<ProfileForm
						onSave={(info) => change((latest) => addProfile(latest, info))}
					>
						<Button type="submit">Add</Button>
						<Button variant="quiet" onClick={() => setAdding(false)}>
							Cancel
						</Button>
					</ProfileForm>
				</Modal>
			)}
			{deleting && (
				<Modal
					title={`Delete ${deleting.name}?`}
					onClose={() => setDeleting(null)}
				>
					<p className="mb-6 text-lg">
						All of {deleting.name}'s stars and progress will be gone for good.
					</p>
					<form method="dialog" className="flex flex-wrap gap-4">
						<Button type="submit">Keep profile</Button>
						<Button
							type="submit"
							variant="quiet"
							onClick={() =>
								updateProgress((latest) => removeProfile(latest, deleting.id))
							}
						>
							Delete
						</Button>
					</form>
				</Modal>
			)}
		</>
	);
}
