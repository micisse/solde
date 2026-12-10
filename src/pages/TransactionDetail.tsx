import { ArrowLeft, CalendarDays, Repeat, Wallet } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { accountBalanceCents } from "@/domain/budget";
import { formatCents } from "@/domain/money";
import { t } from "@/i18n";
import { useSoldeStore } from "@/store/store";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
	day: "2-digit",
	hour: "2-digit",
	minute: "2-digit",
	month: "long",
	year: "numeric",
});

// Page détails d'une transaction : accessible au clic depuis la liste,
// avec retour en arrière vers la liste des transactions.

export function TransactionDetail() {
	const { id } = useParams();
	const transactions = useSoldeStore((s) => s.transactions);
	const accounts = useSoldeStore((s) => s.accounts);
	const categories = useSoldeStore((s) => s.categories);

	const transaction = transactions.find((x) => x.id === id);
	if (!transaction) {
		return (
			<div className="page">
				<p className="muted">{t("transactions.noResults")}</p>
				<Link className="back-link" to="/transactions">
					<ArrowLeft size={16} />
					{t("common.back")}
				</Link>
			</div>
		);
	}

	const account = accounts.find((a) => a.id === transaction.accountId);
	const category = transaction.categoryId
		? categories.find((c) => c.id === transaction.categoryId)
		: undefined;
	const balance = account
		? accountBalanceCents(account.initialBalanceCents, transactions, account.id)
		: null;

	return (
		<div className="page">
			<header className="page-header">
				<p className="page-kicker">{t("transactions.detailSubtitle")}</p>
				<h1>{t("transactions.detailTitle")}</h1>
			</header>
			<section className="card">
				<h2 className={transaction.kind === "income" ? "amount income" : "amount expense"}>
					{transaction.kind === "income" ? "+" : "-"}
					{new Intl.NumberFormat("fr-FR", {
						currency: transaction.currency,
						style: "currency",
					}).format(transaction.amountCents / 100)}
				</h2>
				<p className="transaction-title detail-description">{transaction.description}</p>
				<dl className="detail-list">
					<div>
						<dt>
							<CalendarDays aria-hidden="true" size={14} />
							{t("transactions.date")}
						</dt>
						<dd>{dateFormatter.format(new Date(transaction.date))}</dd>
					</div>
					<div>
						<dt>{t("transactions.kind")}</dt>
						<dd>{t(`transactions.kinds.${transaction.kind}`)}</dd>
					</div>
					<div>
						<dt>
							<Wallet aria-hidden="true" size={14} />
							{t("transactions.account")}
						</dt>
						<dd>{account?.name ?? ""}</dd>
					</div>
					{category && (
						<div>
							<dt>{t("transactions.category")}</dt>
							<dd>{category.name}</dd>
						</div>
					)}
					{transaction.counterparty && (
						<div>
							<dt>{t("transactions.counterparty")}</dt>
							<dd>{transaction.counterparty}</dd>
						</div>
					)}
					{(transaction.recurrence === "weekly" || transaction.recurrence === "monthly") && (
						<div>
							<dt>
								<Repeat aria-hidden="true" size={14} />
								{t("transactions.recurrence")}
							</dt>
							<dd>
								{transaction.recurrence === "weekly"
									? t("transactions.recurrenceWeekly")
									: t("transactions.recurrenceMonthly")}
							</dd>
						</div>
					)}
					{balance !== null && (
						<div>
							<dt>{t("transactions.balanceAfter")}</dt>
							<dd>{formatCents(balance, transaction.currency)}</dd>
						</div>
					)}
					{transaction.note && (
						<div>
							<dt>{t("transactions.note")}</dt>
							<dd>{transaction.note}</dd>
						</div>
					)}
				</dl>
			</section>
			<Link className="back-link" to="/transactions">
				<ArrowLeft size={16} />
				{t("common.back")}
			</Link>
		</div>
	);
}
