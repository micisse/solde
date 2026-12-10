# Registre des décisions d'architecture

Chaque décision est numérotée, datée et motivée. Une décision peut être révisée plus tard, dans ce cas on la marque "Révisée par D-x" et on ajoute la nouvelle décision sans supprimer l'ancienne.

## D1 - Vite + React + TypeScript strict (2026-12-10)

Choix demandé par le développeur. Vite apporte un build rapide et un plugin PWA mature, TypeScript strict garantit la maintenabilité sur la durée du projet.

## D2 - Zustand pour l'état global (2026-12-10)

Zustand est léger, typé, se découpe en slices indépendantes et se persiste facilement. Redux Toolkit a été écarté car sa verbosité n'apporte rien à l'échelle du projet. L'état est découpé en slices : budget, catégories, transactions, comptes, préférences.

## D3 - Dexie sur IndexedDB pour la persistance (2026-12-10)

IndexedDB gère les volumes et prépare les futures photos de reçus, Dexie offre une API typée avec migrations versionnées. localforage a été écarté car plus simple mais moins adapté aux requêtes filtrées sur les transactions.

## D4 - Montants en centimes entiers (2026-12-10)

Jamais de flottants pour l'argent. Tous les montants sont stockés en centimes entiers et formatés à l'affichage via Intl.NumberFormat en fr-FR.

## D5 - Multidevise dès le départ (2026-12-10)

Chaque compte porte sa devise, chaque transaction est enregistrée dans la devise de son compte, le budget agrège vers la devise de base via des taux saisis manuellement et stockés localement. La devise de base est configurable, EUR par défaut. Aucun appel à une API de taux en ligne, cohérent avec le mode hors ligne.

## D6 - Budget à période libre (2026-12-10)

Un budget porte une date de début et une date de fin choisies librement, pas forcément calées sur une année civile. Plusieurs budgets coexistent dans l'historique, un seul est actif à la fois, les autres sont archivés.

## D7 - Point d'entrée unique des mutations (2026-12-10)

Toute modification de l'état est une action nommée, typée et validée par Zod. L'interface manuelle et les futures commandes IA passent par le même point d'entrée, ce qui garantit l'absence de dérive entre pilotage manuel et pilotage par modèle.

## D8 - PWA d'abord, Capacitor en phase 4 (2026-12-10)

La PWA installable couvre le besoin mobile initial sans coût de maintien. Capacitor est ajouté quand l'app est stable pour produire un APK versionné.

## D9 - Export/import JSON instantané (2026-12-10)

Un fichier JSON contient tout l'état avec un numéro de version de format, l'import valide via Zod et remplace l'état courant après confirmation, ce qui permet la restauration exacte après incident.

## D10 - Aucune ressource externe à l'exécution (2026-12-10)

Polices, icônes et toutes les dépendances sont embarquées localement au build, aucun appel CDN ni réseau à l'exécution, l'app fonctionne entièrement hors ligne.

## D11 - Thème sombre par défaut, FR puis EN (2026-12-10)

Le thème sombre reprend l'apparence de l'app d'origine utilisée depuis longtemps, avec toggle clair persisté. Langue française en v1, anglais comme seule seconde langue prévue, structure i18n en place dès la phase 1.

## D12 - Montant prévu des catégories : Option B avec double champ (2026-12-10)

Retenue l'option B validée par le développeur : le montant de référence est le montant mensuel, proratisé automatiquement vers la période du budget avec les mois partiels au prorata des jours (base 30,4375 jours par mois). Le formulaire expose un double champ, mensuel et total période, le dernier saisi remplissant l'autre, ce qui couvre aussi les catégories ponctuelles où l'on pense en total. Les deux valeurs sont stockées, budgetedMonthlyCents et budgetedAmountCents.

## D13 - Photos de reçus et étiquettes hors phases 1 à 3 (2026-12-10)

Demande confirmée pour le final, reportée en phase 6. Le modèle de données prévoit déjà un champ optionnel de pièce jointe pour éviter une migration cassante plus tard.

## D14 - Biome pour le lint et le formatage (2026-12-10)

Biome 2.6.9 repris de la config du projet stats_shuffle : indentation par tabs, largeur de ligne 110, guillemets doubles, tri des clés et des imports activé, règles d'a11y assouplies. Le domaine tailwind a été retiré car Solde n'utilise pas Tailwind. Scripts npm lint, format et check ajoutés.

## D15 - SCSS pour les styles (2026-12-10)

Les styles passent du CSS pur au SCSS avec des partials par domaine : _variables pour le thème, _base, _layout, _components et _pages. Le rendu reste identique, la structure facilite la maintenance quand de nouveaux écrans arrivent.

## D16 - Suppression douce des transactions (2026-12-10)

Supprimer une transaction ne l'efface pas, elle passe en corbeille avec l'attribut archived. La restauration ramène la transaction à la liste, la purge définitive n'existe que depuis la corbeille. Les budgets, catégories et comptes gardent leur archivage simple.

## D17 - Lucide comme banque d'icônes unique (2026-12-10)

Lucide retenu comme banque d'icônes unique pour toute l'app : style de traits cohérent, bibliothèque React tree-shakable donc embarquée entièrement dans le bundle au build, aucun appel réseau, conforme à D10. Les actions secondaires deviennent des boutons icônes compacts avec title et aria-label, la navigation basse affiche icône et petit libellé, l'accent reste le bleu existant.

## D18 - Charte visuelle et pattern de ligne (2026-12-10)

Charte posée sur les pages test Accueil et Transactions avant propagation : espacements réduits avec marge proche des bords, sous-titre concis sous chaque titre de page, icônes colorées selon le sens de la donnée, animations courtes 150 à 250 ms, scrollbar masquée avec fondu de fin de scroll. Le pattern de ligne de transaction inspiré de l'app d'origine : titre ellipsis sur une ligne, date avec heure, montant aligné sur le titre, solde après transaction en petit dessous, glisser gauche pour archiver avec popup de confirmation conditionnée au réglage confirmActions, menu ellipsis des actions masqué tant qu'une seule action existe, tabs de comptes en contexte avec réinitialisation des filtres au changement, page détails au clic. La propagation aux autres pages attend la validation de la charte.
