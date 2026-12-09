import { useSoldeStore } from "@/store/store";
import { dispatch } from "@/store/commands";
import { t } from "@/i18n";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" });

function formatDate(value: string): string {
  return dateFormatter.format(new Date(value));
}

export function Budgets() {
  const budgets = useSoldeStore((s) => s.budgets);
  const activeBudgetId = useSoldeStore((s) => s.activeBudgetId);

  return (
    <div className="page">
      <h1>{t("budgets.title")}</h1>
      {budgets.length === 0 && <p className="muted">{t("budgets.none")}</p>}
      <ul className="list">
        {budgets.map((budget) => (
          <li key={budget.id} className="card list-item">
            <div>
              <strong>{budget.name}</strong>
              <p className="muted">{formatDate(budget.startDate)} au {formatDate(budget.endDate)} · {budget.currency}</p>
            </div>
            <div className="list-item-actions">
              {budget.archived ? (
                <span className="badge">{t("common.archived")}</span>
              ) : budget.id === activeBudgetId ? (
                <span className="badge badge-active">{t("common.active")}</span>
              ) : (
                <button type="button" onClick={() => void dispatch("budget/setActive", { id: budget.id })}>
                  {t("common.setActive")}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}