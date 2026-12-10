import Dexie, { type Table } from "dexie";
import {
	type Account,
	type Budget,
	type Category,
	type Rate,
	type Settings,
	settingsSchema,
	type Transaction,
} from "@/domain/schema";

class SoldeDatabase extends Dexie {
	budgets!: Table<Budget, string>;
	categories!: Table<Category, string>;
	accounts!: Table<Account, string>;
	transactions!: Table<Transaction, string>;
	settings!: Table<Settings & { id: string }, string>;
	rates!: Table<Rate & { id: string }, string>;

	constructor() {
		super("solde-db");
		this.version(1).stores({
			accounts: "id, type, archived, isFavorite",
			budgets: "id, archived, startDate",
			categories: "id, budgetId, parentId, type, archived, sortOrder",
			settings: "id",
			transactions: "id, budgetId, accountId, categoryId, kind, date",
		});
		// Version 2 : table des taux de change saisis manuellement.
		this.version(2).stores({
			accounts: "id, type, archived, isFavorite",
			budgets: "id, archived, startDate",
			categories: "id, budgetId, parentId, type, archived, sortOrder",
			rates: "id, currency",
			settings: "id",
			transactions: "id, budgetId, accountId, categoryId, kind, date",
		});
		// Version 3 : corbeille et récurrence sur les transactions.
		// Les lignes existantes reçoivent les valeurs par défaut pour rester
		// conformes aux schémas Zod sans transformation lourde.
		this.version(3)
			.stores({
				transactions: "id, budgetId, accountId, categoryId, kind, date, archived, seriesId",
			})
			.upgrade(async (tx) => {
				const rows = await tx.table("transactions").toArray();
				await Promise.all(
					rows.map((row) =>
						tx.table("transactions").update(row.id, {
							archived: row.archived ?? false,
							recurrence: row.recurrence ?? "none",
							seriesId: row.seriesId ?? null,
						})
					)
				);
			});
	}
}

export const db = new SoldeDatabase();

export const SETTINGS_ID = "app-settings";

export async function loadSettings(): Promise<Settings> {
	const stored = await db.settings.get(SETTINGS_ID);
	if (stored) {
		return settingsSchema.parse(stored);
	}
	const defaults: Settings = { baseCurrency: "EUR", confirmActions: true, locale: "fr", theme: "dark" };
	await db.settings.put({ ...defaults, id: SETTINGS_ID });
	return defaults;
}

export async function saveSettings(settings: Settings): Promise<void> {
	await db.settings.put({ ...settingsSchema.parse(settings), id: SETTINGS_ID });
}

export async function loadRates(): Promise<Rate[]> {
	const rows = await db.rates.toArray();
	return rows.map((row) => ({ currency: row.currency, rate: row.rate }));
}

export async function saveRate(rate: Rate): Promise<void> {
	const existing = await db.rates.where("currency").equals(rate.currency).first();
	await db.rates.put({ ...rate, id: existing?.id ?? crypto.randomUUID() });
}

export async function deleteRate(currency: string): Promise<void> {
	const existing = await db.rates.where("currency").equals(currency).first();
	if (existing) {
		await db.rates.delete(existing.id);
	}
}
