import { X } from "lucide-react";
import { t } from "@/i18n";

interface ConfirmDialogProps {
	message: string;
	onCancel: () => void;
	onConfirm: () => void;
	title: string;
}

// Popup de confirmation pour les actions sensibles. Elle remplace
// window.confirm pour rester dans le design de l'app.

export function ConfirmDialog({ message, onCancel, onConfirm, title }: ConfirmDialogProps) {
	return (
		<div className="dialog-backdrop" onClick={onCancel} role="presentation">
			<div
				aria-labelledby="confirm-title"
				className="dialog"
				onClick={(e) => e.stopPropagation()}
				role="dialog"
			>
				<div className="dialog-head">
					<h2 id="confirm-title">{title}</h2>
					<button
						aria-label={t("common.close")}
						className="icon-btn"
						onClick={onCancel}
						title={t("common.close")}
						type="button"
					>
						<X size={16} />
					</button>
				</div>
				<p className="dialog-message">{message}</p>
				<div className="dialog-actions">
					<button onClick={onCancel} type="button">
						{t("common.cancel")}
					</button>
					<button className="btn-danger" onClick={onConfirm} type="button">
						{t("common.confirmTitle")}
					</button>
				</div>
			</div>
		</div>
	);
}
