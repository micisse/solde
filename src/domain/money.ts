// Utilitaires monétaires. Les montants sont stockés en centimes entiers,
// jamais en flottants, et formatés à l'affichage uniquement.

const formatters = new Map<string, Intl.NumberFormat>();

function getFormatter(currency: string, locale: string): Intl.NumberFormat {
  const key = `${locale}:${currency}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, { style: "currency", currency: currency, currencyDisplay: "narrowSymbol" });
    formatters.set(key, formatter);
  }
  return formatter;
}

export function formatCents(cents: number, currency: string, locale = "fr"): string {
  return getFormatter(currency, locale).format(cents / 100);
}

export function parseAmountToCents(input: string): number | null {
  const normalized = input.replace(/\s/g, "").replace(/,/g, ".").trim();
  if (!/^-?\d+(\.\d{1,2})?$/.test(normalized)) {
    return null;
  }
  return Math.round(Number(normalized) * 100);
}