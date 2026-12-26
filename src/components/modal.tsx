import { type ReactNode, useEffect, useId, useRef } from "react";
import { cn } from "#/lib/utils";

type ModalProps = {
	title: string;
	/** Runs on Escape and on any button inside a form with method="dialog". */
	onClose: () => void;
	/** For a form, which would be too tall for a small window. */
	wide?: boolean;
	children: ReactNode;
};

/** Open for as long as it is rendered. The first button gets the focus. */
export function Modal({ title, onClose, wide, children }: ModalProps) {
	const ref = useRef<HTMLDialogElement>(null);
	const titleId = useId();
	useEffect(() => ref.current?.showModal(), []);
	return (
		<dialog
			ref={ref}
			aria-labelledby={titleId}
			onClose={onClose}
			className={cn(
				"plastic m-auto max-w-md overflow-visible rounded-3xl bg-case p-8 text-ink shadow-[0_8px_0_var(--case-deep)] backdrop:bg-ink/60",
				wide && "max-w-4xl",
			)}
		>
			<h2 id={titleId} className="mb-5 font-display text-3xl">
				{title}
			</h2>
			{children}
		</dialog>
	);
}
