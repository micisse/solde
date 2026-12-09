# Cahier des charges - Solde

## Vision

Solde est un gestionnaire de budget local, hors ligne, qui couvre le coeur de iSaveMoney : budgets à période libre, catégories avec sous-catégories, transactions, comptes financiers et tableau de bord. L'app doit rester maintenables par un seul développeur, avec une architecture claire où chaque functionality s'ajoute sans casser les autres.

## Périmètre phase 1 à 3

### Budgets

- Un budget couvre une période libre choisie par l'utilisateur, par exemple du 01/01/2026 au 31/12/2026 ou du 10/02/2026 au 31/05/2026.
- Plusieurs budgets peuvent coexister dans l'historique, un seul budget actif à la fois, les autres archivés.
- Chaque budget porte un nom et une devise.

### Catégories

- Deux types : frais et revenus.
- Hiérarchie à deux niveaux : catégorie et sous-catégorie.
- Montant prévu optionnel, budgétisable ou non.
- Note libre optionnelle.

### Transactions

- Dépense, revenu, ou virement entre comptes.
- Champs : catégorie, description, montant, date et heure, compte, bénéficiaire ou payeur en texte libre, commentaire optionnel.
- Récurrence gérée par règles simples en phase 3.
- Photos de reçus et étiquettes reportés en phases ultérieures.

### Comptes

- Types : épargne, débit, espèces, extensibles.
- Solde initial, solde calculé à partir des transactions, compte favori, archivage.

### Tableau de bord

- Revenu disponible net, total des dépenses, épargne en cours avec jauge, pourcentage du revenu dépensé.
- Total budgété, solde provisoire, restant à dépenser.
- Barres de progression par catégorie avec code couleur.

### Export et restauration

- Export d'un instantané JSON complet de l'état de l'app, réimportable pour retrouver exactement le même état.
- Versionnage du format d'export pour les migrations futures.

### Internationalisation et thème

- Français en v1, anglais prévu comme seule seconde langue, structure i18n mise en place dès la phase 1 pour éviter les refactorings.
- Thème sombre par défaut, thème clair en toggle, préférence persistée localement.

## Devise et multidevise

- La devise de base de l'app est l'EUR, configurable dans les paramètres.
- Chaque compte porte sa propre devise, chaque transaction est enregistrée dans la devise de son compte.
- Les agrégats du budget sont convertis vers la devise de base via des taux de change saisis manuellement et stockés localement, aucun appel à une API de taux en ligne.
- Le modèle de données intègre la devise dès la phase 1 même si l'usage réel reste mono-devise un moment.

## Architecture et pilotage IA

- Chaque mutation de l'état est une action nommée, typée et validée par un schéma Zod, regroupée dans un point d'entrée unique.
- L'interface manuelle appelle ces actions, et la réponse structurée d'un modèle IA, par exemple un tableau de commandes JSON, est validée par les mêmes schémas puis rejouée par le même point d'entrée.
- Conséquence : un changement manuel et un changement IA modifient exactement les mêmes données, sans dérive possible.
- En phase 5, un champ de saisie dans l'app acceptera une instruction, l'enverra à une API de modèle locale ou distant, et la réponse structurée mettra à jour l'état en une passe, la vue ne faisant que refléter l'état.

## Hors périmètre pour l'instant

- Cloud, comptes utilisateurs, synchronisation serveur, pointage bancaire avancé, outil d'estimation, fusion de budgets, wishlist "Je veux", photos de reçus.

## Exigences de qualité

- Code TypeScript strict, composants petits et testables, calculs du budget en fonctions pures testables.
- Montants stockés en centimes entiers, jamais en flottants.
- Changelog mis à jour à chaque étape livrée.
- Aucune ressource externe à l'exécution, polices et icônes embarquées localement.