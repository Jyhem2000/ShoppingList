# Revue de code complète (fichier de travail, à effacer une fois terminée)

L'app est terminée pour le moment : pas de nouvelle fonctionnalité prévue. On relit tout le code en plusieurs passes, **une session par passe** (contexte vide, un commit par passe). Pour lancer une passe, taper par exemple « revue, passe 1 » : la session lit ce fichier, fait la passe, coche sa case et note ce qui reste.

Les correctifs pourront partir ensuite dans une version `patch` (ne publier que sur demande).

## Passes

- [x] **1. Bugs non vus** (effort élevé). D'abord `src/domain` et `src/db` : logique, apprentissage de l'ordre des rayons, clôture et réouverture, partage et import, sauvegarde et restauration, changement de langue et de région. Ensuite `src/features`. Chaque bug confirmé reçoit un test s'il est du type listé dans docs/qualite-et-publication.md (tests utiles).
- [x] **2. Factoriser et simplifier** (élevé) : code dupliqué entre écrans, composants à déplacer dans `src/ui` ou `src/common`, code mort, exports inutilisés, textes i18n que plus rien n'utilise.
- [x] **3. Optimiser** (élevé) : taille du bundle et découpage du code, temps de démarrage, requêtes Dexie (index, lectures en trop), rendus React inutiles.
- [x] **4. Expérience utilisateur** (élevé) : écran par écran dans l'aperçu à 390×844, dans les deux thèmes et les trois langues ; textes, retours visuels, cibles tactiles, cas vides et erreurs.
- [x] **5. Autres** (moyen) : accessibilité (libellés, contrastes, focus), dépendances obsolètes et `npm audit`, tests utiles qui manqueraient.

## Notes des passes

