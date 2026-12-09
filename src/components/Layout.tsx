import { NavLink, Outlet } from "react-router-dom";
import { useSoldeStore } from "@/store/store";
import { dispatch } from "@/store/commands";
import { t } from "@/i18n";

const links = [
  { to: "/", labelKey: "nav.home" },
  { to: "/budget", labelKey: "nav.budget" },
  { to: "/categories", labelKey: "nav.categories" },
  { to: "/accounts", labelKey: "nav.accounts" },
  { to: "/transactions", labelKey: "nav.transactions" },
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
            <NavLink key={link.to} to={link.to} end={link.to === "/"}>
              {t(link.labelKey)}
            </NavLink>
          ))}
        </nav>
        {settings && (
          <button type="button" className="theme-toggle" onClick={toggleTheme}>
            {settings.theme === "dark" ? t("theme.toLight") : t("theme.toDark")}
          </button>
        )}
      </aside>
      <main className="content">
        <Outlet />
      </main>
      <nav className="bottom-nav">
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} end={link.to === "/"}>
            {t(link.labelKey)}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}