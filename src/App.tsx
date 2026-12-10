import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { setLocale, t } from "@/i18n";
import { AccountDetail } from "@/pages/AccountDetail";
import { Accounts } from "@/pages/Accounts";
import { Budgets } from "@/pages/Budgets";
import { Categories } from "@/pages/Categories";
import { Home } from "@/pages/Home";
import { Settings } from "@/pages/Settings";
import { TransactionDetail } from "@/pages/TransactionDetail";
import { Transactions } from "@/pages/Transactions";
import { useSoldeStore } from "@/store/store";

export default function App() {
	const ready = useSoldeStore((s) => s.ready);
	const settings = useSoldeStore((s) => s.settings);

	useEffect(() => {
		void useSoldeStore.getState().initialize();
	}, []);

	useEffect(() => {
		if (settings) {
			document.documentElement.dataset.theme = settings.theme;
			setLocale(settings.locale);
		}
	}, [settings]);

	if (!ready) {
		return <div className="loading">{t("common.loading")}</div>;
	}

	return (
		<BrowserRouter>
			<Routes>
				<Route element={<Layout />}>
					<Route element={<Home />} path="/" />
					<Route element={<Budgets />} path="/budget" />
					<Route element={<Categories />} path="/categories" />
					<Route element={<Accounts />} path="/accounts" />
					<Route element={<AccountDetail />} path="/accounts/:id" />
					<Route element={<Settings />} path="/settings" />
					<Route element={<TransactionDetail />} path="/transactions/:id" />
					<Route element={<Transactions />} path="/transactions" />
				</Route>
			</Routes>
		</BrowserRouter>
	);
}
