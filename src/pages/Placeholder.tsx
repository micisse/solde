import { t } from "@/i18n";

export function Placeholder({ title }: { title: string }) {
  return (
    <div className="page">
      <h1>{title}</h1>
      <p className="muted">{t("placeholder.message")}</p>
    </div>
  );
}