import { NavLink, Outlet } from "react-router-dom";
import { t } from "@/i18n";
import { dispatch } from "@/store/commands";
import { useSoldeStore } from "@/store/store";

const links = [
	{ labelKey: "nav.home", to: "/" },
	{ labelKey: "nav.budget", to: "/budget" },
	{ labelKey: "nav.categories", to: "/categories" },
	{ labelKey: "nav.accounts", to: "/accounts" },
	{ labelKey: "nav.settings", to: "/settings" },
	{ labelKey: "nav.transactions", to: "/transactions" },
];

export function Layout() {
	const settings = useSoldeStore((s) => s.settings);

	const toggleTheme = () => {
		if (!settings) {
			return;
		}
		void dispatch("settings/setTheme", {
			theme: settings.theme === "dark" ? "light" : "dark",
		});
	};

	return (
		<div className="app-shell">
			<aside className="sidebar">
				<div className="brand">Solde</div>
				<nav className="nav-list">
					{links.map((link) => (
						<NavLink end={link.to === "/"} key={link.to} to={link.to}>
							{t(link.labelKey)}
						</NavLink>
					))}
				</nav>
				{settings && (
					<button className="theme-toggle" onClick={toggleTheme} type="button">
						{settings.theme === "dark" ? t("theme.toLight") : t("theme.toDark")}
					</button>
				)}
			</aside>
			<main className="content">
				<Outlet />
			</main>
			<nav className="bottom-nav">
				{links.map((link) => (
					<NavLink end={link.to === "/"} key={link.to} to={link.to}>
						{t(link.labelKey)}
					</NavLink>
				))}
			</nav>
		</div>
	);
}
