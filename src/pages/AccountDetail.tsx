import { Link, useParams } from "react-router-dom";
import { accountBalanceCents } from "@/domain/budget";
import { formatCents } from "@/domain/money";
import { t } from "@/i18n";
import { useSoldeStore } from "@/store/store";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" });

export function AccountDetail() {
	const { id } = useParams();
	const accounts = useSoldeStore((s) => s.accounts);
	const transactions = useSoldeStore((s) => s.transactions);

	const account = accounts.find((a) => a.id === id);
	if (!account) {
		return (
			<div className="page">
				<p className="muted">{t("accounts.noAccounts")}</p>
				<Link to="/accounts">{t("common.back")}</Link>
			</div>
		);
	}

	const history = transactions
		.filter((x) => x.accountId === account.id)
		.sort((a, b) => b.date.localeCompare(a.date));

	const balance = accountBalanceCents(account.initialBalanceCents, transactions, account.id);

	return (
		<div className="page">
			<h1>{account.name}</h1>
			<p className="muted">
				{t(`accounts.types.${account.type}`)} · {account.currency}
			</p>
			<section className="card stat">
				<span className="stat-label">{t("accounts.balance")}</span>
				<span className="stat-value">{formatCents(balance, account.currency)}</span>
			</section>
			<section className="card">
				<h2>{t("accounts.history")}</h2>
				<ul className="list">
					{history.map((transaction) => (
						<li className="list-item" key={transaction.id}>
							<div>
								<strong>{transaction.description}</strong>
								<p className="muted">{dateFormatter.format(new Date(transaction.date))}</p>
							</div>
							<span
								className={transaction.kind === "income" ? "amount income" : "amount expense"}
							>
								{transaction.kind === "income" ? "+" : "-"}
								{formatCents(transaction.amountCents, account.currency)}
							</span>
						</li>
					))}
				</ul>
				{history.length === 0 && <p className="muted">{t("accounts.noHistory")}</p>}
			</section>
			<Link to="/accounts">{t("common.back")}</Link>
		</div>
	);
}
