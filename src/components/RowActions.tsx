import { MoreHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface RowAction {
	danger?: boolean;
	icon: React.ReactNode;
	label: string;
	onRun: () => void;
}

// Actions d'une ligne de liste. Une seule action : bouton icône direct.
// Plusieurs actions : bouton ellipsis ouvrant un petit menu, comme prévu
// par la charte. Le composant est prêt pour des actions futures.

export function RowActions({ actions }: { actions: RowAction[] }) {
	const [open, setOpen] = useState(false);
	const ref = useRef<HTMLSpanElement>(null);

	useEffect(() => {
		if (!open) {
			return;
		}
		const close = (event: PointerEvent) => {
			if (ref.current && !ref.current.contains(event.target as Node)) {
				setOpen(false);
			}
		};
		document.addEventListener("pointerdown", close);
		return () => document.removeEventListener("pointerdown", close);
	}, [open]);

	if (actions.length === 0) {
		return null;
	}

	if (actions.length === 1) {
		const action = actions[0];
		if (!action) {
			return null;
		}
		return (
			<button
				aria-label={action.label}
				className={`icon-btn ${action.danger ? "danger" : ""}`}
				onClick={(event) => {
					event.stopPropagation();
					action.onRun();
				}}
				title={action.label}
				type="button"
			>
				{action.icon}
			</button>
		);
	}

	return (
		<span className="row-actions-menu" ref={ref}>
			<button
				aria-expanded={open}
				aria-label="Plus d'actions"
				className="icon-btn"
				onClick={(event) => {
					event.stopPropagation();
					setOpen(!open);
				}}
				title="Plus d'actions"
				type="button"
			>
				<MoreHorizontal size={16} />
			</button>
			{open && (
				<span className="actions-menu">
					{actions.map((action) => (
						<button
							className={action.danger ? "danger" : ""}
							key={action.label}
							onClick={(event) => {
								event.stopPropagation();
								setOpen(false);
								action.onRun();
							}}
							type="button"
						>
							{action.icon}
							<span>{action.label}</span>
						</button>
					))}
				</span>
			)}
		</span>
	);
}
