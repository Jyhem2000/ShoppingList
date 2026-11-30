# Revue de code complète (fichier de travail, à effacer une fois terminée)

L'app est terminée pour le moment : pas de nouvelle fonctionnalité prévue. On relit tout le code en plusieurs passes, **une session par passe** (contexte vide, un commit par passe). Pour lancer une passe, taper par exemple « revue, passe 1 » : la session lit ce fichier, fait la passe, coche sa case et note ce qui reste.

Les correctifs pourront partir ensuite dans une version `patch` (ne publier que sur demande).

## Passes

- [ ] **1. Bugs non vus** (effort élevé). D'abord `src/domain` et `src/db` : logique, apprentissage de l'ordre des rayons, clôture et réouverture, partage et import, sauvegarde et restauration, changement de langue et de région. Ensuite `src/features`. Chaque bug confirmé reçoit un test s'il est du type listé dans docs/qualite-et-publication.md (tests utiles).
- [ ] **2. Factoriser et simplifier** (élevé) : code dupliqué entre écrans, composants à déplacer dans `src/ui` ou `src/common`, code mort, exports inutilisés, textes i18n que plus rien n'utilise.
- [ ] **3. Optimiser** (élevé) : taille du bundle et découpage du code, temps de démarrage, requêtes Dexie (index, lectures en trop), rendus React inutiles.
- [ ] **4. Expérience utilisateur** (élevé) : écran par écran dans l'aperçu à 390×844, dans les deux thèmes et les trois langues ; textes, retours visuels, cibles tactiles, cas vides et erreurs.
- [ ] **5. Autres** (moyen) : accessibilité (libellés, contrastes, focus), dépendances obsolètes et `npm audit`, tests utiles qui manqueraient.

## Notes des passes

_(Chaque passe note ici ce qu'elle a trouvé et laissé de côté, pour les suivantes.)_
