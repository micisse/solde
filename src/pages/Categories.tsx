import { Fragment, useState } from "react";
import { monthlyToPeriodCents, periodToMonthlyCents } from "@/domain/budget";
import { parseAmountToCents } from "@/domain/money";
import type { Category } from "@/domain/schema";
import { t } from "@/i18n";
import { dispatch } from "@/store/commands";
import { useSoldeStore } from "@/store/store";

interface FormState {
	id: string | null;
	type: Category["type"];
	parentId: string | null;
	name: string;
	monthlyInput: string;
	totalInput: string;
	note: string;
	color: string;
}

const emptyForm = (type: Category["type"]): FormState => ({
	color: "#4f8ef7",
	id: null,
	monthlyInput: "",
	name: "",
	note: "",
	parentId: null,
	totalInput: "",
	type,
});

const fromCents = (cents: number | null): string => (cents === null ? "" : String(cents / 100));

// Double champ : le mensuel est proratisé vers la période, le total se
// dé-proratisé vers le mensuel. Le dernier champ saisi remplit l'autre.
function CategoryForm({
	form,
	setForm,
	onSubmit,
	onCancel,
	periodStart,
	periodEnd,
	parents,
}: {
	form: FormState;
	setForm: (form: FormState) => void;
	onSubmit: () => void;
	onCancel: () => void;
	periodStart: string;
	periodEnd: string;
	parents: Category[];
}) {
	const onMonthlyChange = (value: string) => {
		const cents = parseAmountToCents(value);
		const total =
			cents === null ? form.totalInput : fromCents(monthlyToPeriodCents(cents, periodStart, periodEnd));
		setForm({ ...form, monthlyInput: value, totalInput: total });
	};

	const onTotalChange = (value: string) => {
		const cents = parseAmountToCents(value);
		const monthly =
			cents === null
				? form.monthlyInput
				: fromCents(periodToMonthlyCents(cents, periodStart, periodEnd));
		setForm({ ...form, monthlyInput: monthly, totalInput: value });
	};

	return (
		<form
			className="card form"
			onSubmit={(event) => {
				event.preventDefault();
				onSubmit();
			}}
		>
			<h2>{form.id ? t("common.edit") : t("categories.newCategory")}</h2>
			<div className="form-row">
				<label>
					{t("categories.name")}
					<input
						onChange={(e) => setForm({ ...form, name: e.target.value })}
						required
						value={form.name}
					/>
				</label>
				<label>
					{t("categories.type")}
					<select
						onChange={(e) =>
							setForm({ ...form, parentId: null, type: e.target.value as Category["type"] })
						}
						value={form.type}
					>
						<option value="expense">{t("transactions.kinds.expense")}</option>
						<option value="income">{t("transactions.kinds.income")}</option>
					</select>
				</label>
			</div>
			<label>
				{t("categories.parent")} ({t("common.optional")})
				<select
					onChange={(e) => setForm({ ...form, parentId: e.target.value || null })}
					value={form.parentId ?? ""}
				>
					<option value="">{t("common.none")}</option>
					{parents.map((parent) => (
						<option key={parent.id} value={parent.id}>
							{parent.name}
						</option>
					))}
				</select>
			</label>
			<div className="form-row">
				<label>
					{t("categories.budgetedMonthly")} ({t("common.optional")})
					<input
						inputMode="decimal"
						onChange={(e) => onMonthlyChange(e.target.value)}
						placeholder="0,00"
						value={form.monthlyInput}
					/>
				</label>
				<label>
					{t("categories.budgetedPeriod")} ({t("common.optional")})
					<input
						inputMode="decimal"
						onChange={(e) => onTotalChange(e.target.value)}
						placeholder="0,00"
						value={form.totalInput}
					/>
				</label>
			</div>
			<p className="muted hint">{t("categories.budgetedHint")}</p>
			<div className="form-row">
				<label>
					{t("categories.color")}
					<input
						onChange={(e) => setForm({ ...form, color: e.target.value })}
						type="color"
						value={form.color}
					/>
				</label>
				<label>
					{t("categories.note")} ({t("common.optional")})
					<input onChange={(e) => setForm({ ...form, note: e.target.value })} value={form.note} />
				</label>
			</div>
			<div className="form-actions">
				<button className="btn-primary" type="submit">
					{t("common.save")}
				</button>
				<button onClick={onCancel} type="button">
					{t("common.cancel")}
				</button>
			</div>
		</form>
	);
}

