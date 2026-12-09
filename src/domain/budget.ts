import type { Category, Transaction } from "@/domain/schema";

// Calculs du budget en fonctions pures, testables et sans dépendance à l'UI.
// Tous les montants sont en centimes entiers.

const AVERAGE_MONTH_DAYS = 30.4375; // 365,25 / 12

export function periodDays(startDate: string, endDate: string): number {
	const start = new Date(`${startDate}T00:00:00`).getTime();
	const end = new Date(`${endDate}T00:00:00`).getTime();
	const days = Math.floor((end - start) / 86400000) + 1;
	return Math.max(1, days);
}

// Option B : le montant mensuel est proratisé vers la période du budget,
// les mois partiels comptant au prorata des jours.
export function monthlyToPeriodCents(monthlyCents: number, startDate: string, endDate: string): number {
	return Math.round((monthlyCents * periodDays(startDate, endDate)) / AVERAGE_MONTH_DAYS);
}

export function periodToMonthlyCents(totalCents: number, startDate: string, endDate: string): number {
	return Math.round((totalCents * AVERAGE_MONTH_DAYS) / periodDays(startDate, endDate));
}

export type Rates = Record<string, number>;

export function toBaseCents(cents: number, currency: string, baseCurrency: string, rates: Rates): number {
	if (currency === baseCurrency) {
		return cents;
	}
	const rate = rates[currency];
	if (rate === undefined) {
		return cents; // Taux non saisi : montant affiché tel quel, à régler dans les taux.
	}
	return Math.round(cents * rate);
}

export interface BudgetTotals {
	incomeCents: number;
	expenseCents: number;
	savingsCents: number;
}

export function computeTotals(transactions: Transaction[], baseCurrency: string, rates: Rates): BudgetTotals {
	let income = 0;
	let expenses = 0;
	for (const transaction of transactions) {
		// Les jambes d'un virement entre comptes ne sont pas des revenus ni des
		// dépenses du budget : elles sont ignorées ici. Les comptes les comptent
		// chacun de leur côté via accountBalanceCents.
		if (transaction.transferPairId !== null) {
			continue;
		}
		const cents = toBaseCents(transaction.amountCents, transaction.currency, baseCurrency, rates);
		if (transaction.kind === "income") {
			income += cents;
		} else {
			expenses += cents;
		}
	}
	return { expenseCents: expenses, incomeCents: income, savingsCents: income - expenses };
}

export function accountBalanceCents(
	accountInitialCents: number,
	transactions: Transaction[],
	accountId: string
): number {
	let balance = accountInitialCents;
	for (const transaction of transactions) {
		if (transaction.accountId !== accountId) {
			continue;
		}
		if (transaction.kind === "income") {
			balance += transaction.amountCents;
		} else if (transaction.kind === "expense") {
			balance -= transaction.amountCents;
		}
	}
	return balance;
}

export interface CategoryProgress {
	category: Category;
	budgetedCents: number;
	spentCents: number;
	ratio: number | null; // null si non budgétisé
	status: "ok" | "warning" | "over";
}

function descendantIds(categoryId: string, categories: Category[]): Set<string> {
	const ids = new Set<string>([categoryId]);
	let grew = true;
	while (grew) {
		grew = false;
		for (const category of categories) {
			if (category.parentId !== null && ids.has(category.parentId) && !ids.has(category.id)) {
				ids.add(category.id);
				grew = true;
			}
		}
	}
	return ids;
}

// Une catégorie de premier niveau porte la progression : son budget et ses
// dépenses incluent ceux de ses sous-catégories.
export function computeCategoryProgress(
	categories: Category[],
	transactions: Transaction[],
	baseCurrency: string,
	rates: Rates
): CategoryProgress[] {
	const top = categories.filter((category) => category.parentId === null && !category.archived);
	const progress: CategoryProgress[] = [];
	for (const category of top) {
		const ids = descendantIds(category.id, categories);
		const budgeted = categories
			.filter((c) => ids.has(c.id))
			.reduce((sum, c) => sum + (c.budgetedAmountCents ?? 0), 0);
		const spent = transactions
			.filter((t) => t.categoryId !== null && ids.has(t.categoryId) && t.kind === "expense")
			.reduce((sum, t) => sum + toBaseCents(t.amountCents, t.currency, baseCurrency, rates), 0);
		const ratio = budgeted > 0 ? spent / budgeted : null;
		const status = ratio === null ? "ok" : ratio >= 1 ? "over" : ratio >= 0.75 ? "warning" : "ok";
		progress.push({ budgetedCents: budgeted, category, ratio, spentCents: spent, status });
	}
	return progress;
}
