import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { dispatch } from "@/store/commands";
import { t } from "@/i18n";

const today = new Date();
const defaultStart = `${today.getFullYear()}-01-01`;
const defaultEnd = `${today.getFullYear()}-12-31`;

export function Onboarding() {
  const navigate = useNavigate();
  const [name, setName] = useState(`Budget ${today.getFullYear()}`);
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [currency, setCurrency] = useState("EUR");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError(t("onboarding.errorName"));
      return;
    }
    if (endDate <= startDate) {
      setError(t("onboarding.errorDates"));
      return;
    }
    await dispatch("budget/create", { name, startDate, endDate, currency });
    navigate("/");
  };

  return (
    <section className="card onboarding">
      <h1>{t("onboarding.title")}</h1>
      <p className="muted">{t("onboarding.intro")}</p>
      <form onSubmit={handleSubmit} className="form">
        <label>
          {t("onboarding.budgetName")}
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <div className="form-row">
          <label>
            {t("onboarding.startDate")}
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
          </label>
          <label>
            {t("onboarding.endDate")}
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </label>
          <label>
            {t("onboarding.currency")}
            <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
              <option value="GBP">GBP</option>
              <option value="CHF">CHF</option>
            </select>
          </label>
        </div>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn-primary">{t("onboarding.submit")}</button>
      </form>
    </section>
  );
}