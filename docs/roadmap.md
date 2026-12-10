# Roadmap - suivi kanban

Suivi des tâches par phase. Les cartes passent de "À faire" vers "En cours" puis "Fait" au fil des sessions. Chaque phase livrée est aussi tracée dans le CHANGELOG à la racine.

## État global

| Phase | Titre | État |
|---|---|---|
| P0 | Cadrage, dossier projet, documentation | Fait |
| P1 | Squelette PWA, persistance, store | Fait |
| P2 | Écrans coeur : budget, catégories, transactions, comptes, tableau de bord | Fait |
| P3 | Filtres, récurrences, export/import JSON | Fait |
| P3.5 | Redesign visuel, icônes Lucide, itérations page par page | En cours |
| P4 | APK Capacitor, versioning | À faire |
| P5 | Couche IA : commandes structurées validées | À faire |
| P6 | Syncthing, analytique, extras | À faire |

## P0 - Cadrage

- [x] Création du dossier `/mnt/cloud/loge/www/solde`
- [x] Recueil d'idées, cahier des charges, décisions d'architecture, kanban, changelog
- [x] Validation des réponses aux questions de cadrage par l'utilisateur

## P1 - Squelette et socle technique

- [x] Initialisation Vite + React + TypeScript strict
- [x] vite-plugin-pwa : manifest, service worker, mode hors ligne, thème sombre par défaut
- [x] Installation des dépendances en local, aucune ressource CDN à l'exécution
- [x] Modèle de données complet avec schémas Zod : budget, catégorie, transaction, compte, devise
- [x] Couche Dexie/IndexedDB avec migrations
- [x] Store Zustand avec persistance Dexie, point d'entrée unique des actions via dispatch() validé Zod. Note : le store est en un fichier pour l'instant, le découpage en slices est prévu en P2 quand le volume de logique grandira
- [x] Structure i18n FR mise en place, textes via t() et dictionnaire
- [x] Layout de base : navigation basse mobile, barre latérale desktop
- [x] Écran d'accueil guidé : création du premier budget avec période libre

## P2 - Écrans coeur

- [x] Tableau de bord : jauge épargne, revenus, dépenses, total budgété, solde provisoire, restant à dépenser, pourcentage dépensé
- [x] CRUD catégories avec sous-catégories, montant prévu optionnel en Option B avec double champ, code couleur des progressions
- [x] CRUD transactions : formulaire dépense, revenu, virement
- [x] CRUD comptes : types, solde initial, favori, détail du compte avec solde après chaque opération
- [x] Sélection du budget actif, création d'un budget avec période libre, archivage
- [x] Multidevise : devise par compte, taux saisis manuellement, conversion vers la devise de base
- [x] Thème clair/sombre avec toggle persisté
- [x] Outillage Biome repris de stats_shuffle
- [x] App centrée au milieu de l'écran

Note P2 : le solde après chaque opération est affiché dans le détail du compte via le solde courant et l'historique, le solde cumulé ligne à ligne est reporté en P6 avec l'analytique.

## P3 - Confort et sécurité des données

- [x] Filtres et recherche sur transactions : recherche texte, type, catégorie, compte, montant min/max, période du/au
- [x] Règles de récurrence simples : hebdomadaire et mensuelle, génération des occurrences dans la période du budget sans doublon
- [x] Export JSON complet versionné et import avec validation Zod, remplacement de l'état après confirmation
- [x] Bénéficiaires et payeurs en texte libre (suggestions locales reportées en P6)
- [x] Corbeille des transactions : archivage, restauration, suppression définitive

## P4 - Mobile APK

- [ ] Intégration Capacitor, build Android local
- [ ] Icônes et splash screen embarqués localement
- [ ] Stratégie de versionnage de l'APK et procedure de mise à jour
- [ ] Test sur appareil réel

## P5 - Couche IA

- [ ] Schéma de commandes JSON documenté, aligné sur les actions du store
- [ ] Champ instruction dans l'app, envoi vers API de modèle, parsing de la réponse structurée
- [ ] Support des modèles locaux via LM Studio, Jan ou équivalent en API compatible OpenAI locale
- [ ] Validation Zod stricte des réponses, rejouer les commandes via le point d'entrée unique
- [ ] Journal des commandes appliquées pour transparence et débogage

## P6 - Extras

- [ ] Synchronisation via dossier syncthing : export automatique et import surveillé
- [ ] Analytique et graphiques : évolutions mensuelles, répartition par catégorie
- [ ] Photos de reçus attachées aux transactions
- [ ] Étiquettes
- [ ] Wishlist "Je veux"
- [ ] Seconde langue : anglais

## Idées sans phase assignée

- Duplication d'un budget période précédente comme point de départ
- Rappels visuels quand une catégorie dépasse son prévu
- Multi-utilisateurs local si jamais utile

## Règles de maintenance du kanban

- Une carte ne passe en "En cours" que validée par l'utilisateur.
- Chaque phase terminée déclenche une entrée de changelog et une revue visuelle par l'utilisateur.
- Toute nouvelle idée arrive d'abord dans `docs/idees.md`, puis est classée ici si elle est retenue.