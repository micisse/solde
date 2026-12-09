import Dexie, { type Table } from "dexie";
import { type Account, type Budget, type Category, type Settings, type Transaction, settingsSchema } from "@/domain/schema";

class SoldeDatabase extends Dexie {
  budgets!: Table<Budget, string>;
  categories!: Table<Category, string>;
  accounts!: Table<Account, string>;
  transactions!: Table<Transaction, string>;
  settings!: Table<Settings & { id: string }, string>;

  constructor() {
    super("solde-db");
    this.version(1).stores({
      budgets: "id, archived, startDate",
      categories: "id, budgetId, parentId, type, archived, sortOrder",
      accounts: "id, type, archived, isFavorite",
      transactions: "id, budgetId, accountId, categoryId, kind, date",
      settings: "id",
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
  const defaults: Settings = { baseCurrency: "EUR", theme: "dark", locale: "fr" };
  await db.settings.put({ ...defaults, id: SETTINGS_ID });
  return defaults;
}

export async function saveSettings(settings: Settings): Promise<void> {
  await db.settings.put({ ...settingsSchema.parse(settings), id: SETTINGS_ID });
}