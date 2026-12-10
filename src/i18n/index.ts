// Structure i18n. En v1 seul le dictionnaire français est complet,
// la structure permet d'ajouter l'anglais plus tard sans refactoring.

type Dictionary = { [key: string]: string | Dictionary };

const fr: Dictionary = {
	accounts: {
		balance: "Solde actuel",
		currency: "Devise",
		detail: "Détail du compte",
		favorite: "Favori",
		history: "Mouvements",
		initialBalance: "Solde initial",
		name: "Nom",
		newAccount: "Nouveau compte",
		noAccounts: "Aucun compte. Créez-en un pour enregistrer des transactions.",
		noHistory: "Aucun mouvement sur ce compte.",
		noRates: "Aucun taux enregistré.",
		note: "Note",
		rates: "Taux de change",
		ratesIntro:
			"Taux saisis manuellement vers la devise de base, aucun appel en ligne. Exemple : 1 USD = 0,92 EUR.",
		rateValue: "Taux",
		title: "Comptes",
		type: "Type",
		types: {
			cash: "Espèces",
			checking: "Débit",
			other: "Autre",
			savings: "Épargne",
		},
	},
	app: { name: "Solde", tagline: "Gestion de budget locale" },
	budgets: {
		name: "Nom",
		none: "Aucun budget pour le moment.",
		note: "Note",
		title: "Mes budgets",
	},
	categories: {
		archivedNote: "Les catégories archivées restent visibles dans l'historique des transactions.",
		budgeted: "Prévu",
		budgetedHint:
			"Saisissez le mensuel ou le total : l'autre champ se remplit tout seul, le mensuel étant proratisé sur la période du budget.",
		budgetedMonthly: "Montant prévu mensuel",
		budgetedPeriod: "Montant prévu total sur la période",
		color: "Couleur",
		expenses: "Dépenses",
		incomes: "Revenus",
		name: "Nom",
		newCategory: "Nouvelle catégorie",
		noCategories: "Aucune catégorie. Ajoutez-en une pour suivre vos dépenses.",
		note: "Note",
		parent: "Catégorie parente",
		spent: "Dépensé",
		subcategories: "Sous-catégories",
		title: "Catégories",
		type: "Type",
	},
	common: {
		active: "Actif",
		add: "Ajouter",
		all: "Tous",
		archive: "Archiver",
		archived: "Archivé",
		back: "Retour",
		cancel: "Annuler",
		close: "Fermer",
		confirmTitle: "Confirmer l'action",
		create: "Créer",
		delete: "Supprimer",
		deleteForever: "Supprimer définitivement",
		edit: "Modifier",
		loading: "Chargement...",
		none: "Aucun",
		optional: "optionnel",
		restore: "Restaurer",
		save: "Enregistrer",
		setActive: "Rendre actif",
	},
	home: {
		activeBudget: "Votre budget actif",
		emptyTotals: "Les totaux se rempliront dès vos premières transactions.",
		gauge: {
			reached: "Objectif atteint",
			set: "Définir l'objectif",
			title: "Objectif d'épargne",
		},
		noProgress: "Ajoutez un montant prévu à une catégorie pour voir les progressions.",
		period: "Période",
		progress: "Progression par catégorie",
		subtitle: "Vue d'ensemble du budget : revenus, dépenses et progression des catégories.",
		totals: {
			budgeted: "Total budgété",
			expenses: "Dépenses",
			income: "Revenus",
			provisional: "Solde provisoire",
			remaining: "Restant à dépenser",
			savings: "Épargne",
			spentPercent: "Revenu dépensé",
		},
	},
	nav: {
		accounts: "Comptes",
		budget: "Budget",
		categories: "Catégories",
		home: "Accueil",
		settings: "Paramètres",
		transactions: "Transactions",
	},
	onboarding: {
		budgetName: "Nom du budget",
		currency: "Devise",
		endDate: "Date de fin",
		errorDates: "La date de fin doit être après la date de début.",
		errorName: "Le nom du budget est obligatoire.",
		intro: "Créez votre premier budget pour commencer. La période est libre, par exemple une année civile ou quelques mois.",
		startDate: "Date de début",
		submit: "Créer le budget",
		title: "Bienvenue sur Solde",
	},
	placeholder: {
		message: "Cette section sera complétée en phase 2.",
	},
	settings: {
		baseCurrency: "Devise de base",
		baseCurrencyLabel: "Code ISO de la devise de base, par exemple EUR",
		confirmActionsHint:
			"Quand cette option est activée, une popup demande confirmation avant une action comme l'archivage par glisser. Désactivée, l'action est exécutée directement.",
		confirmActionsLabel: "Demander une confirmation avant les actions sensibles",
		confirmActionsTitle: "Confirmations",
		exportButton: "Exporter maintenant",
		exportDone: "Export téléchargé.",
		exportHint:
			"Un fichier JSON contient tout l'état de l'app : budgets, catégories, comptes, transactions, taux. Il permet de retrouver exactement le même état après un incident.",
		exportTitle: "Export des données",
		importButton: "Importer un fichier",
		importConfirm: "Remplacer tout l'état actuel par ce fichier ?",
		importDone: "Données importées.",
		importError: "Fichier invalide : le contenu ne correspond pas au format d'export Solde.",
		importHint:
			"L'import remplace tout l'état actuel par le contenu du fichier. Une confirmation est demandée.",
		importTitle: "Import des données",
		title: "Paramètres",
	},
	theme: { toDark: "Thème sombre", toLight: "Thème clair" },
	transactions: {
		account: "Compte",
		amount: "Montant",
		amountInvalid: "Montant invalide.",
		amountMax: "Montant max",
		amountMin: "Montant min",
		archive: "Supprimer",
		archiveConfirm: "Placer cette transaction dans la corbeille ?",
		balanceAfter: "Solde après",
		category: "Catégorie",
		clearFilters: "Effacer les filtres",
		counterparty: "Bénéficiaire ou payeur",
		date: "Date",
		deleteConfirm: "Supprimer cette transaction ?",
		description: "Description",
		detailSubtitle: "Toutes les informations de la transaction sélectionnée.",
		detailTitle: "Détail de la transaction",
		emptyAccounts: "Créez d'abord un compte.",
		emptyCategories: "Créez d'abord une catégorie.",
		filters: "Filtres",
		fromAccount: "Compte source",
		fromDate: "Du",
		fromToSame: "Les deux comptes doivent être différents.",
		generateRecurring: "Générer les récurrences",
		hideTrash: "Masquer la corbeille",
		kind: "Type",
		kinds: {
			expense: "Dépense",
			income: "Revenu",
			transfer: "Virement",
		},
		newTransaction: "Nouvelle transaction",
		noResults: "Aucune transaction ne correspond aux filtres.",
		noTransactions: "Aucune transaction. Ajoutez la première.",
		note: "Commentaire",
		purgeConfirm: "Supprimer définitivement cette transaction ?",
		recurrence: "Récurrence",
		recurrenceBadge: "Récurrent",
		recurrenceMonthly: "Mensuelle",
		recurrenceNone: "Aucune",
		recurrenceWeekly: "Hebdomadaire",
		search: "Recherche",
		showTrash: "Voir la corbeille",
		subtitle: "Ajoutez et suivez les mouvements compte par compte.",
		title: "Transactions",
		toAccount: "Compte destination",
		toDate: "Au",
		trash: "Corbeille",
		trashEmpty: "La corbeille est vide.",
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
