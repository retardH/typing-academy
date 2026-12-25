import type { ReactNode } from "react";
import type { Avatar } from "#/domain/progress/progress";
import { cn } from "#/lib/utils";

type Character = {
	body: string;
	/** The darker lower edge, as on keys and buttons. */
	edge: string;
	/** The outline of the head and ears, drawn once for the edge as well. */
	shape: ReactNode;
	face: ReactNode;
};

const roundHead = <rect x="10" y="18" width="44" height="36" rx="15" />;

const eyes = (
	<>
		<g className="fill-ink">
			<circle cx="23" cy="34" r="4" />
			<circle cx="41" cy="34" r="4" />
		</g>
		<g className="fill-cap">
			<circle cx="24.5" cy="32.5" r="1.4" />
			<circle cx="42.5" cy="32.5" r="1.4" />
		</g>
	</>
);

const cheeks = (
	<g className="fill-red-light">
		<ellipse cx="17" cy="42" rx="3.5" ry="2.5" />
		<ellipse cx="47" cy="42" rx="3.5" ry="2.5" />
	</g>
);

function Line({ d }: { d: string }) {
	return (
		<path
			d={d}
			className="fill-none stroke-ink"
			strokeWidth="2.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	);
}

const CHARACTERS: Record<Avatar, Character> = {
	cat: {
		body: "fill-yellow",
		edge: "fill-yellow-deep",
		shape: (
			<>
				<path d="M10 36V13q0-5 4-2l16 10zM54 36V13q0-5-4-2L34 21z" />
				{roundHead}
			</>
		),
		face: (
			<>
				<path
					d="M14.5 23v-6l6 4zM49.5 23v-6l-6 4z"
					className="fill-red-light"
				/>
				{eyes}
				{cheeks}
				<path d="M29.5 39h5L32 42z" className="fill-ink" />
				<Line d="M27 44q2.5 3 5 0q2.5 3 5 0" />
			</>
		),
	},
	robot: {
		body: "fill-blue",
		edge: "fill-blue-deep",
		shape: (
			<>
				<rect x="30" y="10" width="4" height="12" />
				<circle cx="32" cy="9" r="4.5" />
				<rect x="5" y="29" width="54" height="14" rx="4" />
				<rect x="10" y="18" width="44" height="36" rx="11" />
			</>
		),
		face: (
			<>
				<rect
					x="16"
					y="24"
					width="32"
					height="23"
					rx="7"
					className="fill-screen"
				/>
				<g className="fill-glow">
					<circle cx="25" cy="33" r="3.5" />
					<circle cx="39" cy="33" r="3.5" />
				</g>
				<path
					d="M27 40q5 4 10 0"
					className="fill-none stroke-glow"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
			</>
		),
	},
	frog: {
		body: "fill-green",
		edge: "fill-green-deep",
		shape: (
			<>
				<circle cx="20" cy="20" r="10" />
				<circle cx="44" cy="20" r="10" />
				<rect x="8" y="22" width="48" height="32" rx="16" />
			</>
		),
		face: (
			<>
				<g className="fill-cap">
					<circle cx="20" cy="20" r="6.5" />
					<circle cx="44" cy="20" r="6.5" />
				</g>
				<g className="fill-ink">
					<circle cx="21" cy="21" r="3.5" />
					<circle cx="43" cy="21" r="3.5" />
				</g>
				{cheeks}
				<Line d="M22 39q10 9 20 0" />
			</>
		),
	},
	ghost: {
		body: "fill-glow",
		edge: "fill-glow-dim",
		shape: (
			<path d="M11 31a21 21 0 0 1 42 0v20q0 5-4 2.500l-3-2q-2-1.5-4 0l-3 2q-2 1.5-4 0l-1-.7q-2-1.5-4 0l-1 .7q-2 1.5-4 0l-3-2q-2-1.5-4 0l-3 2q-4 2.5-4-2.500z" />
		),
		face: (
			<>
				<g className="fill-ink">
					<ellipse cx="24" cy="29" rx="4" ry="5.5" />
					<ellipse cx="40" cy="29" rx="4" ry="5.5" />
					<ellipse cx="32" cy="40" rx="3" ry="3.5" />
				</g>
				<g className="fill-cap">
					<circle cx="25.5" cy="27" r="1.5" />
					<circle cx="41.5" cy="27" r="1.5" />
				</g>
				<g className="fill-red-light">
					<ellipse cx="18" cy="37" rx="3.5" ry="2.5" />
					<ellipse cx="46" cy="37" rx="3.5" ry="2.5" />
				</g>
			</>
		),
	},
	owl: {
		body: "fill-violet",
		edge: "fill-violet-deep",
		shape: (
			<>
				<path d="M10 34V14q0-4 4-2l14 8zM54 34V14q0-4-4-2l-14 8z" />
				<rect x="10" y="17" width="44" height="37" rx="17" />
			</>
		),
		face: (
			<>
				<g className="fill-cap">
					<circle cx="22.5" cy="32" r="9" />
					<circle cx="41.5" cy="32" r="9" />
				</g>
				<g className="fill-ink">
					<circle cx="24" cy="32" r="4.5" />
					<circle cx="40" cy="32" r="4.5" />
				</g>
				<g className="fill-cap">
					<circle cx="25.5" cy="30.5" r="1.5" />
					<circle cx="41.5" cy="30.5" r="1.5" />
				</g>
				<path
					d="M29 39.500h6q1.5 0 .8 1.300l-2.8 5q-1 1.7-2 0l-2.8-5q-.7-1.3.8-1.300z"
					className="fill-orange"
				/>
			</>
		),
	},
	alien: {
		body: "fill-green",
		edge: "fill-green-deep",
		shape: (
			<>
				<path d="M24 19l-7-10 3-2 8 10zM40 19l7-10-3-2-8 10z" />
				<circle cx="17.5" cy="8" r="4" />
				<circle cx="46.5" cy="8" r="4" />
				<path d="M32 14c14 0 23 7 23 18 0 12-13 22-23 22S9 44 9 32c0-11 9-18 23-18z" />
			</>
		),
		face: (
			<>
				<g className="fill-ink">
					<ellipse
						cx="21.5"
						cy="32"
						rx="5.5"
						ry="8"
						transform="rotate(-28 21.5 32)"
					/>
					<ellipse
						cx="42.5"
						cy="32"
						rx="5.5"
						ry="8"
						transform="rotate(28 42.5 32)"
					/>
				</g>
				<g className="fill-cap">
					<circle cx="21" cy="28.5" r="1.8" />
					<circle cx="42" cy="28.5" r="1.8" />
				</g>
				<Line d="M28 45q4 3 8 0" />
			</>
		),
	},
	bear: {
		body: "fill-orange",
		edge: "fill-orange-deep",
		shape: (
			<>
				<circle cx="16" cy="19" r="8.5" />
				<circle cx="48" cy="19" r="8.5" />
				{roundHead}
			</>
		),
		face: (
			<>
				<g className="fill-orange-deep">
					<circle cx="15" cy="18" r="4" />
					<circle cx="49" cy="18" r="4" />
				</g>
				{eyes}
				<ellipse cx="32" cy="44" rx="9.5" ry="7" className="fill-cap" />
				<ellipse cx="32" cy="41" rx="3.5" ry="2.5" className="fill-ink" />
				<Line d="M29 46q3 2.5 6 0" />
			</>
		),
	},
	rabbit: {
		body: "fill-cap",
		edge: "fill-cap-deep",
		shape: (
			<>
				<rect x="16" y="3" width="12" height="30" rx="6" />
				<rect x="36" y="3" width="12" height="30" rx="6" />
				<rect x="10" y="22" width="44" height="32" rx="15" />
			</>
		),
		face: (
			<>
				<g className="fill-red-light">
					<rect x="19.5" y="8" width="5" height="13" rx="2.5" />
					<rect x="39.5" y="8" width="5" height="13" rx="2.5" />
				</g>
				{eyes}
				{cheeks}
				<path d="M29.5 39h5L32 42z" className="fill-ink" />
				<Line d="M27 44q2.5 3 5 0q2.5 3 5 0" />
			</>
		),
	},
};

/** A character as a smooth plastic toy. Its size follows the text size. */
export function AvatarPicture({
	avatar,
	className,
}: {
	avatar: Avatar;
	className?: string;
}) {
	const { body, edge, shape, face } = CHARACTERS[avatar];
	return (
		<svg
			aria-hidden="true"
			viewBox="-4 -2 72 66"
			className={cn(
				"h-[4.25em] w-[4.25em] shrink-0 rounded-[1em] bg-teal",
				className,
			)}
		>
			<g className={edge} transform="translate(0 4)">
				{shape}
			</g>
			<g className={body}>{shape}</g>
			{face}
		</svg>
	);
}
