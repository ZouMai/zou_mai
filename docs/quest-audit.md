# ZouMaï Quest — audit de départ

Référence figée : [`f609821`](https://github.com/ZouMai/zou_mai/commit/f609821672f6da2e950861ba2f9b815c2a028904), avant les changements de reprise. Cet audit lit le code source et n’accède à aucune donnée élève. Il ne prouve pas qu’un résultat a été enregistré en production.

## Ce qui était déjà en place

- **208 fichiers HTML versionnés**, tous inventoriés : 149 pages d’activités élèves (y compris les pages mixtes avec cours et exercices), 19 pages de consultation/navigation, 14 archives, 8 pages RASED séparées, 7 supports enseignant ou administration, 6 pratiques libres sans barème commun, 4 prototypes/tests et 1 espace élève.
- **174 pages éligibles à l’injection** de `site-tracking.js`, déjà toutes raccordées au script à la date de départ. Le script est aussi présent dans 25 pages que le script d’injection exclut de toute nouvelle modification : 199 références physiques, dont 198 capables d’émettre une visite d’après le garde-fou de chemin. Une visite nécessite une session classe valide. Ce ne sont pas 198 exercices suivis.
- **49 pages avaient un émetteur de résultat individuel détecté** et le script de suivi. Elles comprennent 26 URL de dictées utilisant un seul moteur : les deux URL de la dictée 9 partagent le même numéro et la même clé d’acquis. **Une page de plus** appelle l’API Arcade séparée (`tables-battle-duo.html`), pas le résultat par activité. **99 pages d’activités élèves** n’avaient ni l’un ni l’autre dans l’état de départ. Chaque sous-activité n’est pas nécessairement couverte pour les 49 pages.
- Le classement public est appelé dans **11 pages** et ne prouve aucune remontée vers le compte classe : même pseudo ne veut pas dire même compte.
- Les **8 parcours** de Quest existaient déjà : Math’Dojo (12 entrées), Français’Dojo (8), Art’Dojo (8), Chrono’Dojo (2), Explorateur du monde (4), English Adventure (2), Logic’Dojo (9), ZouMaï Arcade (5). Les 50 cibles de la navigation renvoyaient à un fichier présent dans le dépôt. La présence d’un fichier n’établit ni la justesse de l’ancre, ni l’arrivée de résultats exploitables.

## Points de vigilance avant d’attribuer des récompenses

| Sujet | Constat et conséquence |
| --- | --- |
| Résultat vs consultation | Le musée émet des événements `Musee oeuvre …` au moment de la consultation et des lignes dérivées `Art Dojo expert …` / `Art Dojo parfait …` en plus du score réel. Les garder pour les acquis historiques, mais les distinguer d’un essai évalué pour les nouveaux critères de maîtrise et de régularité. |
| Résultat vs victoire seule | Maï en piste, Zouku, Tangram et Zoum tire les fils émettent une victoire. Leur taux issu de ces seuls événements n’est pas un taux de réussite par tentative. Matador sauvegarde des points sur 18, barème distinct du simple fait d’atteindre la cible. Les critères pédagogiques ne doivent pas mélanger ces données. |
| Séquences dynamiques | Les leçons de maths M9 à M35 peuvent partager une URL `jeu-maths-cm2.html?m=…`. Le serveur normalise le chemin ; conserver la leçon et le type d’exercice dans la clé (les anciennes sorties `Mathématiques M…` ne sont pas des clés `M…`). Dictées et anglais par thème : conserver le contexte du thème/mode et éviter de multiplier les résultats en changeant simplement d’écran. |
| Rétrocompatibilité | L’identifiant historique `Zouku niveau …` reste inchangé malgré le nouveau titre **Zoum, où es-tu ?**. `Robots de Mai` reste l’identifiant de Maï en piste. Ne pas renommer les historiques de score ou les clés existantes. |
| Compte et durée | Le résumé élève et le suivi enseignant lisaient au maximum les 800 événements les plus récents, **visites comprises** ; le détail des tables 1 500 lignes. Un affichage peut donc perdre de vue un acquis ancien sans que sa ligne ait été supprimée. Les paliers à moyenne cumulée peuvent aussi redescendre. Conserver définitivement les récompenses gagnées tout en laissant les indicateurs pédagogiques évoluer. |
| Tables | La page principale émettait une note de partie sans appel à `tableRecord` ; le compteur local du jeu et les lignes historiques par table sont différents. Ne pas déduire une maîtrise par table d’une note globale. |
| Vestiaire | Les trois cadres existants modifiaient l’apparence de l’avatar via l’interface seulement. Le personnage choisi (Zoum / Maï) est sauvegardé par le compte ; ce n’est pas le cas du cadre dans cette version. Réutiliser les avatars officiels. |
| Identifiants résultat | L’API accepte notes et maximum entiers, bornés à 100. Le champ `activity` accepte des lettres, nombres, espace, tiret ASCII et underscore. Une clé hors format pouvait devenir `null` tout en donnant un retour de succès ; protéger les nouvelles clés sans altérer rétroactivement les événements anciens. |
| Exclusions | Les prototypes, anciennes copies, pages d’impression/enseignant, activités libres sans score et le RASED ne doivent pas créer artificiellement des réussites. Revoir séparément les 24 pages exclues par la règle d’injection qui pourraient encore émettre une visite ; ne pas supprimer automatiquement leur historique. |

## Raccordements à contrôler, par famille

L’inventaire CSV est exhaustif au niveau fichier : filtrer « Activité élève » puis les colonnes de suivi vides pour obtenir la liste de travail exacte au commit de départ. Les tests fonctionnels doivent ensuite ouvrir la page avec une session isolée, aller au véritable écran final ou faire une véritable action évaluée, vérifier le retour de sauvegarde et contrôler un nouvel affichage. Un lien ouvert, un mode projection, une correction affichée ou une réponse copiée ne font pas un sans-faute.

1. **Mathématiques** : M7, M8, M3/M4/M5, atelier générique, problèmes, probabilités, jeux de numération ancien format et détail des calculs par table.
2. **Français** : G2 à G6, O1/O2/O3/O4/O5/O8/O10, lexique, lecture avec ses moteurs communs et fluence. La fluence est saisie ou observée, et non une correction automatique à assimiler à 100 %.
3. **Histoire et arts** : les défis H2 à H5, frise interactive (défi seulement), Bayeux et activités d’arts visuels, en séparant découverte, activité de création et quiz.
4. **Géographie** : G1/G2, puis le quiz ou la validation du globe de chaque destination des Mystères du monde. Le sommaire propose aussi des activités intégrées, mais certains contenus sont des supports de classe. Distinguer une première réponse d’une solution révélée.
5. **Anglais** : sept jeux thématiques, Breakfast, Numbers, English Arcade et les jeux plus anciens. Un classement public par pseudo ne peut pas être utilisé pour reconstruire les acquis d’un compte.
6. **Logique et arcade** : Sudoku, symétrie pixel, défis échecs (pas les parties libres), variantes du compte est bon, Maths à la corde et jeux supplémentaires. Fixer la différence entre « victoire », « essai terminé » et « réponse juste ».
7. **Hors parcours principaux** : activités CP, lecture et sons, EMC, archives ou versions doublons ; confirmer leur vocation et le barème réel avant raccordement, sans collecte de données RASED par défaut.

## Reproduire et interpréter

- `python3 scripts/audit-quest.py --revision f609821` : synthèse figée de départ.
- [Inventaire CSV du départ](quest-audit-inventaire-f609821.csv) : une ligne par page. Reproduction : `python3 scripts/audit-quest.py --revision f609821 --csv`.
- `python3 scripts/audit-quest.py` : nouveau diagnostic sur les fichiers actuels ; ajouter `--csv` pour consulter les sources et les iframes locales.
- `python3 raccorder-suivi.py --check` : actualiser le contrôle séparé d’injection du script de navigation.

Le script lit le HTML et les scripts locaux référencés, suit les modules importés via des chemins relatifs et repère les appels directs au suivi. Il ne simule aucun élève et n’interroge ni serveur de résultats, ni classement. Un émetteur détecté n’est pas une garantie que tous les parcours déclenchent un événement, qu’un script généré à l’exécution est couvert ou qu’une sauvegarde aboutit. Aucun script local référencé ne manquait au commit de départ selon ce contrôle.
