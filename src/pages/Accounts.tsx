import { useState } from "react";
import { Link } from "react-router-dom";
import { accountBalanceCents } from "@/domain/budget";
import { formatCents, parseAmountToCents } from "@/domain/money";
import type { Account } from "@/domain/schema";
import { t } from "@/i18n";
import { dispatch } from "@/store/commands";
import { useSoldeStore } from "@/store/store";

interface FormState {
	id: string | null;
	name: string;
	type: Account["type"];
	currency: string;
	initialInput: string;
	note: string;
}

const emptyForm = (currency: string): FormState => ({
	currency,
	id: null,
	initialInput: "0",
	name: "",
	note: "",
	type: "checking",
});

export function Accounts() {
	const accounts = useSoldeStore((s) => s.accounts);
	const transactions = useSoldeStore((s) => s.transactions);
	const settings = useSoldeStore((s) => s.settings);
	const rates = useSoldeStore((s) => s.rates);
	const [form, setForm] = useState<FormState | null>(null);

	const baseCurrency = settings?.baseCurrency ?? "EUR";
	const active = accounts.filter((a) => !a.archived);
	const archived = accounts.filter((a) => a.archived);

	const submit = async () => {
		if (!form || form.name.trim() === "") {
			return;
		}
		const initialCents = parseAmountToCents(form.initialInput) ?? 0;
		if (form.id) {
			await dispatch("account/update", {
				id: form.id,
				initialBalanceCents: initialCents,
				name: form.name,
				note: form.note.trim() === "" ? null : form.note,
			});
		} else {
			await dispatch("account/create", {
				currency: form.currency,
				initialBalanceCents: initialCents,
				name: form.name,
				note: form.note.trim() === "" ? null : form.note,
				type: form.type,
			});
		}
		setForm(null);
	};

	const startEdit = (account: Account) => {
		setForm({
			currency: account.currency,
			id: account.id,
			initialInput: String(account.initialBalanceCents / 100),
			name: account.name,
			note: account.note ?? "",
			type: account.type,
		});
	};

	const renderAccount = (account: Account) => (
		<li className="card list-item" key={account.id}>
			<div>
				<strong>
					{account.isFavorite ? "★ " : ""}
					{account.name}
				</strong>
				<p className="muted">
					{t(`accounts.types.${account.type}`)} · {account.currency}
				</p>
			</div>
			<div className="account-side">
				<strong>
					{formatCents(
						accountBalanceCents(account.initialBalanceCents, transactions, account.id),
						account.currency
					)}
				</strong>
				<span className="list-item-actions">
					<Link to={`/accounts/${account.id}`}>{t("accounts.detail")}</Link>
					<button
						onClick={() =>
							void dispatch("account/update", {
								id: account.id,
								isFavorite: !account.isFavorite,
							})
						}
						type="button"
					>
						{t("accounts.favorite")}
					</button>
					<button onClick={() => startEdit(account)} type="button">
						{t("common.edit")}
					</button>
					<button
						onClick={() => void dispatch("account/archive", { id: account.id })}
						type="button"
					>
						{t("common.archive")}
					</button>
				</span>
			</div>
		</li>
	);

	return (
		<div className="page">
			<h1>{t("accounts.title")}</h1>
			{!form && (
				<div className="form-actions">
					<button
						className="btn-primary"
						onClick={() => setForm(emptyForm(baseCurrency))}
						type="button"
					>
						{t("accounts.newAccount")}
					</button>
				</div>
			)}
			{form && (
				<form
					className="card form"
					onSubmit={(event) => {
						event.preventDefault();
						void submit();
					}}
				>
					<h2>{form.id ? t("common.edit") : t("accounts.newAccount")}</h2>
					<div className="form-row">
						<label>
							{t("accounts.name")}
							<input
								onChange={(e) => setForm({ ...form, name: e.target.value })}
								required
								value={form.name}
							/>
						</label>
						<label>
							{t("accounts.type")}
							<select
								onChange={(e) =>
									setForm({ ...form, type: e.target.value as Account["type"] })
								}
								value={form.type}
							>
								{(["savings", "checking", "cash", "other"] as const).map((type) => (
									<option key={type} value={type}>
										{t(`accounts.types.${type}`)}
									</option>
								))}
							</select>
						</label>
					</div>
					<div className="form-row">
						<label>
							{t("accounts.currency")}
							<input
								disabled={form.id !== null}
								maxLength={3}
								onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })}
								value={form.currency}
							/>
						</label>
						<label>
							{t("accounts.initialBalance")}
							<input
								inputMode="decimal"
								onChange={(e) => setForm({ ...form, initialInput: e.target.value })}
								value={form.initialInput}
							/>
						</label>
					</div>
					<label>
						{t("accounts.note")} ({t("common.optional")})
						<input
							onChange={(e) => setForm({ ...form, note: e.target.value })}
							value={form.note}
						/>
					</label>
					<div className="form-actions">
						<button className="btn-primary" type="submit">
							{t("common.save")}
						</button>
						<button onClick={() => setForm(null)} type="button">
							{t("common.cancel")}
						</button>
					</div>
				</form>
			)}
			<ul className="list">{active.map(renderAccount)}</ul>
			{active.length === 0 && <p className="muted">{t("accounts.noAccounts")}</p>}
			{archived.length > 0 && (
				<section className="card">
					<h2>{t("common.archived")}</h2>
					<ul className="list">{archived.map(renderAccount)}</ul>
				</section>
			)}
			<section className="card">
				<h2>{t("accounts.rates")}</h2>
				<p className="muted hint">{t("accounts.ratesIntro")}</p>
				<RatesEditor />
				<ul className="list">
					{rates.map((rate) => (
						<li className="list-item" key={rate.currency}>
							<span>
								1 {rate.currency} = {rate.rate} {baseCurrency}
							</span>
							<button
								onClick={() => void dispatch("rates/remove", { currency: rate.currency })}
								type="button"
							>
								{t("common.delete")}
							</button>
						</li>
					))}
				</ul>
				{rates.length === 0 && <p className="muted">{t("accounts.noRates")}</p>}
			</section>
		</div>
	);
}

function RatesEditor() {
	const settings = useSoldeStore((s) => s.settings);
	const baseCurrency = settings?.baseCurrency ?? "EUR";
	const [currency, setCurrency] = useState("");
	const [rateInput, setRateInput] = useState("");

	const submit = async () => {
		const rate = Number(rateInput.replace(",", "."));
		if (!/^[A-Z]{3}$/.test(currency) || !Number.isFinite(rate) || rate <= 0) {
			return;
		}
		await dispatch("rates/set", { currency, rate });
		setCurrency("");
		setRateInput("");
	};

	return (
		<form
			className="form-row rates-editor"
			onSubmit={(event) => {
				event.preventDefault();
				void submit();
			}}
		>
			<label>
				{t("accounts.currency")}
				<input
					maxLength={3}
					onChange={(e) => setCurrency(e.target.value.toUpperCase())}
					value={currency}
				/>
			</label>
			<label>
				{t("accounts.rateValue")} (1 {currency || "XXX"} = ? {baseCurrency})
				<input inputMode="decimal" onChange={(e) => setRateInput(e.target.value)} value={rateInput} />
			</label>
			<button className="btn-primary" type="submit">
				{t("common.add")}
			</button>
		</form>
	);
}
