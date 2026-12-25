import { useNavigate } from "@tanstack/react-router";
import type { FormEvent } from "react";
import { Choice } from "#/components/choice";
import { Button } from "#/components/ui/button";
import {
  AVATARS,
  type Avatar,
  addProfile,
  MAX_NAME_LENGTH,
} from "#/domain/progress/progress";
import { updateProgress } from "#/features/progress/use-progress";
import { AvatarPicture } from "./avatar-picture";
import { NameField } from "./name-field";

export function NewPlayerForm() {
  const navigate = useNavigate();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    updateProgress((progress) =>
      addProfile(progress, {
        name: String(data.get("name")),
        avatar: data.get("avatar") as Avatar,
      }),
    );
    navigate({ to: "/" });
  }

  return (
    <form onSubmit={submit} className="grid gap-6">
      <NameField
        label={`Nickname, up to ${MAX_NAME_LENGTH} letters`}
        hint="Use a made-up name if you like. It stays on this computer."
      />
      <fieldset>
        <legend className="mb-2 font-bold text-lg">Pick a character</legend>
        <div className="-ml-2 flex flex-wrap gap-2">
          {AVATARS.map((avatar, index) => (
            <Choice
              key={avatar}
              type="radio"
              name="avatar"
              value={avatar}
              defaultChecked={index === 0}
              className="capitalize"
            >
              <AvatarPicture avatar={avatar} />
              <span className="peer-checked:font-bold">{avatar}</span>
            </Choice>
          ))}
        </div>
      </fieldset>
      <div>
        <Button type="submit">Add player</Button>
      </div>
    </form>
  );
}
