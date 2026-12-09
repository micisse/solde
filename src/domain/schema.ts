import { z } from "zod";

// Schémas Zod du modèle de données. Toute donnée persistée ou reçue d'une
// commande extérieure est validée par ces schémas.

export const currencyCodeSchema = z
  .string()
  .regex(/^[A-Z]{3}$/, "Code devise ISO 4217 attendu (ex. EUR)");

export const dateOnlySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date au format YYYY-MM-DD attendue");

const timestamps = {
  createdAt: z.string(),
  updatedAt: z.string(),
};

export const settingsSchema = z.object({
  baseCurrency: currencyCodeSchema,
  theme: z.enum(["dark", "light"]),
  locale: z.enum(["fr", "en"]),
});

export const budgetSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  startDate: dateOnlySchema,
  endDate: dateOnlySchema,
  currency: currencyCodeSchema,
  archived: z.boolean(),
  ...timestamps,
});

export const categorySchema = z.object({
  id: z.string(),
  budgetId: z.string(),
  parentId: z.string().nullable(),
  type: z.enum(["expense", "income"]),
  name: z.string().min(1),
  budgetedAmountCents: z.number().int().nullable(),
  note: z.string().nullable(),
  color: z.string(),
  archived: z.boolean(),
  sortOrder: z.number().int(),
  ...timestamps,
});

export const accountSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  type: z.enum(["savings", "checking", "cash", "other"]),
  currency: currencyCodeSchema,
  initialBalanceCents: z.number().int(),
  isFavorite: z.boolean(),
  archived: z.boolean(),
  note: z.string().nullable(),
  ...timestamps,
});

export const transactionSchema = z.object({
  id: z.string(),
  budgetId: z.string(),
  accountId: z.string(),
  categoryId: z.string().nullable(),
  kind: z.enum(["expense", "income", "transfer"]),
  amountCents: z.number().int().positive(),
  currency: currencyCodeSchema,
  date: z.string(),
  description: z.string(),
  counterparty: z.string().nullable(),
  note: z.string().nullable(),
  transferPairId: z.string().nullable(),
  ...timestamps,
});

export type Settings = z.infer<typeof settingsSchema>;
export type Budget = z.infer<typeof budgetSchema>;
export type Category = z.infer<typeof categorySchema>;
export type Account = z.infer<typeof accountSchema>;
export type Transaction = z.infer<typeof transactionSchema>;