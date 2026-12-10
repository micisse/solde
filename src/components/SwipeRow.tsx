import { Trash2 } from "lucide-react";
import { useRef, useState } from "react";

interface SwipeRowProps {
	children: React.ReactNode;
	onSwipe: () => void;
	threshold?: number;
}

// Ligne glissable vers la gauche : fond rouge visible pendant le geste,
// l'action se déclenche au relâchement passé le seuil. Le clic est
// neutralisé quand le geste dépasse la tolérance pour ne pas ouvrir
// la page détails par accident.

export function SwipeRow({ children, onSwipe, threshold = 80 }: SwipeRowProps) {
	const [dx, setDx] = useState(0);
	const [dragging, setDragging] = useState(false);
	const startX = useRef(0);
	const active = useRef(false);
	const moved = useRef(false);

	const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
		active.current = true;
		moved.current = false;
		startX.current = event.clientX;
		setDragging(true);
		// Pas de capture immédiate : elle redirigerait le clic vers le
		// conteneur et avalerait les boutons imbriqués. La capture ne
		// démarre qu'une fois le geste de glisser engagé.
	};

	const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
		if (!active.current) {
			return;
		}
		const delta = event.clientX - startX.current;
		if (delta < -6) {
			if (!moved.current) {
				moved.current = true;
				try {
					event.currentTarget.setPointerCapture(event.pointerId);
				} catch {
					// Capture impossible sur un pointeur déjà levé : le geste
					// continue sans capture, comportement acceptable.
				}
			}
			setDx(Math.max(delta, -150));
		}
	};

	const onPointerUp = () => {
		active.current = false;
		setDragging(false);
		const triggered = dx <= -threshold;
		setDx(0);
		if (triggered) {
			onSwipe();
		}
	};

	const onClickCapture = (event: React.MouseEvent) => {
		if (moved.current) {
			event.preventDefault();
			event.stopPropagation();
			moved.current = false;
		}
	};

	return (
		<li className="swipe-row">
			<div aria-hidden="true" className="swipe-bg">
				<Trash2 size={18} />
			</div>
			<div
				className="swipe-content"
				onClickCapture={onClickCapture}
				onPointerCancel={onPointerUp}
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerUp}
				style={{
					transform: `translateX(${dx}px)`,
					transition: dragging ? "none" : "transform 0.2s ease",
				}}
			>
				{children}
			</div>
		</li>
	);
}
