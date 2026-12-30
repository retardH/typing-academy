import type { FormEvent, ReactNode } from "react";
import { Choice } from "#/components/choice";
import {
	AVATARS,
	type Avatar,
	MAX_NAME_LENGTH,
	type Profile,
} from "#/domain/progress/progress";
import { AvatarPicture } from "./avatar-picture";
import { NameField } from "./name-field";

export type ProfileInfo = Pick<Profile, "name" | "avatar">;

type ProfileFormProps = {
	/** What to fill in at first. */
	info?: ProfileInfo;
	onSave: (info: ProfileInfo) => void;
	/** Runs on each change, before it is saved. */
	onEdit?: () => void;
	/** The buttons. */
	children: ReactNode;
};

/** A nickname and a character. */
export function ProfileForm({
	info,
	onSave,
	onEdit,
	children,
}: ProfileFormProps) {
	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const data = new FormData(event.currentTarget);
		onSave({
			name: String(data.get("name")),
			avatar: data.get("avatar") as Avatar,
		});
	}

	return (
		<form onSubmit={submit} onChange={onEdit} className="grid gap-6">
			<NameField
				label={`Nickname, up to ${MAX_NAME_LENGTH} letters`}
				hint="Use a made-up name if you like. It stays on this computer."
				defaultValue={info?.name}
			/>
			<fieldset>
				<legend className="mb-2 font-semibold text-lg">Pick a character</legend>
				<div className="-ml-2 flex flex-wrap gap-2">
					{AVATARS.map((avatar) => (
						<Choice
							key={avatar}
							type="radio"
							name="avatar"
							value={avatar}
							defaultChecked={avatar === (info?.avatar ?? AVATARS[0])}
							className="capitalize"
						>
							<AvatarPicture avatar={avatar} />
							<span className="peer-checked:font-semibold">{avatar}</span>
						</Choice>
					))}
				</div>
			</fieldset>
			<div className="flex flex-wrap items-center gap-4">{children}</div>
		</form>
	);
}
