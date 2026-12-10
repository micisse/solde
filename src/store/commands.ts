import { z } from "zod";
import { exportSchema } from "@/domain/schema";
import { useSoldeStore } from "./store";

// Point d'entrée unique pour toutes les mutations de l'état.
// L'interface manuelle et les futures commandes IA passent par dispatch().
// Chaque payload est validé par un schéma Zod avant application, ce qui
// garantit qu'aucune modification ne contourne les règles du modèle.

const currency = z.string().regex(/^[A-Z]{3}$/, "Code devise ISO 4217 attendu");
const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date au format YYYY-MM-DD attendue");

const payloads = {
	"account/archive": z.object({ id: z.string() }),
	"account/create": z.object({
		currency,
		initialBalanceCents: z.number().int().default(0),
		isFavorite: z.boolean().optional(),
		name: z.string().min(1),
		note: z.string().nullable().optional(),
		type: z.enum(["savings", "checking", "cash", "other"]),
	}),
	"account/update": z.object({
		id: z.string(),
		initialBalanceCents: z.number().int().optional(),
		isFavorite: z.boolean().optional(),
		name: z.string().min(1).optional(),
		note: z.string().nullable().optional(),
	}),
	"budget/archive": z.object({ id: z.string() }),
	"budget/create": z.object({
		currency,
		endDate: dateOnly,
		name: z.string().min(1),
		savingsGoalCents: z.number().int().nullable().optional(),
		startDate: dateOnly,
	}),
	"budget/setActive": z.object({ id: z.string().nullable() }),
	"budget/update": z.object({
		endDate: dateOnly.optional(),
		id: z.string(),
		name: z.string().min(1).optional(),
		savingsGoalCents: z.number().int().nullable().optional(),
		startDate: dateOnly.optional(),
	}),
	"category/archive": z.object({ id: z.string() }),
	"category/create": z.object({
		budgetedAmountCents: z.number().int().nullable().optional(),
		budgetedMonthlyCents: z.number().int().nullable().optional(),
		budgetId: z.string(),
		color: z.string().optional(),
		name: z.string().min(1),
		note: z.string().nullable().optional(),
		parentId: z.string().nullable().optional(),
		type: z.enum(["expense", "income"]),
	}),
	"category/update": z.object({
		budgetedAmountCents: z.number().int().nullable().optional(),
		budgetedMonthlyCents: z.number().int().nullable().optional(),
		color: z.string().optional(),
		id: z.string(),
		name: z.string().min(1).optional(),
		note: z.string().nullable().optional(),
		parentId: z.string().nullable().optional(),
	}),
	"data/import": z.unknown(),
	"rates/remove": z.object({ currency }),
	"rates/set": z.object({ currency, rate: z.number().positive() }),
	"recurring/generate": z.object({}).optional(),
	"settings/setBaseCurrency": z.object({ currency }),
	"settings/setConfirmActions": z.object({ confirm: z.boolean() }),
	"settings/setTheme": z.object({ theme: z.enum(["dark", "light"]) }),
	"transaction/archive": z.object({ id: z.string() }),
	"transaction/create": z.object({
		accountId: z.string(),
		amountCents: z.number().int().positive(),
		budgetId: z.string(),
		categoryId: z.string().nullable().optional(),
		counterparty: z.string().nullable().optional(),
		currency,
		date: z.string().min(1),
		description: z.string(),
		kind: z.enum(["expense", "income"]),
		note: z.string().nullable().optional(),
		recurrence: z.enum(["none", "weekly", "monthly"]).optional(),
	}),
	"transaction/createTransfer": z.object({
		amountCents: z.number().int().positive(),
		budgetId: z.string(),
		currency,
		date: z.string().min(1),
		description: z.string(),
		fromAccountId: z.string(),
		note: z.string().nullable().optional(),
		toAccountId: z.string(),
	}),
	"transaction/purge": z.object({ id: z.string() }),
	"transaction/restore": z.object({ id: z.string() }),
	"transaction/update": z.object({
		accountIds: z.object({ from: z.string().optional(), to: z.string().optional() }).optional(),
		amountCents: z.number().int().positive().optional(),
		categoryId: z.string().nullable().optional(),
		counterparty: z.string().nullable().optional(),
		date: z.string().min(1).optional(),
		description: z.string().optional(),
		id: z.string(),
		note: z.string().nullable().optional(),
	}),
} as const;

export type CommandName = keyof typeof payloads;

function omitUndefined<T extends object>(obj: T): Partial<T> {
	const result: Record<string, unknown> = {};
	for (const [key, value] of Object.entries(obj)) {
		if (value !== undefined) {
			result[key] = value;
		}
	}
	return result as Partial<T>;
}

export async function dispatch(name: CommandName, payload: unknown): Promise<unknown> {
	const store = useSoldeStore.getState();
	switch (name) {
		case "settings/setConfirmActions":
			return store.setConfirmActions(payloads["settings/setConfirmActions"].parse(payload).confirm);
		case "settings/setTheme":
			return store.setTheme(payloads["settings/setTheme"].parse(payload).theme);
		case "settings/setBaseCurrency":
			return store.setBaseCurrency(payloads["settings/setBaseCurrency"].parse(payload).currency);
		case "budget/create":
			return store.createBudget(payloads["budget/create"].parse(payload));
		case "budget/update": {
			const parsed = payloads["budget/update"].parse(payload);
			return store.updateBudget(parsed.id, omitUndefined({ ...parsed, id: undefined }));
		}
		case "budget/setActive":
			return store.setActiveBudget(payloads["budget/setActive"].parse(payload).id);
		case "budget/archive":
			return store.archiveBudget(payloads["budget/archive"].parse(payload).id);
		case "category/create":
			return store.createCategory(payloads["category/create"].parse(payload));
		case "category/update": {
			const parsed = payloads["category/update"].parse(payload);
			return store.updateCategory(parsed.id, omitUndefined({ ...parsed, id: undefined }));
		}
		case "category/archive":
			return store.archiveCategory(payloads["category/archive"].parse(payload).id);
		case "account/create":
			return store.createAccount(payloads["account/create"].parse(payload));
		case "account/update": {
			const parsed = payloads["account/update"].parse(payload);
			return store.updateAccount(parsed.id, omitUndefined({ ...parsed, id: undefined }));
		}
		case "account/archive":
			return store.archiveAccount(payloads["account/archive"].parse(payload).id);
		case "transaction/create":
			return store.createTransaction(payloads["transaction/create"].parse(payload));
		case "transaction/createTransfer":
			return store.createTransfer(payloads["transaction/createTransfer"].parse(payload));
		case "transaction/update": {
			const parsed = payloads["transaction/update"].parse(payload);
			const patch = omitUndefined(parsed);
			if (parsed.accountIds?.from) {
				(patch as { accountId?: string }).accountId = parsed.accountIds.from;
			}
			return store.updateTransaction(parsed.id, patch);
		}
		case "transaction/archive":
			return store.archiveTransaction(payloads["transaction/archive"].parse(payload).id);
		case "transaction/restore":
			return store.restoreTransaction(payloads["transaction/restore"].parse(payload).id);
		case "transaction/purge":
			return store.purgeTransaction(payloads["transaction/purge"].parse(payload).id);
		case "recurring/generate":
			return store.generateRecurring();
		case "data/import":
			return store.importEnvelope(exportSchema.parse(payload));
		case "rates/set":
			return store.setRate(payloads["rates/set"].parse(payload));
		case "rates/remove":
			return store.removeRate(payloads["rates/remove"].parse(payload).currency);
	}
}
