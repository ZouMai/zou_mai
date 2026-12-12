# ZouMaï Quest : destinations et jeux d’anglais complémentaires

Cette liste remplace les indicateurs statiques de l’audit pour les pages modifiées ci-dessous. Elle ne modifie aucun résultat historique.

| Page | Identifiant stable de résultat | Événement déclencheur et calcul |
| --- | --- | --- |
| `ressources/mysteresdumonde/inde.html` | `Mystères du monde Inde` | Une fois les 5 réponses au quiz de révision validées. Score réel sur 5, sans compter le vrai/faux de discussion ni le globe. |
| `ressources/anglais/jeux.html` | `Anglais Flashcards N` | Après les 2 étapes évaluées, score = nombre de bonnes réponses sur deux fois le nombre de cartes. La découverte des cartes ne rapporte rien. Barème pondéré du classement public inchangé. |
| `ressources/anglais/at-the-airport/jeux.html` | `Anglais Airport Classique N` | À la fin des 5 questions réellement traitées. Seule la première réponse compte, et une question sautée exclut la série du suivi. Le vieux conflit global avec `window.top` a été retiré pour rendre la page jouable. |
| `ressources/anglais/ghost-castle.html` | `Anglais Ghost Castle Classique` | Victoire complète, avec nombre d’erreurs détectables ; c’est une résolution (1/1), pas un taux de réussite des commandes. |
| `ressources/anglais/ghost-castle-v2.html` | `Anglais Ghost Castle Parcours` | Une fois l’itinéraire terminé, nombre de positions résolues sans erreur sur le nombre de commandes demandées. |
| `ressources/anglais/zoomy-treasure-2026.html` | `Anglais Ghost Castle Carte N` | Une fois une carte terminée, nombre de positions résolues sans erreur sur le nombre de commandes demandées. Le même index erroné n’est compté qu’une fois. |

Le diaporama Amazonie (S4) et la version de projection Mongolie ne publient pas de score individuel : le clic de la personne qui pilote l’écran n’est pas une réponse d’élève. Les quiz autonomes correspondants restent dans le carnet des Mystères du monde. Le document Japon autonome redirige vers le carnet. Lire ou écouter une BD ne rapporte pas de score.

Test reproductible : `CHROMIUM=/chemin/vers/chromium python3 tests/quest-world.py`. Les clics et réponses sont réels dans le navigateur local, les émissions sont capturées en mémoire et toute connexion extérieure est bloquée. Aucun compte n’est utilisé.
