import { z } from "zod";
import { useSoldeStore } from "./store";

// Point d'entrée unique pour toutes les mutations de l'état.
// L'interface manuelle et les futures commandes IA passent par dispatch().
// Chaque payload est validé par un schéma Zod avant application, ce qui
// garantit qu'aucune modification ne contourne les règles du modèle.

const currency = z.string().regex(/^[A-Z]{3}$/, "Code devise ISO 4217 attendu");

const payloads = {
  "settings/setTheme": z.object({ theme: z.enum(["dark", "light"]) }),
  "settings/setBaseCurrency": z.object({ currency }),
  "budget/create": z.object({
    name: z.string().min(1),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    currency,
  }),
  "budget/setActive": z.object({ id: z.string().nullable() }),
  "budget/archive": z.object({ id: z.string() }),
  "category/create": z.object({
    budgetId: z.string(),
    type: z.enum(["expense", "income"]),
    name: z.string().min(1),
    parentId: z.string().nullable().optional(),
    budgetedAmountCents: z.number().int().nullable().optional(),
    note: z.string().nullable().optional(),
    color: z.string().optional(),
  }),
  "category/archive": z.object({ id: z.string() }),
  "account/create": z.object({
    name: z.string().min(1),
    type: z.enum(["savings", "checking", "cash", "other"]),
    currency,
    initialBalanceCents: z.number().int().default(0),
    note: z.string().nullable().optional(),
  }),
  "account/archive": z.object({ id: z.string() }),
  "transaction/create": z.object({
    budgetId: z.string(),
    accountId: z.string(),
    kind: z.enum(["expense", "income", "transfer"]),
    amountCents: z.number().int().positive(),
    currency,
    date: z.string().min(1),
    description: z.string(),
    categoryId: z.string().nullable().optional(),
    counterparty: z.string().nullable().optional(),
    note: z.string().nullable().optional(),
  }),
  "transaction/delete": z.object({ id: z.string() }),
} as const;

export type CommandName = keyof typeof payloads;

export async function dispatch(name: CommandName, payload: unknown): Promise<unknown> {
  const store = useSoldeStore.getState();
  switch (name) {
    case "settings/setTheme": {
      const parsed = payloads["settings/setTheme"].parse(payload);
      return store.setTheme(parsed.theme);
    }
    case "settings/setBaseCurrency": {
      const parsed = payloads["settings/setBaseCurrency"].parse(payload);
      return store.setBaseCurrency(parsed.currency);
    }
    case "budget/create": {
      const parsed = payloads["budget/create"].parse(payload);
      return store.createBudget(parsed);
    }
    case "budget/setActive": {
      const parsed = payloads["budget/setActive"].parse(payload);
      return store.setActiveBudget(parsed.id);
    }
    case "budget/archive": {
      const parsed = payloads["budget/archive"].parse(payload);
      return store.archiveBudget(parsed.id);
    }
    case "category/create": {
      const parsed = payloads["category/create"].parse(payload);
      return store.createCategory(parsed);
    }
    case "category/archive": {
      const parsed = payloads["category/archive"].parse(payload);
      return store.archiveCategory(parsed.id);
    }
    case "account/create": {
      const parsed = payloads["account/create"].parse(payload);
      return store.createAccount(parsed);
    }
    case "account/archive": {
      const parsed = payloads["account/archive"].parse(payload);
      return store.archiveAccount(parsed.id);
    }
    case "transaction/create": {
      const parsed = payloads["transaction/create"].parse(payload);
      return store.createTransaction(parsed);
    }
    case "transaction/delete": {
      const parsed = payloads["transaction/delete"].parse(payload);
      return store.deleteTransaction(parsed.id);
    }
  }
}