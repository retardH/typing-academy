import { useNavigate } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { Modal } from "#/components/modal";
import { Button } from "#/components/ui/button";
import {
	type Profile,
	type Progress,
	removeProfile,
	renameProfile,
	selectProfile,
} from "#/domain/progress/progress";
import { updateProgress } from "#/features/progress/use-progress";
import { AvatarPicture } from "./avatar-picture";
import { NameField } from "./name-field";

type Editing = { action: "rename" | "delete"; profile: Profile };

export function PlayerList({ progress }: { progress: Progress }) {
	const navigate = useNavigate();
	const [editing, setEditing] = useState<Editing | null>(null);
	const close = () => setEditing(null);

	function play(id: string) {
		updateProgress((latest) => selectProfile(latest, id));
		navigate({ to: "/" });
	}

	return (
		<>
			<ul className="grid gap-4">
				{progress.profiles.map((profile) => (
					<li key={profile.id} className="flex flex-wrap items-center gap-4">
						<AvatarPicture avatar={profile.avatar} />
						<span className="min-w-40 font-bold text-2xl">
							{profile.name}
							{profile.id === progress.activeProfileId && (
								<span className="block font-normal text-base text-ink-soft">
									Playing now
								</span>
							)}
						</span>
						<Button
							aria-label={`Play as ${profile.name}`}
							onClick={() => play(profile.id)}
						>
							Play
						</Button>
						<Button
							variant="quiet"
							aria-label={`Rename ${profile.name}`}
							onClick={() => setEditing({ action: "rename", profile })}
						>
							Rename
						</Button>
						<Button
							variant="quiet"
							aria-label={`Delete ${profile.name}`}
							onClick={() => setEditing({ action: "delete", profile })}
						>
							Delete
						</Button>
					</li>
				))}
			</ul>
			{editing?.action === "rename" && (
				<RenameModal profile={editing.profile} onClose={close} />
			)}
			{editing?.action === "delete" && (
				<DeleteModal profile={editing.profile} onClose={close} />
			)}
		</>
	);
}

type EditModalProps = { profile: Profile; onClose: () => void };

function RenameModal({ profile, onClose }: EditModalProps) {
	function submit(event: FormEvent<HTMLFormElement>) {
		const name = String(new FormData(event.currentTarget).get("name"));
		updateProgress((latest) => renameProfile(latest, profile.id, name));
	}
	return (
		<Modal title="Change nickname" onClose={onClose}>
			<form method="dialog" onSubmit={submit} className="grid gap-6">
				<NameField label="Nickname" defaultValue={profile.name} />
				<div className="flex flex-wrap gap-4">
					<Button type="submit">Save</Button>
					<Button variant="quiet" onClick={onClose}>
						Cancel
					</Button>
				</div>
			</form>
		</Modal>
	);
}

function DeleteModal({ profile, onClose }: EditModalProps) {
	function remove() {
		updateProgress((latest) => removeProfile(latest, profile.id));
		onClose();
	}
	return (
		<Modal title={`Delete ${profile.name}?`} onClose={onClose}>
			<p className="mb-6 text-lg">
				All of {profile.name}'s stars and progress will be gone for good.
			</p>
			<div className="flex flex-wrap gap-4">
				<Button onClick={onClose}>Keep player</Button>
				<Button variant="quiet" onClick={remove}>
					Delete
				</Button>
			</div>
		</Modal>
	);
}
