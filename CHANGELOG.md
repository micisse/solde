# Changelog

Tous les changements notables de ce projet sont documentés dans ce fichier.

## [0.6.0] - 2026-12-10

### Ajouté

- Charte visuelle posée sur les pages test Accueil et Transactions : espacements réduits, sous-titres descriptifs sous les titres, icônes colorées selon le sens de la donnée, animations courtes de ouverture et d'apparition.
- Tabs de comptes sur Transactions, scrollables horizontalement, avec le solde de chaque compte, le changement de tab réinitialise les filtres au contexte du compte.
- Lignes de transactions repensues : titre sur une ligne avec ellipsis, date avec heure, montant aligné sur le titre, solde après la transaction affiché en petit sous le montant, calculé en temps réel.
- Glisser vers la gauche pour archiver, fond rouge visible pendant le geste, action déclenchée au relâchement passé le seuil, clic neutralisé pendant le glisser.
- Popup de confirmation des actions sensibles, pilotée par le réglage confirmActions dans Paramètres, activé par défaut, désactivé l'action est directe.
- Composant RowActions prêt pour plusieurs actions par ligne : une seule action en bouton icône direct, plusieurs actions en menu ellipsis, masqué tant qu'il n'y a qu'une action.
- Page détails transaction accessible au clic sur la ligne, avec retour, détail complet incluant note et récurrence.
- Selecteur de budget actif sur Accueil, visible dès qu'il existe plusieurs budgets.
- Scrollbar masquée globalement et fondu noir en bas de l'écran disparaissant en fin de scroll.

### Corrigé

- La capture de pointeur immédiate du glisser avalait les clics des boutons imbriqués, la capture ne démarre plus que lorsque le geste de glisser est engagé.
- Le listener global de fermeture du menu d'actions se déclenchait sur le pointerdown avant le clic, les actions du menu étaient inaccessibles, la fermeture ignore désormais les clics à l'intérieur du menu.

## [0.5.0] - 2026-12-10

### Ajouté

- Iteration 1 du redesign visuel : banque d'icônes Lucide embarquée localement au build, aucune ressource externe à l'exécution.
- Navigation basse mobile avec icônes et petits libellés, barre latérale desktop avec icônes, toggle de thème en bouton icône.
- Accueil repensé : carte hero du budget avec badge du pourcentage dépensé, statistiques avec icônes, objectif d'épargne et progression par catégorie avec titres icônés.
- Transactions repensées : toolbar compacte avec bouton Ajouter et boutons icônes pour les récurrences et la corbeille, bloc filtres repliable avec compteur de filtres actifs, actions de ligne en boutons icônes.
- Échelle d'espacement centralisée dans _variables.scss et boutons icônes réutilisables.

### Modifié

- Boutons verbeux remplacés par des boutons icônes compacts avec infobulle et libellé accessible, les textes longs ne cassent plus la mise en page.

## [0.4.0] - 2026-12-10

### Ajouté

- Phase 3 livrée : confort et sécurité des données.
- Filtres et recherche sur transactions : recherche texte, type, catégorie, compte, montant min/max, période du/au, avec effacement des filtres.
- Récurrences simples hebdomadaires et mensuelles, génération des occurrences manquantes dans la période du budget sans doublon, via bouton dédié.
- Corbeille des transactions : la suppression archive, la corbeille permet la restauration et la purge définitive, base Dexie passée en version 3 avec migration des lignes existantes.
- Page Paramètres : devise de base, export JSON complet versionné téléchargé en local, import validé par Zod avec confirmation avant remplacement de l'état.
- Nouvelle navigation Paramètres dans la barre latérale et la barre basse.
- Styles migrés du CSS vers SCSS avec partials par domaine, rendu inchangé.
- Remote git origin ajouté vers github.com/micisse/solde.

## [0.3.0] - 2026-12-10

### Ajouté

- Phase 2 livrée : écrans coeur complets.
- Page Catégories : CRUD avec sous-catégories, montant prévu en Option B avec double champ mensuel/total proratisé, couleur, note, archivage.
- Page Comptes : CRUD avec types, solde initial, favori, archivage, section taux de change manuels vers la devise de base.
- Page détail de compte : solde actuel et historique des mouvements.
- Page Transactions : formulaire dépense, revenu et virement entre comptes avec jambes appariées, bénéficiaire ou payeur en texte libre, suppression.
- Tableau de bord complet : revenus, dépenses, épargne, total budgété, solde provisoire, restant à dépenser, pourcentage du revenu dépensé, jauge d'objectif d'épargne, progressions par catégorie avec code couleur.
- Calculs du budget en fonctions pures dans src/domain/budget.ts : proratisation, totaux, soldes de comptes, progressions, conversion multidevise.
- Table Dexie des taux de change, version 2 de la base.
- Nouvelles commandes dispatch : budget/update, category/update, account/update, transaction/update, transaction/createTransfer, rates/set, rates/remove.
- Outillage Biome calé sur la config de stats_shuffle, scripts lint, format, check.
- App centrée au milieu de l'écran sur grand écran.

### Corrigé

- Les jambes d'un virement ne gonflent plus les revenus ni les dépenses du budget.
- Le total budgété et les progressions ne portent que sur les catégories de dépenses.

## [0.2.0] - 2026-12-10

### Ajouté

- Squelette Vite + React + TypeScript strict, build PWA avec vite-plugin-pwa, service worker et manifest générés.
- Icônes PWA générées localement, aucune ressource externe à l'exécution.
- Modèle de données complet en schémas Zod : paramètres, budgets, catégories, comptes, transactions, montants en centimes entiers.
- Couche Dexie/IndexedDB avec base versionnée et helpers de paramètres.
- Store Zustand avec point d'entrée unique des mutations via dispatch() validé par Zod, prêt pour le pilotage IA futur.
- Structure i18n française avec dictionnaire extensible vers l'anglais.
- Layout responsive : barre latérale sur desktop, navigation basse sur mobile.
- Écran d'accueil guidé : création du premier budget avec période libre et devise.
- Page Budgets : liste des budgets, budget actif, archivage.
- Thème sombre par défaut avec toggle clair/sombre persisté.
- Initialisation git du projet avec premier commit.

### Corrigé

- Persistance des paramètres : la table Dexie est indexée sur id, l'objet settings est désormais stocké avec son identifiant.

## [0.1.0] - 2026-12-10

### Ajouté

- Création du dossier du projet `solde`.
- Dossier `docs/` avec le recueil d'idées, le cahier des charges, la roadmap kanban et le registre des décisions d'architecture.
- README du projet présentant la vision, la stack et la structure.
- Ce changelog.

### Prévu

- Phase 1 : squelette Vite React TypeScript, PWA, persistance locale Dexie, store Zustand.