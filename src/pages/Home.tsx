import { useState } from "react";
import { computeCategoryProgress, computeTotals } from "@/domain/budget";
import { formatCents, parseAmountToCents } from "@/domain/money";
import { t } from "@/i18n";
import { Onboarding } from "@/pages/Onboarding";
import { dispatch } from "@/store/commands";
import { useSoldeStore } from "@/store/store";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" });

function formatDate(value: string): string {
	return dateFormatter.format(new Date(value));
}

function percentOf(part: number, total: number): number {
	if (total <= 0) {
		return 0;
	}
	return Math.min(100, Math.round((part / total) * 100));
}

export function Home() {
	const budgets = useSoldeStore((s) => s.budgets);
	const activeBudgetId = useSoldeStore((s) => s.activeBudgetId);
	const categories = useSoldeStore((s) => s.categories);
	const transactions = useSoldeStore((s) => s.transactions);
	const accounts = useSoldeStore((s) => s.accounts);
	const settings = useSoldeStore((s) => s.settings);
	const rates = useSoldeStore((s) => s.rates);
	const [goalInput, setGoalInput] = useState<string | null>(null);

	const active = budgets.find((b) => b.id === activeBudgetId);
	if (!active) {
		return <Onboarding />;
	}

	const baseCurrency = settings?.baseCurrency ?? active.currency;
	const ratesMap: Record<string, number> = {};
	for (const rate of rates) {
		ratesMap[rate.currency] = rate.rate;
	}

	const scoped = transactions.filter((x) => x.budgetId === active.id);
	const totals = computeTotals(scoped, baseCurrency, ratesMap);
	const scopedCategories = categories.filter((c) => c.budgetId === active.id && !c.archived);
	// Le total budgété et les progressions ne portent que sur les dépenses.
	const progress = computeCategoryProgress(
		scopedCategories.filter((c) => c.type === "expense"),
		scoped,
		baseCurrency,
		ratesMap
	);
	const budgetedCents = progress.reduce((sum, p) => sum + p.budgetedCents, 0);
	const remainingCents = budgetedCents - totals.expenseCents;
	const spentPercent = percentOf(totals.expenseCents, totals.incomeCents);

	const savingsGoal = active.savingsGoalCents;
	const goalReached = savingsGoal !== null && totals.savingsCents >= savingsGoal;

	const saveGoal = () => {
		if (goalInput === null) {
			return;
		}
		const cents = parseAmountToCents(goalInput);
		void dispatch("budget/update", { id: active.id, savingsGoalCents: cents });
		setGoalInput(null);
	};

	const stats = [
		{ cents: totals.incomeCents, label: t("home.totals.income"), tone: "income" },
		{ cents: totals.expenseCents, label: t("home.totals.expenses"), tone: "expense" },
		{ cents: totals.savingsCents, label: t("home.totals.savings"), tone: "" },
		{ cents: budgetedCents, label: t("home.totals.budgeted"), tone: "" },
		{ cents: totals.incomeCents - totals.expenseCents, label: t("home.totals.provisional"), tone: "" },
		{
			cents: remainingCents,
			label: t("home.totals.remaining"),
			tone: remainingCents < 0 ? "expense" : "",
		},
	];

	return (
		<div className="page">
			<section className="card">
				<h1>{active.name}</h1>
				<p className="muted">
					{t("home.period")} : {formatDate(active.startDate)} au {formatDate(active.endDate)}
				</p>
			</section>
			<section className="stat-grid">
				{stats.map((stat) => (
					<div className="card stat" key={stat.label}>
						<span className="stat-label">{stat.label}</span>
						<span className={`stat-value ${stat.tone}`}>
							{formatCents(stat.cents, baseCurrency)}
						</span>
					</div>
				))}
				<div className="card stat">
					<span className="stat-label">{t("home.totals.spentPercent")}</span>
					<span className="stat-value">{spentPercent} %</span>
				</div>
			</section>
			<section className="card">
				<h2>{t("home.gauge.title")}</h2>
				{savingsGoal === null ? (
					goalInput === null ? (
						<button onClick={() => setGoalInput("0")} type="button">
							{t("home.gauge.set")}
						</button>
					) : (
						<form
							className="form-row"
							onSubmit={(event) => {
								event.preventDefault();
								saveGoal();
							}}
						>
							<input
								inputMode="decimal"
								onChange={(e) => setGoalInput(e.target.value)}
								value={goalInput}
							/>
							<button className="btn-primary" type="submit">
								{t("common.save")}
							</button>
							<button onClick={() => setGoalInput(null)} type="button">
								{t("common.cancel")}
							</button>
						</form>
					)
				) : (
					<>
						<div className="gauge">
							<div
								className={`gauge-fill ${goalReached ? "reached" : ""}`}
								style={{
									width: `${percentOf(Math.max(0, totals.savingsCents), savingsGoal)}%`,
								}}
							/>
						</div>
						<p className="muted">
							{formatCents(Math.max(0, totals.savingsCents), baseCurrency)} /{" "}
							{formatCents(savingsGoal, baseCurrency)}
							{goalReached ? ` · ${t("home.gauge.reached")}` : ""}
						</p>
						<button onClick={() => setGoalInput(String(savingsGoal / 100))} type="button">
							{t("common.edit")}
						</button>
					</>
				)}
			</section>
			<section className="card">
				<h2>{t("home.progress")}</h2>
				{progress.filter((p) => p.budgetedCents > 0).length === 0 && (
					<p className="muted">{t("home.noProgress")}</p>
				)}
				<ul className="list">
					{progress
						.filter((p) => p.budgetedCents > 0)
						.map((p) => (
							<li className="progress-row" key={p.category.id}>
								<div className="progress-head">
									<span className="dot" style={{ background: p.category.color }} />
									<span>{p.category.name}</span>
									<span className="muted">
										{formatCents(p.spentCents, baseCurrency)} /{" "}
										{formatCents(p.budgetedCents, baseCurrency)}
									</span>
								</div>
								<div className="gauge">
									<div
										className={`gauge-fill ${p.status}`}
										style={{
											background: p.category.color,
											width: `${percentOf(p.spentCents, p.budgetedCents)}%`,
										}}
									/>
								</div>
							</li>
						))}
				</ul>
			</section>
			{scoped.length === 0 && accounts.length > 0 && <p className="muted">{t("home.emptyTotals")}</p>}
		</div>
	);
}
