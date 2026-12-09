# Roadmap - suivi kanban

Suivi des tâches par phase. Les cartes passent de "À faire" vers "En cours" puis "Fait" au fil des sessions. Chaque phase livrée est aussi tracée dans le CHANGELOG à la racine.

## État global

| Phase | Titre | État |
|---|---|---|
| P0 | Cadrage, dossier projet, documentation | Fait |
| P1 | Squelette PWA, persistance, store | Fait |
| P2 | Écrans coeur : budget, catégories, transactions, comptes, tableau de bord | À faire |
| P3 | Filtres, récurrences, export/import JSON | À faire |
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

- [ ] Tableau de bord : jauge épargne, revenus, dépenses, total budgété, solde provisoire, restant à dépenser, pourcentage dépensé
- [ ] CRUD catégories avec sous-catégories, montant prévu optionnel, code couleur des progressions
- [ ] CRUD transactions : formulaire dépense, revenu, virement
- [ ] CRUD comptes : types, solde initial, favori, détail du compte avec solde après chaque opération
- [ ] Sélection du budget actif, création d'un budget avec période libre, archivage
- [ ] Multidevise : devise par compte, taux saisis manuellement, conversion vers la devise de base
- [ ] Thème clair/sombre avec toggle persisté

## P3 - Confort et sécurité des données

- [ ] Filtres et recherche sur transactions : période, catégorie, compte, montant
- [ ] Règles de récurrence simples : mensualité, semanalité, generation automatique
- [ ] Export JSON instantané complet et import avec validation Zod et versionnage
- [ ] Bénéficiaires et payeurs en texte libre avec suggestions locales
- [ ] Corbeille et archivage des éléments supprimés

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