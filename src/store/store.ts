import { create } from "zustand";
import { db, deleteRate, loadRates, loadSettings, saveRate, saveSettings } from "@/db/db";
import type { Account, Budget, Category, Rate, Settings, Transaction } from "@/domain/schema";

export interface SoldeState {
	ready: boolean;
	settings: Settings | null;
	budgets: Budget[];
	activeBudgetId: string | null;
	categories: Category[];
	accounts: Account[];
	transactions: Transaction[];
	rates: Rate[];
}

export interface NewBudgetInput {
	name: string;
	startDate: string;
	endDate: string;
	currency: string;
	savingsGoalCents?: number | null;
}

export interface NewCategoryInput {
	budgetId: string;
	type: Category["type"];
	name: string;
	parentId?: string | null;
	budgetedMonthlyCents?: number | null;
	budgetedAmountCents?: number | null;
	note?: string | null;
	color?: string;
}

export interface NewAccountInput {
	name: string;
	type: Account["type"];
	currency: string;
	initialBalanceCents?: number;
	note?: string | null;
	isFavorite?: boolean;
}

export interface NewTransactionInput {
	budgetId: string;
	accountId: string;
	kind: Transaction["kind"];
	amountCents: number;
	currency: string;
	date: string;
	description: string;
	categoryId?: string | null;
	counterparty?: string | null;
	note?: string | null;
}

export interface TransferInput {
	budgetId: string;
	fromAccountId: string;
	toAccountId: string;
	amountCents: number;
	currency: string;
	date: string;
	description: string;
	note?: string | null;
}

export interface SoldeActions {
	initialize(): Promise<void>;
	setTheme(theme: Settings["theme"]): Promise<void>;
	setBaseCurrency(currency: string): Promise<void>;
	createBudget(input: NewBudgetInput): Promise<Budget>;
	updateBudget(id: string, patch: Partial<Omit<Budget, "createdAt">>): Promise<void>;
	setActiveBudget(id: string | null): Promise<void>;
	archiveBudget(id: string): Promise<void>;
	createCategory(input: NewCategoryInput): Promise<Category>;
	updateCategory(id: string, patch: Partial<Omit<Category, "createdAt">>): Promise<void>;
	archiveCategory(id: string): Promise<void>;
	createAccount(input: NewAccountInput): Promise<Account>;
	updateAccount(id: string, patch: Partial<Omit<Account, "createdAt">>): Promise<void>;
	archiveAccount(id: string): Promise<void>;
	createTransaction(input: NewTransactionInput): Promise<Transaction>;
	updateTransaction(id: string, patch: Partial<Omit<Transaction, "createdAt">>): Promise<void>;
	deleteTransaction(id: string): Promise<void>;
	createTransfer(input: TransferInput): Promise<Transaction[]>;
	setRate(rate: Rate): Promise<void>;
	removeRate(currency: string): Promise<void>;
}

const nowIso = (): string => new Date().toISOString();

const byStartDateDesc = (a: Budget, b: Budget): number => b.startDate.localeCompare(a.startDate);

