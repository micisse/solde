import { useState } from "react";
import { parseAmountToCents } from "@/domain/money";
import { t } from "@/i18n";
import { dispatch } from "@/store/commands";
import { useSoldeStore } from "@/store/store";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
const today = (): string => new Date().toISOString().slice(0, 10);

interface FormState {
	kind: "expense" | "income" | "transfer";
	amountInput: string;
	date: string;
	description: string;
	categoryId: string;
	accountId: string;
	toAccountId: string;
	counterparty: string;
	note: string;
}

const emptyForm = (accountId: string): FormState => ({
	accountId,
	amountInput: "",
	categoryId: "",
	counterparty: "",
	date: today(),
	description: "",
	kind: "expense",
	note: "",
	toAccountId: "",
});

export function Transactions() {
	const budgets = useSoldeStore((s) => s.budgets);
	const activeBudgetId = useSoldeStore((s) => s.activeBudgetId);
	const accounts = useSoldeStore((s) => s.accounts);
	const categories = useSoldeStore((s) => s.categories);
	const transactions = useSoldeStore((s) => s.transactions);
	const [form, setForm] = useState<FormState | null>(null);
	const [error, setError] = useState<string | null>(null);

	const active = budgets.find((b) => b.id === activeBudgetId);
	const usableAccounts = accounts.filter((a) => !a.archived);
	const usableCategories = categories.filter((c) => c.budgetId === active?.id && !c.archived);

	if (!active) {
		return null;
	}

	const scoped = transactions
		.filter((x) => x.budgetId === active.id)
		.sort((a, b) => b.date.localeCompare(a.date));

	const categoryName = (categoryId: string | null): string => {
		const category = categories.find((c) => c.id === categoryId);
		return category?.name ?? "";
	};

	const accountName = (accountId: string): string => accounts.find((a) => a.id === accountId)?.name ?? "";

	const submit = async () => {
		if (!form) {
			return;
		}
		const amountCents = parseAmountToCents(form.amountInput);
		if (amountCents === null || amountCents <= 0) {
			setError(t("transactions.amountInvalid"));
			return;
		}
		const account = usableAccounts.find((a) => a.id === form.accountId);
		if (!account) {
			setError(t("transactions.emptyAccounts"));
			return;
		}
		const date = new Date(`${form.date}T12:00:00`).toISOString();
		if (form.kind === "transfer") {
			if (form.toAccountId === "" || form.toAccountId === form.accountId) {
				setError(t("transactions.fromToSame"));
				return;
			}
			await dispatch("transaction/createTransfer", {
				amountCents,
				budgetId: active.id,
				currency: account.currency,
				date,
				description: form.description,
				fromAccountId: form.accountId,
				note: form.note.trim() === "" ? null : form.note,
				toAccountId: form.toAccountId,
			});
		} else {
			await dispatch("transaction/create", {
				accountId: form.accountId,
				amountCents,
				budgetId: active.id,
				categoryId: form.categoryId === "" ? null : form.categoryId,
				counterparty: form.counterparty.trim() === "" ? null : form.counterparty,
				currency: account.currency,
				date,
				description: form.description,
				kind: form.kind,
				note: form.note.trim() === "" ? null : form.note,
			});
		}
		setError(null);
		setForm(null);
	};

	return (
		<div className="page">
			<h1>{t("transactions.title")}</h1>
			{!form && (
				<div className="form-actions">
					<button
						className="btn-primary"
						onClick={() => setForm(emptyForm(usableAccounts[0]?.id ?? ""))}
						type="button"
					>
						{t("transactions.newTransaction")}
					</button>
				</div>
			)}
			{usableAccounts.length === 0 && <p className="muted">{t("transactions.emptyAccounts")}</p>}
			{form && (
				<form
					className="card form"
					onSubmit={(event) => {
						event.preventDefault();
						void submit();
					}}
				>
					<h2>{t("transactions.newTransaction")}</h2>
					<div className="form-row">
						<label>
							{t("transactions.kind")}
							<select
								onChange={(e) =>
									setForm({ ...form, kind: e.target.value as FormState["kind"] })
								}
								value={form.kind}
							>
								<option value="expense">{t("transactions.kinds.expense")}</option>
								<option value="income">{t("transactions.kinds.income")}</option>
								<option value="transfer">{t("transactions.kinds.transfer")}</option>
							</select>
						</label>
						<label>
							{t("transactions.amount")}
							<input
								inputMode="decimal"
								onChange={(e) => setForm({ ...form, amountInput: e.target.value })}
								placeholder="0,00"
								required
								value={form.amountInput}
							/>
						</label>
						<label>
							{t("transactions.date")}
							<input
								onChange={(e) => setForm({ ...form, date: e.target.value })}
								required
								type="date"
								value={form.date}
							/>
						</label>
					</div>
					<label>
						{t("transactions.description")}
						<input
							onChange={(e) => setForm({ ...form, description: e.target.value })}
							required
							value={form.description}
						/>
					</label>
					{form.kind !== "transfer" && (
						<div className="form-row">
							<label>
								{t("transactions.category")} ({t("common.optional")})
								<select
									onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
									value={form.categoryId}
								>
									<option value="">{t("common.none")}</option>
									{usableCategories
										.filter((c) => c.type === form.kind)
										.map((c) => (
											<option key={c.id} value={c.id}>
												{c.parentId ? `${categoryName(c.parentId)} › ` : ""}
												{c.name}
											</option>
										))}
								</select>
							</label>
							<label>
								{t("transactions.counterparty")} ({t("common.optional")})
								<input
									onChange={(e) => setForm({ ...form, counterparty: e.target.value })}
									value={form.counterparty}
								/>
							</label>
						</div>
					)}
					<div className="form-row">
						<label>
							{form.kind === "transfer"
								? t("transactions.fromAccount")
								: t("transactions.account")}
							<select
								onChange={(e) => setForm({ ...form, accountId: e.target.value })}
								required
								value={form.accountId}
							>
								{usableAccounts.map((a) => (
									<option key={a.id} value={a.id}>
										{a.name}
									</option>
								))}
							</select>
						</label>
						{form.kind === "transfer" && (
							<label>
								{t("transactions.toAccount")}
								<select
									onChange={(e) => setForm({ ...form, toAccountId: e.target.value })}
									required
									value={form.toAccountId}
								>
									<option value="">{t("common.none")}</option>
									{usableAccounts
										.filter((a) => a.id !== form.accountId)
										.map((a) => (
											<option key={a.id} value={a.id}>
												{a.name}
											</option>
										))}
								</select>
							</label>
						)}
					</div>
					<label>
						{t("transactions.note")} ({t("common.optional")})
						<input
							onChange={(e) => setForm({ ...form, note: e.target.value })}
							value={form.note}
						/>
					</label>
					{error && <p className="error">{error}</p>}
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
			<ul className="list">
				{scoped.map((transaction) => (
					<li className="list-item" key={transaction.id}>
						<div>
							<strong>{transaction.description}</strong>
							<p className="muted">
								{dateFormatter.format(new Date(transaction.date))} ·{" "}
								{accountName(transaction.accountId)}
								{transaction.categoryId ? ` · ${categoryName(transaction.categoryId)}` : ""}
							</p>
						</div>
						<span className="list-item-actions">
							<span
								className={transaction.kind === "income" ? "amount income" : "amount expense"}
							>
								{transaction.kind === "income" ? "+" : "-"}
								{new Intl.NumberFormat("fr-FR", {
									currency: transaction.currency,
									style: "currency",
								}).format(transaction.amountCents / 100)}
							</span>
							<button
								onClick={() => void dispatch("transaction/delete", { id: transaction.id })}
								type="button"
							>
								{t("common.delete")}
							</button>
						</span>
					</li>
				))}
			</ul>
			{scoped.length === 0 && <p className="muted">{t("transactions.noTransactions")}</p>}
		</div>
	);
}
