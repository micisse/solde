import { useSoldeStore } from "@/store/store";
import { Onboarding } from "@/pages/Onboarding";
import { formatCents } from "@/domain/money";
import { t } from "@/i18n";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" });

function formatDate(value: string): string {
  return dateFormatter.format(new Date(value));
}

export function Home() {
  const budgets = useSoldeStore((s) => s.budgets);
  const activeBudgetId = useSoldeStore((s) => s.activeBudgetId);
  const transactions = useSoldeStore((s) => s.transactions);
  const settings = useSoldeStore((s) => s.settings);

  const active = budgets.find((b) => b.id === activeBudgetId);
  if (!active) {
    return <Onboarding />;
  }

  const currency = settings?.baseCurrency ?? active.currency;
  const scoped = transactions.filter((x) => x.budgetId === active.id);
  const income = scoped.filter((x) => x.kind === "income").reduce((sum, x) => sum + x.amountCents, 0);
  const expenses = scoped.filter((x) => x.kind === "expense").reduce((sum, x) => sum + x.amountCents, 0);

  const cards = [
    { label: t("home.totals.income"), cents: income },
    { label: t("home.totals.expenses"), cents: expenses },
    { label: t("home.totals.savings"), cents: income - expenses },
  ];

  return (
    <div className="page">
      <section className="card">
        <h1>{active.name}</h1>
        <p className="muted">{t("home.period")} : {formatDate(active.startDate)} au {formatDate(active.endDate)}</p>
      </section>
      <section className="stat-grid">
        {cards.map((card) => (
          <div key={card.label} className="card stat">
            <span className="stat-label">{card.label}</span>
            <span className="stat-value">{formatCents(card.cents, currency)}</span>
          </div>
        ))}
      </section>
      {scoped.length === 0 && <p className="muted">{t("home.emptyTotals")}</p>}
    </div>
  );
}