_(Chaque passe note ici ce qu'elle a trouvé et laissé de côté, pour les suivantes.)_

### Passe 1

Relu en détail : tout `src/db` et `src/domain` sauf `entry`, `search`, `quantity`, `markdown`, `slug` (déjà très testés, survolés) ; dans `src/features`, le mode courses, le bilan, la liste, la fiche ligne, l'import et la sauvegarde. Le reste de `src/features` (gestion, catalogue, recettes, réglages) n'a été que parcouru : la passe 4 le verra écran par écran.

Corrigé (avec test) :

- Une liste où il ne reste que des lignes « pas prises » n'affichait plus « C'est parti » (et ses catégories comptaient 0) : elles redeviennent à prendre au départ suivant (`countToBuy`). E2E « 4 bis ».
- Courses rouvertes plus de 3 heures après la dernière coche : « Tu as terminé tes courses de … ? » s'affichait aussitôt. La réouverture compte maintenant comme une activité (`reopenedAt`, `lastActivity`).
- Lien de partage trafiqué : l'abréviation et le groupe d'une unité, l'icône d'une catégorie n'étaient pas vérifiés, ni le signe du facteur ; une valeur d'un autre type pouvait casser la saisie après l'import.
- Ajout dans une ligne déjà cochée pendant les courses (fiche « déjà dans la liste », recette, liste ajoutée, import) : la ligne reste cochée (choix retenu), un toast d'avertissement long dit d'en reprendre (`warnInCart`) ; l'achat suit maintenant la quantité (`applyListMerge`).
- Annuler « Pas pris » recoche la ligne dans le rayon où elle avait été prise, plus dans son rayon habituel.
- « Annuler » une suppression de ligne cochée après la fin des courses et le début d'autres : la ligne revient à acheter, plus cochée sans achat.
- Supprimer une liste pendant ses courses les clôt sans date de fin : « Pas cette fois » n'est plus levé comme après de vraies courses.
- Fusion d'articles : l'article gardé ne figure plus dans sa propre liste « pas des doublons ».
- Une sauvegarde sans réglages est refusée à la lecture.

### Passe 2

Méthode : recherche outillée (exports utilisés hors de leur fichier via le service de langage TypeScript, clés i18n jamais lues, fichiers jamais importés, classes et blocs de lignes recopiés d'un fichier à l'autre), puis lecture des cas trouvés. Les règles de dossiers (`features` ↛ `features`, `common` ↛ `features`) sont respectées partout.

Fait :

- Code mort : textes `manage.backup.imported`, `recipes.yieldQuantity`, `recipes.yieldHint` (trois langues) ; type `Channel` ; `effectiveAisle` (ne servait qu'aux tests, qui passent par `aisleResolver`) ; `addArticle` et `addType` d'`useAddToList` (`addType` = `pick` avec `[type]`).
- `PendingAddSheets` (`src/common`) : « Déjà dans la liste » et « Créer … », recopiés dans Liste et Courses.
- `StartShoppingSheet` ne sert qu'à la Liste : déplacé dans `features/list`.
- `Intro` gagne `page` (sous le titre d'écran, px-5) : remplace les phrases d'intro recopiées (Sauvegarde, Licences, maquette, magasin).
- `RowButton` gagne `group` (icône d'une catégorie ou d'un rayon, à sa couleur) : cinq lignes recopiées dans les panneaux (fusion de rayon et de catégorie, placer une catégorie, changer de rayon, catégories non rattachées).
- `export` retiré des valeurs utilisées seulement dans leur fichier.

Laissé de côté :

- Types exportés mais lus seulement dans leur fichier : ils décrivent la signature des fonctions exportées, on les garde. `SCHEMA_V3`…`V7` gardés exportés comme `SCHEMA_V1` (historique du schéma).
- Pour la passe 4 (écarts visuels, pas des doublons) : icône des catégories en `size-6` dans Réglages → Catégories contre `size-5` ailleurs ; intro de « Faire le tour » en px-4 alors que les autres intros d'écran sont en px-5 ; note de Réglages → Sons (icône + texte) à part.
- Les mises en page répétées (`flex flex-col gap-4`…) ne sont pas des doublons à factoriser.

### Passe 3

Méthode : contenu de chaque fichier du build (modules et taille), puis ce que le démarrage charge avant le premier affichage ; lecture des hooks Dexie, de `useListData` et du mode courses.

Fait (JavaScript lu au démarrage : 1 078 ko → 952 ko, avant compression) :

- Textes : un fichier par langue, seul celui de la langue de l'app est chargé (`src/i18n/load.ts`, avant `start.tsx`). Les trois langues ensemble (`src/i18n/all.ts`) ne servent qu'aux données de départ et au changement de langue, chargés à la demande. Les tests unitaires chargent le français (`tests/unit/setup.ts`).
- Panneau « Mes listes » chargé à part, juste après le premier affichage de la liste : dnd-kit (100 ko) sort du démarrage.
- Les fichiers de `start.tsx` sont annoncés dans la page (`modulepreload`, plugin `preloadStart` de `vite.config.ts`) : le navigateur les lit pendant que `main.tsx` ouvre la base pour lire la langue, plutôt qu'après.

Vu, rien à changer :

- Dexie : chaque écran lit ses données une fois (`useListData`) et les passe aux panneaux ; les dérivées sont refaites table par table ; les lectures chaudes passent par des index (dernière session, achats des courses terminées, fin des dernières courses). Une coche ne relit que les lignes et les achats de la session.
- Pack d'icônes (920 ko, chargé à part) : arrondir les nombres des dessins ne gagne que 2 %.

Laissé de côté :

- Mode courses : chaque coche refait le rendu de toutes les lignes (pas de `memo` ; il faudrait des fonctions stables partout). Rien de lent constaté ; à revoir seulement si une longue liste rame sur le téléphone (passe 4).
- lz-string et le partage (30 ko) restent au démarrage : sur iPhone, `navigator.share` doit partir du toucher, sans attendre un chargement.

### Passe 4

Parcouru dans l'aperçu à 390×844, avec une liste de 14 articles et une recette : en français clair, Liste (et menu, fiche ligne, panneau des listes), Catalogue et catégorie, Recettes (vide, création, fiche), Réglages et toutes ses sous-pages, mode courses (premier rayon, rayon suivant, fin), bilan ; en sombre, Liste et Faire le tour (vide) ; en espagnol sombre, Liste, Réglages, départ des courses, mode courses, Catalogue.

Corrigé :

- Titre d'écran sur deux lignes avant d'être coupé (`PageTitle`) : le nom d'une recette en lecture n'apparaissait nulle part en entier (« Gratin dauphin… » à côté de « Modifier »). Vaut aussi pour un article, un magasin, une catégorie.
- « L'écran pourra se mettre en veille » ne s'affiche plus qu'une fois par lancement, plus à chaque recette ou mode courses ouverts.
- Réglages → Catégories : icônes à la taille des autres lignes (`RowButton group`).

Vu, rien à changer :

- Les intros de « Faire le tour » (px-4) sont alignées sur la grille d'articles en dessous, pas sur le titre : voulu. La note de Réglages → Sons (icône + texte) reste à part : seule de son genre.
- Erreurs `<path> d="MNaN…"` dans la console : seulement en développement après des rechargements à chaud, jamais dans l'app construite ni sur les écrans parcourus ensuite.

Pas vu (pour la passe 5 ou plus tard) : l'anglais en entier (plus court que l'espagnol, peu de risque), l'écran d'import, la fiche d'un magasin avec ses rayons, la fiche d'un article, l'écran d'installation, le mode courses sur une longue liste sur un vrai téléphone (voir passe 3).

### Passe 5

Méthode : contrastes des tokens calculés (texte, icônes, aplats, dans les deux thèmes) ; audit axe-core (outil installé à part, test Playwright temporaire effacé ensuite) sur 23 écrans × 2 thèmes, avec une liste, une recette, un magasin et le mode courses ; `npm outdated` et `npm audit` ; liste des tests utiles de docs/qualite-et-publication.md comparée aux tests. Puis, dans l'aperçu à 390×844, en anglais : préférences, magasin et ses rayons, articles, fiche d'un article (sombre et clair), mode courses, lien d'import illisible.

Corrigé :

- Puce choisie (`Chip` : thème, langue, types) en sombre : violet sur violet à 4,25:1, sous les 4,5 demandés ; le fond passe de 15 % à 10 % de violet (4,6:1).
- Mode courses : le nom du bouton de quantité commence par la quantité affichée (« 2 L, changer la quantité de Lait ») ; la lecture d'écran n'annonçait pas la quantité.
- Écran d'installation dans un `<main>` : il était hors de tout repère.
- Dépendances à jour dans leurs plages (`npm update`, navigateurs de Playwright 1.65.1 installés) : 12 alertes modérées → 4.

Vu, rien à changer :

- Contrastes : tous les textes ≥ 4,5:1 et les icônes ≥ 3:1 sur leurs fonds réels ; l'or n'est jamais du texte en clair. Langue de la page suivie, zoom permis, champs et cases tous nommés.
- Tests : chaque sujet de la liste des tests utiles a le sien ; rien ne manque.

Laissé de côté :

- `npm audit` : 4 alertes modérées (glob et minimatch, via `workbox-build` de `vite-plugin-pwa`) : outil de build seulement, rien dans l'app publiée, et aucun correctif sauf revenir à une ancienne version. Attendre une version de `vite-plugin-pwa`.
- TypeScript 7 (nouvelle version majeure) : pas adopté ; attendre que `typescript-eslint` le prenne en charge.
- Toujours pas vu sur un vrai téléphone : le mode courses sur une longue liste (passe 3).
