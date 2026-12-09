import { create } from "zustand";
import { db, loadSettings, saveSettings } from "@/db/db";
import { type Account, type Budget, type Category, type Settings, type Transaction } from "@/domain/schema";

export interface SoldeState {
  ready: boolean;
  settings: Settings | null;
  budgets: Budget[];
  activeBudgetId: string | null;
  categories: Category[];
  accounts: Account[];
  transactions: Transaction[];
}

export interface NewBudgetInput {
  name: string;
  startDate: string;
  endDate: string;
  currency: string;
}

export interface NewCategoryInput {
  budgetId: string;
  type: Category["type"];
  name: string;
  parentId?: string | null;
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
}

const nowIso = (): string => new Date().toISOString();

const byStartDateDesc = (a: Budget, b: Budget): number => b.startDate.localeCompare(a.startDate);

export const useSoldeStore = create<SoldeState & SoldeActions>((set, get) => ({
  ready: false,
  settings: null,
  budgets: [],
  activeBudgetId: null,
  categories: [],
  accounts: [],
  transactions: [],

  async initialize() {
    const [settings, budgets, categories, accounts, transactions] = await Promise.all([
      loadSettings(),
      db.budgets.toArray(),
      db.categories.toArray(),
      db.accounts.toArray(),
      db.transactions.toArray(),
    ]);
    const activeBudgetId = budgets.filter((b) => !b.archived).sort(byStartDateDesc)[0]?.id ?? null;
    set({ ready: true, settings, budgets, categories, accounts, transactions, activeBudgetId });
  },

  async setTheme(theme: Settings["theme"]) {
    const settings = get().settings;
    if (!settings) {
      return;
    }
    const next = { ...settings, theme };
    await saveSettings(next);
    set({ settings: next });
  },

  async setBaseCurrency(currency: string) {
    const settings = get().settings;
    if (!settings) {
      return;
    }
    const next = { ...settings, baseCurrency: currency };
    await saveSettings(next);
    set({ settings: next });
  },

  async createBudget(input: NewBudgetInput): Promise<Budget> {
    const timestamp = nowIso();
    const budget: Budget = {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      startDate: input.startDate,
      endDate: input.endDate,
      currency: input.currency,
      archived: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    await db.budgets.put(budget);
    const state = get();
    set({ budgets: [...state.budgets, budget], activeBudgetId: state.activeBudgetId ?? budget.id });
    return budget;
  },

  async updateBudget(id: string, patch: Partial<Omit<Budget, "createdAt">>) {
    const existing = get().budgets.find((b) => b.id === id);
    if (!existing) {
      return;
    }
    const updated: Budget = { ...existing, ...patch, updatedAt: nowIso() };
    await db.budgets.put(updated);
    set({ budgets: get().budgets.map((b) => (b.id === id ? updated : b)) });
  },

  async setActiveBudget(id: string | null) {
    set({ activeBudgetId: id });
  },

  async archiveBudget(id: string) {
    await get().updateBudget(id, { archived: true });
    if (get().activeBudgetId === id) {
      const next = get().budgets.filter((b) => !b.archived && b.id !== id).sort(byStartDateDesc)[0];
      set({ activeBudgetId: next?.id ?? null });
    }
  },

  async createCategory(input: NewCategoryInput): Promise<Category> {
    const timestamp = nowIso();
    const parentId = input.parentId ?? null;
    const siblings = get().categories.filter((c) => c.budgetId === input.budgetId && c.parentId === parentId);
    const category: Category = {
      id: crypto.randomUUID(),
      budgetId: input.budgetId,
      parentId,
      type: input.type,
      name: input.name.trim(),
      budgetedAmountCents: input.budgetedAmountCents ?? null,
      note: input.note ?? null,
      color: input.color ?? "#4f8ef7",
      archived: false,
      sortOrder: siblings.length,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    await db.categories.put(category);
    set({ categories: [...get().categories, category] });
    return category;
  },

  async updateCategory(id: string, patch: Partial<Omit<Category, "createdAt">>) {
    const existing = get().categories.find((c) => c.id === id);
    if (!existing) {
      return;
    }
    const updated: Category = { ...existing, ...patch, updatedAt: nowIso() };
    await db.categories.put(updated);
    set({ categories: get().categories.map((c) => (c.id === id ? updated : c)) });
  },

  async archiveCategory(id: string) {
    await get().updateCategory(id, { archived: true });
  },

  async createAccount(input: NewAccountInput): Promise<Account> {
    const timestamp = nowIso();
    const account: Account = {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      type: input.type,
      currency: input.currency,
      initialBalanceCents: input.initialBalanceCents ?? 0,
      isFavorite: false,
      archived: false,
      note: input.note ?? null,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    await db.accounts.put(account);
    set({ accounts: [...get().accounts, account] });
    return account;
  },

  async updateAccount(id: string, patch: Partial<Omit<Account, "createdAt">>) {
    const existing = get().accounts.find((a) => a.id === id);
    if (!existing) {
      return;
    }
    const updated: Account = { ...existing, ...patch, updatedAt: nowIso() };
    await db.accounts.put(updated);
    set({ accounts: get().accounts.map((a) => (a.id === id ? updated : a)) });
  },

  async archiveAccount(id: string) {
    await get().updateAccount(id, { archived: true });
  },

  async createTransaction(input: NewTransactionInput): Promise<Transaction> {
    const timestamp = nowIso();
    const transaction: Transaction = {
      id: crypto.randomUUID(),
      budgetId: input.budgetId,
      accountId: input.accountId,
      categoryId: input.categoryId ?? null,
      kind: input.kind,
      amountCents: input.amountCents,
      currency: input.currency,
      date: input.date,
      description: input.description.trim(),
      counterparty: input.counterparty ?? null,
      note: input.note ?? null,
      transferPairId: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    await db.transactions.put(transaction);
    set({ transactions: [...get().transactions, transaction] });
    return transaction;
  },

  async updateTransaction(id: string, patch: Partial<Omit<Transaction, "createdAt">>) {
    const existing = get().transactions.find((x) => x.id === id);
    if (!existing) {
      return;
    }
    const updated: Transaction = { ...existing, ...patch, updatedAt: nowIso() };
    await db.transactions.put(updated);
    set({ transactions: get().transactions.map((x) => (x.id === id ? updated : x)) });
  },

  async deleteTransaction(id: string) {
    await db.transactions.delete(id);
    set({ transactions: get().transactions.filter((x) => x.id !== id) });
  },
}));