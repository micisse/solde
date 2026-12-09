import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { t } from "@/i18n";
import { dispatch } from "@/store/commands";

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
		await dispatch("budget/create", { currency, endDate, name, startDate });
		navigate("/");
	};

	return (
		<section className="card onboarding">
			<h1>{t("onboarding.title")}</h1>
			<p className="muted">{t("onboarding.intro")}</p>
			<form className="form" onSubmit={handleSubmit}>
				<label>
					{t("onboarding.budgetName")}
					<input onChange={(e) => setName(e.target.value)} required value={name} />
				</label>
				<div className="form-row">
					<label>
						{t("onboarding.startDate")}
						<input
							onChange={(e) => setStartDate(e.target.value)}
							required
							type="date"
							value={startDate}
						/>
					</label>
					<label>
						{t("onboarding.endDate")}
						<input
							onChange={(e) => setEndDate(e.target.value)}
							required
							type="date"
							value={endDate}
						/>
					</label>
					<label>
						{t("onboarding.currency")}
						<select onChange={(e) => setCurrency(e.target.value)} value={currency}>
							<option value="EUR">EUR</option>
							<option value="USD">USD</option>
							<option value="GBP">GBP</option>
							<option value="CHF">CHF</option>
						</select>
					</label>
				</div>
				{error && <p className="error">{error}</p>}
				<button className="btn-primary" type="submit">
					{t("onboarding.submit")}
				</button>
			</form>
		</section>
	);
}
