import { PixelArt } from "#/components/pixel-art";
import type { Avatar } from "#/domain/progress/progress";

/**
 * Left halves, 6 wide; the right half is a mirror image.
 * k = outline, a = body, w = white, p = pink, s = yellow.
 */
const HALVES: Record<Avatar, { body: string; rows: string }> = {
	cat: {
		body: "fill-yellow",
		rows: "k..... kk.... kakkkk kaaaaa kaaaaa kakaaa kakaaa kaaaaw kpaawk kaaaww .kaaaa ..kkkk",
	},
	robot: {
		body: "fill-blue",
		rows: ".....k .....k .kkkkk .kaaaa .kawwa kkawka kkawwa .kaaaa .kakkk .kakwk .kaaaa .kkkkk",
	},
	frog: {
		body: "fill-green",
		rows: "...... .kkk.. kwwwk. kwkwkk kwwwka kaaaaa kaaaaa kakaaa kaakkk kpaaaa .kaaaa ..kkkk",
	},
	ghost: {
		body: "fill-glow",
		rows: "...kkk ..kaaa .kaaaa .kakka kaakka kaaaaa kapaaa kaaaak kaaaaa kaaaaa kakaak .k.kk.",
	},
	owl: {
		body: "fill-violet",
		rows: "k..... kkkkkk kaaaaa kwwwwa kwkkwa kwkkwa kwwwws kaaass kaaaas kaaaaa .kaaaa ..kkkk",
	},
	alien: {
		body: "fill-green",
		rows: "k..... .k.... ..kkkk .kaaaa kaaaaa kakkka kakkka kaakka kaaaaa .kaakk ..kaaa ...kkk",
	},
	bear: {
		body: "fill-red",
		rows: ".kkk.. kaaakk kapaaa kaaaaa .kaaaa .kakaa .kakaa .kaaww .kaawk .kaaww ..kaaa ...kkk",
	},
	rabbit: {
		body: "fill-cap",
		rows: "..kkk. ..kpk. ..kpk. ..kpk. .kkakk .kaaaa kaaaaa kaakaa kaakaa kpaaap .kaaaa ..kkkk",
	},
};

export function AvatarPicture({
	avatar,
	pixel = 4,
}: {
	avatar: Avatar;
	pixel?: number;
}) {
	const { body, rows } = HALVES[avatar];
	return (
		// Characters live on a little screen, where pixels belong.
		<span className="inline-block rounded-[0.75em] bg-screen p-[0.6em]">
			<PixelArt
				pixel={pixel}
				rows={rows
					.split(" ")
					.map((half) => half + [...half].reverse().join(""))}
				colors={{
					k: "fill-black",
					a: body,
					w: "fill-cap",
					p: "fill-red",
					s: "fill-yellow",
				}}
			/>
		</span>
	);
}
