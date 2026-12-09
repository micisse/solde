# Solde

Application locale de gestion de budget personnel, inspirée de iSaveMoney mais repensée pour un usage personnel, maintenable et extensible.

## Principes

- 100% hors ligne, aucun appel réseau à l'exécution, toutes les ressources sont locales.
- PWA installable sur navigateur desktop et mobile Android.
- Données stockées localement dans le navigateur, avec export/import JSON complet pour la restauration.
- Toutes les mutations de l'état passent par un point d'entrée unique d'actions typées, ce qui permet plus tard de piloter l'app par un modèle IA avec des réponses structurées validées par les mêmes schémas que l'interface manuelle.

## Stack

- Vite + React + TypeScript
- Zustand pour l'état global, découpé en slices
- Dexie sur IndexedDB pour la persistance locale
- vite-plugin-pwa pour le mode hors ligne et l'installation
- Zod pour la validation des données et des futures commandes IA
- Capacitor pour l'export APK, prévu en phase 4

## Structure du projet

- `docs/` : cahier des charges, roadmap kanban, décisions d'architecture, recueil d'idées
- `src/domain/` : types, schémas Zod, calculs purs du budget
- `src/store/` : slices Zustand et point d'entrée des actions
- `src/db/` : couche Dexie et persistance
- `src/pages/` et `src/components/` : interface
- `public/` et `src/assets/` : icônes, polices et ressources embarquées localement

## Démarrage

À définir en phase 1, le projet sera ensuite lancé via `npm run dev` pour le développement et `npm run build` pour la production PWA.

## Suivi

L'avancement est tracé dans `CHANGELOG.md`, le détail des tâches dans `docs/roadmap.md`.