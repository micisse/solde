import { useRef, useState } from "react";
import { EXPORT_FORMAT_VERSION, exportSchema } from "@/domain/schema";
import { t } from "@/i18n";
import { dispatch } from "@/store/commands";
import { useSoldeStore } from "@/store/store";

const CURRENCY_PATTERN = /^[A-Z]{3}$/;

export function Settings() {
	const settings = useSoldeStore((s) => s.settings);
	const [currencyInput, setCurrencyInput] = useState(settings?.baseCurrency ?? "EUR");
	const [currencyError, setCurrencyError] = useState<string | null>(null);
	const [importMessage, setImportMessage] = useState<string | null>(null);
	const [exported, setExported] = useState(false);
	const fileInput = useRef<HTMLInputElement>(null);

	const saveCurrency = () => {
		const code = currencyInput.trim().toUpperCase();
		if (!CURRENCY_PATTERN.test(code)) {
			setCurrencyError("Code invalide, trois lettres majuscules attendues.");
			return;
		}
		setCurrencyError(null);
		void dispatch("settings/setBaseCurrency", { currency: code });
	};

	const doExport = () => {
		const state = useSoldeStore.getState();
		const envelope = {
			accounts: state.accounts,
			budgets: state.budgets,
			categories: state.categories,
			exportedAt: new Date().toISOString(),
			formatVersion: EXPORT_FORMAT_VERSION,
			rates: state.rates,
			settings: state.settings,
			transactions: state.transactions,
		};
		const blob = new Blob([JSON.stringify(envelope, null, 2)], {
			type: "application/json",
		});
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = `solde-export-${new Date().toISOString().slice(0, 10)}.json`;
		link.click();
		URL.revokeObjectURL(url);
		setExported(true);
	};

	const onImportFile = async (file: File) => {
		setImportMessage(null);
		try {
			const text = await file.text();
			const parsed = exportSchema.parse(JSON.parse(text));
			if (!window.confirm(t("settings.importConfirm"))) {
				return;
			}
			await dispatch("data/import", parsed);
			setImportMessage(t("settings.importDone"));
		} catch {
			setImportMessage(t("settings.importError"));
		}
	};

	return (
		<div className="page">
			<header className="page-header">
				<h1>{t("settings.title")}</h1>
			</header>
			<section className="card">
				<h2>{t("settings.confirmActionsTitle")}</h2>
				<label className="toggle-row">
					<input
						checked={settings?.confirmActions ?? true}
						onChange={(e) =>
							void dispatch("settings/setConfirmActions", { confirm: e.target.checked })
						}
						type="checkbox"
					/>
					<span>{t("settings.confirmActionsLabel")}</span>
				</label>
				<p className="muted hint">{t("settings.confirmActionsHint")}</p>
			</section>
			<section className="card">
				<h2>{t("settings.baseCurrency")}</h2>
				<div className="form-row">
					<label>
						{t("settings.baseCurrencyLabel")}
						<input onChange={(e) => setCurrencyInput(e.target.value)} value={currencyInput} />
					</label>
				</div>
				{currencyError && <p className="error">{currencyError}</p>}
				<div className="form-actions">
					<button className="btn-primary" onClick={saveCurrency} type="button">
						{t("common.save")}
					</button>
				</div>
			</section>
			<section className="card">
				<h2>{t("settings.exportTitle")}</h2>
				<p className="muted hint">{t("settings.exportHint")}</p>
				<div className="form-actions">
					<button className="btn-primary" onClick={doExport} type="button">
						{t("settings.exportButton")}
					</button>
					{exported && <span className="muted">{t("settings.exportDone")}</span>}
				</div>
			</section>
			<section className="card">
				<h2>{t("settings.importTitle")}</h2>
				<p className="muted hint">{t("settings.importHint")}</p>
				<div className="form-actions">
					<button onClick={() => fileInput.current?.click()} type="button">
						{t("settings.importButton")}
					</button>
					<input
						accept="application/json,.json"
						onChange={(e) => {
							const file = e.target.files?.[0];
							if (file) {
								void onImportFile(file);
							}
							e.target.value = "";
						}}
						ref={fileInput}
						style={{ display: "none" }}
						type="file"
					/>
				</div>
				{importMessage && <p className="muted">{importMessage}</p>}
			</section>
		</div>
	);
}
