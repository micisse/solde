import {
	ArrowLeftRight,
	CreditCard,
	Home as HomeIcon,
	type LucideIcon,
	Moon,
	Settings,
	Sun,
	Tags,
	Wallet,
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { t } from "@/i18n";
import { dispatch } from "@/store/commands";
import { useSoldeStore } from "@/store/store";

const links: { icon: LucideIcon; labelKey: string; to: string }[] = [
	{ icon: HomeIcon, labelKey: "nav.home", to: "/" },
	{ icon: ArrowLeftRight, labelKey: "nav.transactions", to: "/transactions" },
	{ icon: Wallet, labelKey: "nav.budget", to: "/budget" },
	{ icon: Tags, labelKey: "nav.categories", to: "/categories" },
	{ icon: CreditCard, labelKey: "nav.accounts", to: "/accounts" },
	{ icon: Settings, labelKey: "nav.settings", to: "/settings" },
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
							<link.icon aria-hidden="true" size={18} />
							<span>{t(link.labelKey)}</span>
						</NavLink>
					))}
				</nav>
				{settings && (
					<button
						aria-label={settings.theme === "dark" ? t("theme.toLight") : t("theme.toDark")}
						className="icon-btn theme-toggle"
						onClick={toggleTheme}
						title={settings.theme === "dark" ? t("theme.toLight") : t("theme.toDark")}
						type="button"
					>
						{settings.theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
					</button>
				)}
			</aside>
			<main className="content">
				<Outlet />
			</main>
			<nav className="bottom-nav">
				{links.map((link) => (
					<NavLink end={link.to === "/"} key={link.to} to={link.to}>
						<link.icon aria-hidden="true" size={20} />
						<span className="nav-label">{t(link.labelKey)}</span>
					</NavLink>
				))}
			</nav>
		</div>
	);
}
