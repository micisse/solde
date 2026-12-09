# Recueil d'idées et de réflexions

Brouillon libre pour tout ce qui peut servir à la conception. Les idées validées sont classées dans `docs/roadmap.md`, les rejets sont marqués comme tels sans être supprimés.

## Idées exprimées par l'utilisateur

- Budget avec période libre au choix, pas forcément annuelle : du 01/01/2026 au 31/12/2026 ou du 10/02/2026 au 31/05/2026, toute année.
- Un ou plusieurs budgets possibles, création libre.
- Catégories budgétées ou non, chacune pouvant avoir des sous-catégories budgétées ou non.
- Multidevise prévue dès le départ, usage réel en EUR d'abord.
- Export de données pour retrouver exactement l'app dans le même état qu'avant, ou lors de la dernière sauvegarde importée ou restaurée.
- Photos de reçus utiles au final, pas dans cette phase.
- Pilotage future par un humain classique et par une IA : instruction dans un champ, envoi via API, réponse structurée qui met à jour l'état et donc la vue en une passe, les manipulations manuelles touchant les mêmes données.
- Modèles locaux visés : LM Studio, Unsloth Desktop, Jan, ou API distante.
- Suivi de projet façon kanban dans le dossier docs.
- Ressources externes téléchargées en local, pas d'appel hors du projet, icônes incluses.
- Voir visuellement l'avancement après chaque étape, avec le changelog mis à jour.

## Idées issues de l'expérience de l'app d'origine

- Retirer ce qui est moins bien : trop d'options au démarrage, courbe d'apprentissage raide.
- Garder : jauge d'épargne, progressions par catégorie avec couleurs, solde après chaque opération sur les comptes, virements, filtres de période.

## Idées techniques à explorer

- Duplication d'un budget période précédente comme point de départ rapide.
- Rappels visuels quand une catégorie dépasse son prévu, badge sur la navigation.
- Journal des commandes appliquées, utile pour le débogage du pilotage IA.
- Tests des calculs du budget en fonctions pures, exécutés sans interface.

## Idées rejetées ou reportées

- Pointage bancaire avancé : non retenu, le statut payé simple suffit.
- Fusion de budgets : non retenu.
- Outil d'estimation : non retenu.
- Wishlist "Je veux" : reportée en phase 6, peu utile en beta.
- Cloud et comptes utilisateurs : hors périmètre, app responsable et locale.