export const useSoldeStore = create<SoldeState & SoldeActions>((set, get) => ({
	accounts: [],
	activeBudgetId: null,

	async archiveAccount(id) {
		await get().updateAccount(id, { archived: true });
	},

	async archiveBudget(id) {
		await get().updateBudget(id, { archived: true });
		if (get().activeBudgetId === id) {
			const next = get()
				.budgets.filter((b) => !b.archived && b.id !== id)
				.sort(byStartDateDesc)[0];
			set({ activeBudgetId: next?.id ?? null });
		}
	},

	async archiveCategory(id) {
		await get().updateCategory(id, { archived: true });
	},
	budgets: [],
	categories: [],

	async createAccount(input) {
		const timestamp = nowIso();
		const account: Account = {
			archived: false,
			createdAt: timestamp,
			currency: input.currency,
			id: crypto.randomUUID(),
			initialBalanceCents: input.initialBalanceCents ?? 0,
			isFavorite: input.isFavorite ?? false,
			name: input.name.trim(),
			note: input.note ?? null,
			type: input.type,
			updatedAt: timestamp,
		};
		await db.accounts.put(account);
		set({ accounts: [...get().accounts, account] });
		return account;
	},

	async createBudget(input) {
		const timestamp = nowIso();
		const budget: Budget = {
			archived: false,
			createdAt: timestamp,
			currency: input.currency,
			endDate: input.endDate,
			id: crypto.randomUUID(),
			name: input.name.trim(),
			savingsGoalCents: input.savingsGoalCents ?? null,
			startDate: input.startDate,
			updatedAt: timestamp,
		};
		await db.budgets.put(budget);
		const state = get();
		set({ activeBudgetId: state.activeBudgetId ?? budget.id, budgets: [...state.budgets, budget] });
		return budget;
	},

	async createCategory(input) {
		const timestamp = nowIso();
		const parentId = input.parentId ?? null;
		const siblings = get().categories.filter(
			(c) => c.budgetId === input.budgetId && c.parentId === parentId
		);
		const category: Category = {
			archived: false,
			budgetedAmountCents: input.budgetedAmountCents ?? null,
			budgetedMonthlyCents: input.budgetedMonthlyCents ?? null,
			budgetId: input.budgetId,
			color: input.color ?? "#4f8ef7",
			createdAt: timestamp,
			id: crypto.randomUUID(),
			name: input.name.trim(),
			note: input.note ?? null,
			parentId,
			sortOrder: siblings.length,
			type: input.type,
			updatedAt: timestamp,
		};
		await db.categories.put(category);
		set({ categories: [...get().categories, category] });
		return category;
	},

	async createTransaction(input) {
		const timestamp = nowIso();
		const transaction: Transaction = {
			accountId: input.accountId,
			amountCents: input.amountCents,
			budgetId: input.budgetId,
			categoryId: input.categoryId ?? null,
			counterparty: input.counterparty ?? null,
			createdAt: timestamp,
			currency: input.currency,
			date: input.date,
			description: input.description.trim(),
			id: crypto.randomUUID(),
			kind: input.kind,
			note: input.note ?? null,
			transferPairId: null,
			updatedAt: timestamp,
		};
		await db.transactions.put(transaction);
		set({ transactions: [...get().transactions, transaction] });
		return transaction;
	},

	async createTransfer(input) {
		const timestamp = nowIso();
		const pairId = crypto.randomUUID();
		const outgoing: Transaction = {
			accountId: input.fromAccountId,
			amountCents: input.amountCents,
			budgetId: input.budgetId,
			categoryId: null,
			counterparty: null,
			createdAt: timestamp,
			currency: input.currency,
			date: input.date,
			description: input.description.trim(),
			id: crypto.randomUUID(),
			kind: "expense",
			note: input.note ?? null,
			transferPairId: pairId,
			updatedAt: timestamp,
		};
		const incoming: Transaction = {
			...outgoing,
			accountId: input.toAccountId,
			id: crypto.randomUUID(),
			kind: "income",
		};
		await db.transactions.bulkPut([outgoing, incoming]);
		set({ transactions: [...get().transactions, outgoing, incoming] });
		return [outgoing, incoming];
	},

	async deleteTransaction(id) {
		await db.transactions.delete(id);
		set({ transactions: get().transactions.filter((x) => x.id !== id) });
	},

	async initialize() {
		const [settings, budgets, categories, accounts, transactions, rates] = await Promise.all([
			loadSettings(),
			db.budgets.toArray(),
			db.categories.toArray(),
			db.accounts.toArray(),
			db.transactions.toArray(),
			loadRates(),
		]);
		const activeBudgetId = budgets.filter((b) => !b.archived).sort(byStartDateDesc)[0]?.id ?? null;
		set({ accounts, activeBudgetId, budgets, categories, rates, ready: true, settings, transactions });
	},
	rates: [],
	ready: false,

	async removeRate(currency) {
		await deleteRate(currency);
		set({ rates: get().rates.filter((r) => r.currency !== currency) });
	},

	async setActiveBudget(id) {
		set({ activeBudgetId: id });
	},

	async setBaseCurrency(currency) {
		const settings = get().settings;
		if (!settings) {
			return;
		}
		const next = { ...settings, baseCurrency: currency };
		await saveSettings(next);
		set({ settings: next });
	},

	async setRate(rate) {
		await saveRate(rate);
		const others = get().rates.filter((r) => r.currency !== rate.currency);
		set({ rates: [...others, rate] });
	},

	async setTheme(theme) {
		const settings = get().settings;
		if (!settings) {
			return;
		}
		const next = { ...settings, theme };
		await saveSettings(next);
		set({ settings: next });
	},
	settings: null,
	transactions: [],

	async updateAccount(id, patch) {
		const existing = get().accounts.find((a) => a.id === id);
		if (!existing) {
			return;
		}
		const updated: Account = { ...existing, ...patch, updatedAt: nowIso() };
		await db.accounts.put(updated);
		set({ accounts: get().accounts.map((a) => (a.id === id ? updated : a)) });
	},

	async updateBudget(id, patch) {
		const existing = get().budgets.find((b) => b.id === id);
		if (!existing) {
			return;
		}
		const updated: Budget = { ...existing, ...patch, updatedAt: nowIso() };
		await db.budgets.put(updated);
		set({ budgets: get().budgets.map((b) => (b.id === id ? updated : b)) });
	},

	async updateCategory(id, patch) {
		const existing = get().categories.find((c) => c.id === id);
		if (!existing) {
			return;
		}
		const updated: Category = { ...existing, ...patch, updatedAt: nowIso() };
		await db.categories.put(updated);
		set({ categories: get().categories.map((c) => (c.id === id ? updated : c)) });
	},

	async updateTransaction(id, patch) {
		const existing = get().transactions.find((x) => x.id === id);
		if (!existing) {
			return;
		}
		const updated: Transaction = { ...existing, ...patch, updatedAt: nowIso() };
		await db.transactions.put(updated);
		set({ transactions: get().transactions.map((x) => (x.id === id ? updated : x)) });
	},
}));
