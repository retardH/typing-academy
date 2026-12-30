import { type ReactNode, useEffect, useId, useRef } from "react";
import { cn } from "#/lib/utils";

type ModalProps = {
	title: string;
	/** Runs on Escape and on any button inside a form with method="dialog". */
	onClose: () => void;
	/** For a form, which would be too tall for a small window. */
	wide?: boolean;
	/**
	 * For something to look at rather than answer. It is wide, scrolls in a small
	 * window, and gives its title the focus, so Space does not press a button.
	 */
	reference?: boolean;
	children: ReactNode;
};

/** Open for as long as it is rendered. The first button usually gets the focus. */
export function Modal({
	title,
	onClose,
	wide,
	reference,
	children,
}: ModalProps) {
	const ref = useRef<HTMLDialogElement>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const titleId = useId();
	useEffect(() => {
		ref.current?.showModal();
		// Only a title with a tabIndex can take the focus.
		titleRef.current?.focus();
	}, []);
	return (
		<dialog
			ref={ref}
			aria-labelledby={titleId}
			onClose={onClose}
			className={cn(
				"plastic m-auto max-w-md overflow-visible rounded-3xl bg-case p-8 text-ink shadow-[0_8px_0_var(--case-deep)] backdrop:bg-ink/60",
				(wide || reference) && "max-w-4xl",
				reference &&
					"overflow-y-auto overscroll-contain backdrop:overflow-hidden backdrop:overscroll-contain",
			)}
		>
			<h2
				ref={titleRef}
				id={titleId}
				tabIndex={reference ? -1 : undefined}
				className="mb-5 font-display text-3xl"
			>
				{title}
			</h2>
			{children}
		</dialog>
	);
}
