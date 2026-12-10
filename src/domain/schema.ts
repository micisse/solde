import { z } from "zod";

// Schémas Zod du modèle de données. Toute donnée persistée ou reçue d'une
// commande extérieure est validée par ces schémas.

export const currencyCodeSchema = z.string().regex(/^[A-Z]{3}$/, "Code devise ISO 4217 attendu (ex. EUR)");

export const dateOnlySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date au format YYYY-MM-DD attendue");

const timestamps = {
	createdAt: z.string(),
	updatedAt: z.string(),
};

export const settingsSchema = z.object({
	baseCurrency: currencyCodeSchema,
	// Demande une popup de confirmation avant les actions destructrices
	// comme l'archivage par glisser. Désactivé, l'action est directe.
	confirmActions: z.boolean().default(true),
	locale: z.enum(["fr", "en"]),
	theme: z.enum(["dark", "light"]),
});

export const budgetSchema = z.object({
	archived: z.boolean(),
	currency: currencyCodeSchema,
	endDate: dateOnlySchema,
	id: z.string(),
	name: z.string().min(1),
	savingsGoalCents: z.number().int().nullable(),
	startDate: dateOnlySchema,
	...timestamps,
});

export const categorySchema = z.object({
	archived: z.boolean(),
	budgetedAmountCents: z.number().int().nullable(),
	budgetedMonthlyCents: z.number().int().nullable(),
	budgetId: z.string(),
	color: z.string(),
	id: z.string(),
	name: z.string().min(1),
	note: z.string().nullable(),
	parentId: z.string().nullable(),
	sortOrder: z.number().int(),
	type: z.enum(["expense", "income"]),
	...timestamps,
});

export const accountSchema = z.object({
	archived: z.boolean(),
	currency: currencyCodeSchema,
	id: z.string(),
	initialBalanceCents: z.number().int(),
	isFavorite: z.boolean(),
	name: z.string().min(1),
	note: z.string().nullable(),
	type: z.enum(["savings", "checking", "cash", "other"]),
	...timestamps,
});

export const transactionSchema = z.object({
	accountId: z.string(),
	amountCents: z.number().int().positive(),
	archived: z.boolean(),
	budgetId: z.string(),
	categoryId: z.string().nullable(),
	counterparty: z.string().nullable(),
	currency: currencyCodeSchema,
	date: z.string(),
	description: z.string(),
	id: z.string(),
	kind: z.enum(["expense", "income", "transfer"]),
	note: z.string().nullable(),
	recurrence: z.enum(["none", "weekly", "monthly"]).nullable(),
	seriesId: z.string().nullable(),
	transferPairId: z.string().nullable(),
	...timestamps,
});

export const rateSchema = z.object({
	currency: currencyCodeSchema,
	rate: z.number().positive(),
});

// Enveloppe d'export complet de l'état de l'app, versionnée pour les
// migrations futures à l'import.

export const exportSchema = z.object({
	accounts: z.array(accountSchema),
	budgets: z.array(budgetSchema),
	categories: z.array(categorySchema),
	exportedAt: z.string(),
	formatVersion: z.number().int().positive(),
	rates: z.array(rateSchema),
	settings: settingsSchema,
	transactions: z.array(transactionSchema),
});

export type ExportEnvelope = z.infer<typeof exportSchema>;

export type Settings = z.infer<typeof settingsSchema>;
export type Rate = z.infer<typeof rateSchema>;
export type Budget = z.infer<typeof budgetSchema>;
export type Category = z.infer<typeof categorySchema>;
export type Account = z.infer<typeof accountSchema>;
export type Transaction = z.infer<typeof transactionSchema>;
export const EXPORT_FORMAT_VERSION = 1;
