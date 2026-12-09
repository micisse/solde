// Structure i18n. En v1 seul le dictionnaire français est complet,
// la structure permet d'ajouter l'anglais plus tard sans refactoring.

type Dictionary = { [key: string]: string | Dictionary };

const fr: Dictionary = {
  app: { name: "Solde", tagline: "Gestion de budget locale" },
  nav: {
    home: "Accueil",
    budget: "Budget",
    categories: "Catégories",
    accounts: "Comptes",
    transactions: "Transactions",
  },
  common: {
    save: "Enregistrer",
    cancel: "Annuler",
    loading: "Chargement...",
    create: "Créer",
    active: "Actif",
    archived: "Archivé",
    setActive: "Rendre actif",
  },
  theme: { toLight: "Thème clair", toDark: "Thème sombre" },
  onboarding: {
    title: "Bienvenue sur Solde",
    intro: "Créez votre premier budget pour commencer. La période est libre, par exemple une année civile ou quelques mois.",
    budgetName: "Nom du budget",
    startDate: "Date de début",
    endDate: "Date de fin",
    currency: "Devise",
    submit: "Créer le budget",
    errorName: "Le nom du budget est obligatoire.",
    errorDates: "La date de fin doit être après la date de début.",
  },
  home: {
    activeBudget: "Votre budget actif",
    period: "Période",
    totals: {
      income: "Revenus",
      expenses: "Dépenses",
      savings: "Épargne",
      budgeted: "Total budgété",
    },
    emptyTotals: "Les totaux se rempliront dès vos premières transactions.",
  },
  budgets: {
    title: "Mes budgets",
    none: "Aucun budget pour le moment.",
  },
  placeholder: {
    message: "Cette section sera complétée en phase 2.",
  },
};

const dictionaries: Record<string, Dictionary> = { fr };

let currentLocale = "fr";

export function setLocale(locale: string): void {
  currentLocale = locale in dictionaries ? locale : "fr";
}

export function t(key: string): string {
  const parts = key.split(".");
  let node: string | Dictionary = dictionaries[currentLocale] ?? fr;
  for (const part of parts) {
    if (typeof node === "string") {
      return key;
    }
    const next: string | Dictionary | undefined = node[part];
    if (next === undefined) {
      return key;
    }
    node = next;
  }
  return typeof node === "string" ? node : key;
}