# ZouMaï Quest — raccordements des résultats

Les nouveaux raccordements utilisent le compte élève authentifié, par le moteur de suivi existant. Ils ne relisent pas les résultats stockés sur l'appareil pour créer des résultats individuels. Aucun résultat n'est créé par l'ouverture d'une page, l'affichage d'une correction ou les animations. Les anciens noms de suivi et résultats sont maintenus.

| Activité | Événement enregistré |
|---|---|
| Tables de multiplication | `Tables multiplication` : bilan des 20 calculs avant recopie. Appel séparé pour chaque calcul réel des tables 2 à 11 (réponse ou expiration réelle du délai, pas la recopie). Aucun enregistrement en prévisualisation. |
| M7 Nombres décimaux | `M7 <atelier> Niveau N` : série complète de 9, premières réponses correctes sans indice demandé (l'aide de base du niveau 1 est inhérente à ce niveau). |
| M8 Périmètres | `M8 Périmètres Entraînement` : 10 questions, premières réponses correctes sans aide; aucune donnée si l'élève a seulement affiché les 10 corrections. `M8 Périmètres Accessible` et `M8 Périmètres Difficile` : réponses aux 10 items, unités équivalentes conservées. |
| Résolution de problèmes | `Problèmes Famille N` : série complète de 5 problèmes, résultat numérique au premier essai sans aide. La phrase-réponse n'est pas notée par le programme. |
| Labo du hasard | `Labo du hasard <Vocabulaire, Dé, Roues, Tableau, Arbre>` : atelier terminé; premières réponses aux manipulations et calculs effectivement évalués. |
| G5 · CC | `G5 Groupes de la phrase`, `G5 Déplacer les CC`, `G5 Objet ou circonstance`, `G5 Lieu temps cause`, `G5 Nature du CC` : ateliers terminés; premières validations. Démonstration et trace écrite exclues. |
| G6 · Compléments d'objet | `G6 Verbe aimant`, `G6 COD COI`, `G6 Pronoms`, `G6 COD COI CC`, `G6 Défi niveau 1` et `2` : réponses des ateliers terminés. La première manipulation guidée n'est pas notée. |
| Lecture | `Lecture Enquêtes Compétence N`, `Lecture Premiers textes Compétence N`, `Lecture Textes experts Compétence N`, `Lecture Atelier N Étape N` : validation finale d'un texte/atelier, un point si réussi au premier essai sans indice ni lecture audio dans les modes concernés, justification comprise lorsqu'elle est demandée. Aucun import des carnets locaux. |
| Histoire | `Histoire H2 H3 XIXe` au terme des révisions; `Histoire H4 <activité>` à la première vérification complète du quiz; `Histoire H5 <activité>` pour les associations, classement, vrai/faux et la leçon à trous sans affichage préalable du texte complet; `Frise <repère>` sur la première réponse au mini-quiz de ce repère dans la page. |
| Géographie | `Géo 1 France PACA Vaucluse` : défi final de 5 questions. `Géo 2 Villes` et `Géo 2 Massifs` : défi cartographique terminé, sans indice. |
| Mystères du monde | `Mystères du monde <destination>` : quiz achevés dans l'index thématique, Norvège, Mongolie, Russie et Gizeh. La consultation du dossier, les globes de découverte et le visionnage ne valent pas une réussite. |
| Anglais | `Anglais Arcade Leçon N Jeu N` : série évaluée de l'arcade commune; `Anglais <Airport, Hotel, School, Drinks, Halloween, Nationalities, Train> Jeu N` : 5 items des pages jeux thématiques; `Anglais Numbers` : série de 10; `Anglais Breakfast <Images, Écoute, Dialogue>` : réponses sans erreur initiale; mémo et recettes guidées ne sont pas notés. |
| Sudoku | `Sudoku <Débutant, Confirmé, Expert>` : grille terminée, rapport des cases complétées d'emblée sans révélation par indice. Aucune entrée si la grille n'a été complétée qu'avec des indices. |
| Symétrie Pixel bonus | `Pixel symétrie Bonus N` : figure complète vérifiée; distingue première validation et réussite après reprise. Le jeu original en iframe demeure en suivi de visite seulement. |
| Le compte est bon | `Compte est bon <niveau>` : cible atteinte à partir des nombres proposés et sans avoir révélé le corrigé. |
| Maths à la corde | `Maths à la corde Entraînement` : fin des trois calculs solo, réussites au premier essai. Le duel local ne peut pas attribuer les réponses de chaque côté à un compte individuel. |

Les valeurs individuelles de réponse supérieures à 110 et la table de 1 ne sont actuellement pas représentables par l'API détaillée des tables. Elles ne sont ni recodées en faux délais ni importées; les erreurs restent comptées dans le bilan de série. Les deux joueurs d'un duel local ne sont pas confondus : seuls les jeux disposant d'une attribution vérifiée par joueur (par exemple l'intégration Arcade existante) peuvent attribuer leurs résultats individuels. Les jeux tiers en iframe ont besoin d'un retour de résultat authentifié; une visite ne remplace jamais ce retour.

## Régression

`python scripts/check-quest-raccordements.py --chromium /chemin/vers/chromium-headless-shell` utilise le site local, charge les vraies interfaces en 1250 et 390 px et intercepte les appels en mémoire. Aucun accès aux données élèves, aucun compte de production ouvert, aucun résultat transmis à Supabase. Vérifications ciblées : les bons bilans partent une fois, les erreurs et corrections ne sont pas transformées en réussites, les démonstrations non évaluées n'émettent rien. Les autres raccordements restent à valider exhaustivement dans le navigateur.
