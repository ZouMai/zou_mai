# Laser Zoum

Une campagne principale, 36 circuits en six chapitres. Le rayon n’est montré qu’après le test : les élèves orientent librement les miroirs, puis observent le résultat pour corriger leur hypothèse. Aucun chronomètre ni limite bloquante. Les premiers puzzles demandent au moins deux changements d’orientation ; le dernier en exige neuf dans un 7 × 7.

| Grilles | Nouveauté |
| --- | --- |
| 1–6 | Continuité du rayon, rebonds. |
| 7–12 | Murs, générateur infranchissable, détours. |
| 13–18 | Deux faisceaux indépendants ; une cible doit recevoir exactement la couleur attendue. |
| 19–24 | Le miroir en Y transmet et dévie. |
| 25–30 | Deux faisceaux sur la cible : rouge + vert = jaune (addition de lumière). |
| 31–36 | Plusieurs conditions simultanées ; cristaux à ne pas éclairer à partir de la grille 34. |

La fusion est calculée à la cible, pas à l’intersection des trajectoires. Les règles ne modélisent pas les pertes de puissance ni la physique d’un véritable séparateur. Les lignes s’arrêtent sur les murs, autres générateurs et cibles. Les boucles sont dédupliquées par position, direction et couleur.

Le script de génération produit des grilles à solution unique selon le modèle. Le test Playwright vérifie toutes les orientations dans le moteur effectivement affiché, puis valide la campagne au travers des commandes du jeu. Il utilise un navigateur isolé, sans compte ni résultats d’élèves. Le suivi existant garde le libellé historique « Laser Lab ». Le nouveau parcours utilise une clé locale séparée. L’ancienne page et sa clé restent inchangées.

Sources : `tools/laser-zoum/generate.py` reproduit le catalogue à partir d’une graine fixe ; `tools/laser-zoum/game.html` est le gabarit d’interface ; `tools/laser-zoum/compile.py` assemble le fichier déployé. Aucun serveur supplémentaire.
