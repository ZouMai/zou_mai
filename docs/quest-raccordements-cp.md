# ZouMaï Quest · ateliers CP / RASED

Les ateliers sont publics et autonomes. Le suivi facultatif ci-dessous ne fonctionne qu’avec une session élève déjà active dans le moteur existant. Il envoie uniquement un identifiant d’activité stable, un score, le maximum et le nombre d’erreurs du premier essai. Aucun mot saisi ou prononcé, aucun son ni aucun indice concernant un accompagnement RASED n’est envoyé par ces raccordements.

| Page | Résultat suivi | Identifiant |
| --- | --- | --- |
| `cp-encodage.html` | Premier essai non vide, une fois par mot présenté ; les recopies de la correction ne comptent pas. | `Lecture CP Encodage Mode N` |
| `cp-apprendre-encodage.html` | Les quatre tâches vérifiables au terme d’un mot (son, construction, complétion, écriture), en distinguant les premiers essais justes. « J’ai écouté » ne donne aucun point. | `Lecture CP Encodage accompagné` |
| `cp-jentends-je-choisis.html` | Premier choix, ou première combinaison complète pour les syllabes ; les essais supplémentaires ne gonflent pas le score. | `Lecture CP Écoute Niveau N`, `Lecture CP Écoute Sons proches` |
| `cp-laboratoire-sons.html` | Une résolution par item dans chacun des cinq ateliers à solution, avec distinction du premier essai et des corrections. | `Lecture CP Laboratoire Atelier N` |

La machine à mots reste une exploration libre. `cp-lecture-syllabique.html` et `cp-fluence.html` ne remontent aucun score Quest, car une reconnaissance vocale n’est pas une mesure fiable de la lecture en classe. Pas de modification des pages qui utilisent le microphone, ni des autres ressources RASED.

Test de gestes côté navigateur : `CHROMIUM=/chemin/vers/chromium python tests/quest-cp.py`. Les appels sont observés localement, avec le réseau bloqué, sans compte ni résultats ajoutés au site.
