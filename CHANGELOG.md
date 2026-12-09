# Changelog

Tous les changements notables de ce projet sont documentés dans ce fichier.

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