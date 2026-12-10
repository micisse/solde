import {
	Archive,
	ChevronDown,
	CirclePlus,
	RefreshCw,
	RotateCcw,
	SlidersHorizontal,
	Trash2,
	X,
} from "lucide-react";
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
	recurrence: "none" | "weekly" | "monthly";
}

interface Filters {
	search: string;
	categoryId: string;
	accountId: string;
	kind: string;
	amountMin: string;
	amountMax: string;
	from: string;
	to: string;
}

const emptyFilters = (): Filters => ({
	accountId: "",
	amountMax: "",
	amountMin: "",
	categoryId: "",
	from: "",
	kind: "",
	search: "",
	to: "",
});

const emptyForm = (accountId: string): FormState => ({
	accountId,
	amountInput: "",
	categoryId: "",
	counterparty: "",
	date: today(),
	description: "",
	kind: "expense",
	note: "",
	recurrence: "none",
	toAccountId: "",
});

export function Transactions() {
	const budgets = useSoldeStore((s) => s.budgets);
	const activeBudgetId = useSoldeStore((s) => s.activeBudgetId);
	const accounts = useSoldeStore((s) => s.accounts);
	const categories = useSoldeStore((s) => s.categories);
	const transactions = useSoldeStore((s) => s.transactions);
	const [form, setForm] = useState<FormState | null>(null);
	const [filters, setFilters] = useState<Filters>(emptyFilters());
	const [showTrash, setShowTrash] = useState(false);
	const [filtersOpen, setFiltersOpen] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const active = budgets.find((b) => b.id === activeBudgetId);
	const usableAccounts = accounts.filter((a) => !a.archived);
	const usableCategories = categories.filter((c) => c.budgetId === active?.id && !c.archived);

	if (!active) {
		return null;
	}

	const scoped = transactions.filter((x) => x.budgetId === active.id && !x.archived);
	const trash = transactions.filter((x) => x.budgetId === active.id && x.archived);

	const minCents = parseAmountToCents(filters.amountMin);
	const maxCents = parseAmountToCents(filters.amountMax);

	const filtered = scoped.filter((x) => {
		const day = x.date.slice(0, 10);
		if (filters.from !== "" && day < filters.from) {
			return false;
		}
		if (filters.to !== "" && day > filters.to) {
			return false;
		}
		if (filters.kind !== "" && x.kind !== filters.kind) {
			return false;
		}
		if (filters.categoryId !== "" && x.categoryId !== filters.categoryId) {
			return false;
		}
		if (filters.accountId !== "" && x.accountId !== filters.accountId) {
			return false;
		}
		if (minCents !== null && x.amountCents < minCents) {
			return false;
		}
		if (maxCents !== null && x.amountCents > maxCents) {
			return false;
		}
		if (filters.search.trim() !== "") {
			const needle = filters.search.trim().toLowerCase();
			const haystack = `${x.description} ${x.counterparty ?? ""} ${x.note ?? ""}`.toLowerCase();
			if (!haystack.includes(needle)) {
				return false;
			}
		}
		return true;
	});

	const activeFilterCount = Object.values(filters).filter((v) => v.trim() !== "").length;

	const categoryName = (categoryId: string | null): string =>
		categories.find((c) => c.id === categoryId)?.name ?? "";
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
				recurrence: form.recurrence,
			});
		}
		setError(null);
		setForm(null);
	};

	const generate = async () => {
		const count = await dispatch("recurring/generate", {});
		if (typeof count === "number" && count > 0) {
			setError(null);
		}
	};

	return (
		<div className="page">
			<h1>{t("transactions.title")}</h1>
			{!form && (
				<div className="toolbar">
					<button
						aria-label={t("transactions.newTransaction")}
						className="btn-primary"
						onClick={() => setForm(emptyForm(usableAccounts[0]?.id ?? ""))}
						title={t("transactions.newTransaction")}
						type="button"
					>
						<CirclePlus aria-hidden="true" size={18} />
						{t("common.add")}
					</button>
					<button
						aria-label={t("transactions.generateRecurring")}
						className="icon-btn"
						onClick={() => void generate()}
						title={t("transactions.generateRecurring")}
						type="button"
					>
						<RefreshCw size={18} />
					</button>
					<button
						aria-label={showTrash ? t("transactions.hideTrash") : t("transactions.showTrash")}
						className={`icon-btn ${showTrash ? "active" : ""}`}
						onClick={() => setShowTrash(!showTrash)}
						title={showTrash ? t("transactions.hideTrash") : t("transactions.showTrash")}
						type="button"
					>
						<Archive size={18} />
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
							<label>
								{t("transactions.recurrence")}
								<select
									onChange={(e) =>
										setForm({
											...form,
											recurrence: e.target.value as FormState["recurrence"],
										})
									}
									value={form.recurrence}
								>
									<option value="none">{t("transactions.recurrenceNone")}</option>
									<option value="weekly">{t("transactions.recurrenceWeekly")}</option>
									<option value="monthly">{t("transactions.recurrenceMonthly")}</option>
								</select>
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
						<button
							aria-label={t("common.cancel")}
							className="icon-btn"
							onClick={() => setForm(null)}
							title={t("common.cancel")}
							type="button"
						>
							<X size={16} />
						</button>
					</div>
				</form>
			)}
			<section className="card filters-card">
				<button
					aria-expanded={filtersOpen}
					className="filters-toggle"
					onClick={() => setFiltersOpen(!filtersOpen)}
					type="button"
				>
					<span className="filters-toggle-label">
						<SlidersHorizontal aria-hidden="true" size={16} />
						{t("transactions.filters")}
						{activeFilterCount > 0 && <span className="filter-badge">{activeFilterCount}</span>}
					</span>
					<ChevronDown
						aria-hidden="true"
						className={`chevron ${filtersOpen ? "open" : ""}`}
						size={16}
					/>
				</button>
				{filtersOpen && (
					<div className="filters">
						<label>
							{t("transactions.search")}
							<input
								onChange={(e) => setFilters({ ...filters, search: e.target.value })}
								value={filters.search}
							/>
						</label>
						<label>
							{t("transactions.kind")}
							<select
								onChange={(e) => setFilters({ ...filters, kind: e.target.value })}
								value={filters.kind}
							>
								<option value="">{t("common.all")}</option>
								<option value="expense">{t("transactions.kinds.expense")}</option>
								<option value="income">{t("transactions.kinds.income")}</option>
								<option value="transfer">{t("transactions.kinds.transfer")}</option>
							</select>
						</label>
						<label>
							{t("transactions.category")}
							<select
								onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}
								value={filters.categoryId}
							>
								<option value="">{t("common.all")}</option>
								{usableCategories.map((c) => (
									<option key={c.id} value={c.id}>
										{c.parentId ? `${categoryName(c.parentId)} › ` : ""}
										{c.name}
									</option>
								))}
							</select>
						</label>
						<label>
							{t("transactions.account")}
							<select
								onChange={(e) => setFilters({ ...filters, accountId: e.target.value })}
								value={filters.accountId}
							>
								<option value="">{t("common.all")}</option>
								{accounts.map((a) => (
									<option key={a.id} value={a.id}>
										{a.name}
									</option>
								))}
							</select>
						</label>
						<label>
							{t("transactions.amountMin")}
							<input
								inputMode="decimal"
								onChange={(e) => setFilters({ ...filters, amountMin: e.target.value })}
								value={filters.amountMin}
							/>
						</label>
						<label>
							{t("transactions.amountMax")}
							<input
								inputMode="decimal"
								onChange={(e) => setFilters({ ...filters, amountMax: e.target.value })}
								value={filters.amountMax}
							/>
						</label>
						<label>
							{t("transactions.fromDate")}
							<input
								onChange={(e) => setFilters({ ...filters, from: e.target.value })}
								type="date"
								value={filters.from}
							/>
						</label>
						<label>
							{t("transactions.toDate")}
							<input
								onChange={(e) => setFilters({ ...filters, to: e.target.value })}
								type="date"
								value={filters.to}
							/>
						</label>
						<button
							aria-label={t("transactions.clearFilters")}
							className="icon-btn"
							onClick={() => setFilters(emptyFilters())}
							title={t("transactions.clearFilters")}
							type="button"
						>
							<X size={16} />
						</button>
					</div>
				)}
			</section>
			<ul className="list">
				{filtered
					.sort((a, b) => b.date.localeCompare(a.date))
					.map((transaction) => (
						<li className="transaction-row" key={transaction.id}>
							<div className="transaction-main">
								<strong>{transaction.description}</strong>
								<p className="muted transaction-meta">
									{dateFormatter.format(new Date(transaction.date))} ·{" "}
									{accountName(transaction.accountId)}
									{transaction.categoryId
										? ` · ${categoryName(transaction.categoryId)}`
										: ""}
									{transaction.counterparty ? ` · ${transaction.counterparty}` : ""}
									{transaction.recurrence === "weekly" ||
									transaction.recurrence === "monthly"
										? ` · ${t("transactions.recurrenceBadge")}`
										: ""}
								</p>
							</div>
							<span
								className={transaction.kind === "income" ? "amount income" : "amount expense"}
							>
								{transaction.kind === "income" ? "+" : "-"}
								{new Intl.NumberFormat("fr-FR", {
									currency: transaction.currency,
									style: "currency",
								}).format(transaction.amountCents / 100)}
							</span>
							<span className="row-actions">
								<button
									aria-label={t("transactions.archive")}
									className="icon-btn"
									onClick={() =>
										void dispatch("transaction/archive", { id: transaction.id })
									}
									title={t("transactions.archive")}
									type="button"
								>
									<Archive size={16} />
								</button>
							</span>
						</li>
					))}
				{filtered.length === 0 && <li className="muted">{t("transactions.noResults")}</li>}
			</ul>
			{showTrash && (
				<section className="card">
					<h2 className="section-title">{t("transactions.trash")}</h2>
					{trash.length === 0 && <p className="muted">{t("transactions.trashEmpty")}</p>}
					<ul className="list">
						{trash.map((transaction) => (
							<li className="transaction-row" key={transaction.id}>
								<div className="transaction-main">
									<strong>{transaction.description}</strong>
									<p className="muted transaction-meta">
										{dateFormatter.format(new Date(transaction.date))} ·{" "}
										{accountName(transaction.accountId)}
									</p>
								</div>
								<span className="row-actions">
									<button
										aria-label={t("common.restore")}
										className="icon-btn"
										onClick={() =>
											void dispatch("transaction/restore", { id: transaction.id })
										}
										title={t("common.restore")}
										type="button"
									>
										<RotateCcw size={16} />
									</button>
									<button
										aria-label={t("common.deleteForever")}
										className="icon-btn danger"
										onClick={() =>
											void dispatch("transaction/purge", { id: transaction.id })
										}
										title={t("common.deleteForever")}
										type="button"
									>
										<Trash2 size={16} />
									</button>
								</span>
							</li>
						))}
					</ul>
				</section>
			)}
		</div>
	);
}
