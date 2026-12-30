import { BookOpen } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { FingerGuide } from "./finger-guide";

/** Floats in the corner. Exercises have their own button, which also pauses. */
export function FingerGuideButton() {
	const [open, setOpen] = useState(false);
	return (
		<>
			<Button
				variant="quiet"
				onClick={() => setOpen(true)}
				className="fixed right-3 bottom-3 z-10 w-20 flex-col gap-1 px-1 text-sm leading-tight"
			>
				<BookOpen aria-hidden="true" />
				Finger guide
			</Button>
			{open && <FingerGuide onClose={() => setOpen(false)} />}
		</>
	);
}
