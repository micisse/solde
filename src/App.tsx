import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Home } from "@/pages/Home";
import { Budgets } from "@/pages/Budgets";
import { Placeholder } from "@/pages/Placeholder";
import { useSoldeStore } from "@/store/store";
import { setLocale, t } from "@/i18n";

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
          <Route path="/" element={<Home />} />
          <Route path="/budget" element={<Budgets />} />
          <Route path="/categories" element={<Placeholder title={t("nav.categories")} />} />
          <Route path="/accounts" element={<Placeholder title={t("nav.accounts")} />} />
          <Route path="/transactions" element={<Placeholder title={t("nav.transactions")} />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}