export function Categories() {
	const budgets = useSoldeStore((s) => s.budgets);
	const activeBudgetId = useSoldeStore((s) => s.activeBudgetId);
	const categories = useSoldeStore((s) => s.categories);
	const settings = useSoldeStore((s) => s.settings);

	const active = budgets.find((b) => b.id === activeBudgetId);
	const [form, setForm] = useState<FormState | null>(null);

	if (!active) {
		return null;
	}

	const currency = settings?.baseCurrency ?? active.currency;
	const scoped = categories.filter((c) => c.budgetId === active.id && !c.archived);
	const tops = scoped.filter((c) => c.parentId === null);

	const submit = async () => {
		if (!form || form.name.trim() === "") {
			return;
		}
		const monthlyCents = form.monthlyInput.trim() === "" ? null : parseAmountToCents(form.monthlyInput);
		const totalCents = form.totalInput.trim() === "" ? null : parseAmountToCents(form.totalInput);
		const payload = {
			budgetedAmountCents: totalCents,
			budgetedMonthlyCents: monthlyCents,
			color: form.color,
			name: form.name,
			note: form.note.trim() === "" ? null : form.note,
			parentId: form.parentId,
			type: form.type,
		};
		if (form.id) {
			await dispatch("category/update", { id: form.id, ...payload });
		} else {
			await dispatch("category/create", { budgetId: active.id, ...payload });
		}
		setForm(null);
	};

	const startEdit = (category: Category) => {
		setForm({
			color: category.color,
			id: category.id,
			monthlyInput: fromCents(category.budgetedMonthlyCents),
			name: category.name,
			note: category.note ?? "",
			parentId: category.parentId,
			totalInput: fromCents(category.budgetedAmountCents),
			type: category.type,
		});
	};

	const renderRow = (category: Category, depth: number) => (
		<li className="category-row" key={category.id} style={{ paddingLeft: 8 + depth * 24 }}>
			<span className="dot" style={{ background: category.color }} />
			<span className="category-name">{category.name}</span>
			{category.budgetedAmountCents !== null && (
				<span className="muted category-budget">
					{new Intl.NumberFormat("fr-FR", { currency, style: "currency" }).format(
						category.budgetedAmountCents / 100
					)}
				</span>
			)}
			<span className="list-item-actions">
				<button onClick={() => startEdit(category)} type="button">
					{t("common.edit")}
				</button>
				<button onClick={() => void dispatch("category/archive", { id: category.id })} type="button">
					{t("common.archive")}
				</button>
			</span>
		</li>
	);

	return (
		<div className="page">
			<h1>{t("categories.title")}</h1>
			{!form && (
				<div className="form-actions">
					<button onClick={() => setForm(emptyForm("expense"))} type="button">
						{t("categories.newCategory")} : {t("transactions.kinds.expense")}
					</button>
					<button onClick={() => setForm(emptyForm("income"))} type="button">
						{t("categories.newCategory")} : {t("transactions.kinds.income")}
					</button>
				</div>
			)}
			{form && (
				<CategoryForm
					form={form}
					onCancel={() => setForm(null)}
					onSubmit={() => void submit()}
					parents={tops.filter((c) => c.type === form.type)}
					periodEnd={active.endDate}
					periodStart={active.startDate}
					setForm={setForm}
				/>
			)}
			{(["expense", "income"] as const).map((type) => {
				const sectionTops = tops.filter((c) => c.type === type);
				if (sectionTops.length === 0) {
					return null;
				}
				return (
					<section className="card" key={type}>
						<h2>{type === "expense" ? t("categories.expenses") : t("categories.incomes")}</h2>
						<ul className="list">
							{sectionTops.map((top) => (
								<Fragment key={top.id}>
									{renderRow(top, 0)}
									{scoped
										.filter((c) => c.parentId === top.id)
										.map((child) => renderRow(child, 1))}
								</Fragment>
							))}
						</ul>
					</section>
				);
			})}
			{scoped.length === 0 && <p className="muted">{t("categories.noCategories")}</p>}
		</div>
	);
}
