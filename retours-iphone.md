# Retours de l'essai sur iPhone (décembre 2026)

Passe de l'utilisateur sur l'iPhone, depuis la préproduction, après la refonte visuelle. Les retours sont regroupés en tâches : **une tâche = une session**. Cocher la tâche ici quand elle est committée ; supprimer ce fichier quand tout est fait (il reste dans l'historique git), puis publier une version mineure sur demande.

Ordre conseillé : 1, 2, 3, puis le reste dans n'importe quel ordre.

## 1. Mode courses : l'écran remonte à la première coche après un changement de rayon — effort élevé

- [ ] Après « Changer de rayon », la première coche fait remonter l'écran ; il faut redéfiler. Pas à chaque fois : peut-être seulement quand le rayon vient d'être créé.

Pistes relevées (rien de vérifié) :

- La première coche dans un rayon neuf range **toute la catégorie** (`placeAndCheck`, `placementScope` → `"category"`) : plusieurs lignes quittent « À placer » d'un coup, la page raccourcit et le navigateur ramène le défilement à son maximum. Avec un rayon déjà connu, la catégorie a souvent déjà son rayon : une seule ligne part, d'où le « pas à chaque fois ».
- La bulle `shopping-move` vise le premier article d'un rayon enregistré : elle apparaît dès que la catégorie rangée laisse des lignes à prendre, et `Tip.tsx` fait `scrollIntoView` sur sa cible (même chose chaque fois que la cible disparaît puis revient).
- `layout="position"` (Motion) sur les lignes qui changent de bloc.

À faire : reproduire en 390×844 (Chromium et WebKit des E2E), trouver la cause, corriger, ajouter un test E2E si le saut se mesure (`scrollTop` avant et après la coche).

## 2. Règles de placement des rayons — effort élevé (arbitrage de règles)

- [ ] **Deux rayons « Nouveau rayon » avec des articles.** Cause probable : quand la catégorie de l'article coché a déjà son rayon (ou est une catégorie système), `placeAndCheck` ne crée qu'une exception pour l'article ; le rayon neuf ne reçoit pas de catégorie principale et reste sans nom (`isUntitledAisle`). Idem pour « Déplacer → Dans un nouveau rayon » pour cet article seulement. Décider comment ce rayon se nomme (catégorie secondaire qui donne le nom ? catégorie la plus présente ?), ou l'empêcher.
- [ ] **Corriger un article mal rangé change le parcours.** Un fruit déplacé hors d'un mauvais rayon a ouvert le rayon des fruits en tête du parcours, devenu le rayon en cours. Un déplacement de correction ne devrait toucher ni l'ordre des rayons ni le rayon en cours. Décider où va le nouveau rayon dans ce cas (en fin de parcours ? retour dans « À placer » pour être rangé à la coche ?).

Mettre à jour `docs/fonctionnalites.md` § 3 avec les règles retenues.

## 3. Suggestions de recherche : le toucher traverse — effort élevé (bug WebKit)

- [x] En tapant un article (barre d'ajout, ajout d'ingrédients d'une recette), toucher une proposition active souvent l'élément **derrière** la liste plutôt que la proposition.
- [x] Dans l'ajout d'ingrédients d'une recette, même problème, plus le **décalage du curseur sur iPhone** déjà rencontré (clavier ouvert).

Chercher le composant commun (`src/ui/SuggestionList.tsx`, `AddBar`, `IngredientSheet`) et corriger à un seul endroit ; E2E sur WebKit.

## 4. Mode courses : retouches visuelles — effort moyen

- [x] Le rayon en cours a le même fond que les autres : plus d'or pâle sous ses articles (la grande station or et la pastille suffisent). Vérifier partout l'état appuyé violet sur un fond or pâle (bulles d'aide, conseil de l'Aide…) : jamais violet sur or.
- [x] « Changer de rayon » : rendre le changement évident sans compter sur le son (téléphone en silencieux) ; l'utilisateur a touché plusieurs fois le bouton faute de voir l'effet.
- [x] Rapprocher la liste de la barre de progression : gagner quelques pixels, sans que le cadre des articles touche la ligne.

## 5. Messages (toasts) — effort moyen

- [x] Fond pâle selon le ton (succès, info, avertissement, erreur), bordure du même ton plus foncé ; plus de fond violet.
- [x] Retirer la croix de fermeture (le glissé vers le haut suffit) ; « Annuler » bien à droite du message, plus visible.

## 6. Recettes — effort moyen

- [x] En modification d'une recette : pas de boutons Dupliquer, Partager, Supprimer (réservés à la lecture).
- [x] ~~Sur la page d'une recette, un bouton pour ajouter une nouvelle recette.~~ Abandonné : pas utile.

## 7. Catalogue : articles — effort moyen

- [x] « Sardines fraîches », « Maquereaux frais » → sans « frais » (attention : « Sardines » et « Maquereaux » existent déjà, en conserve sans doute ; décider comment les distinguer).
- [x] « Soda à l'orange » trop précis : des articles génériques jus de fruits, sodas, sirops ; le parfum passe par les types.
- [x] Sacs poubelle : types 10 L et 20 L.
- [x] Produit pour laver le sol (à diluer) ; « Nettoyant ménager » ne parle pas avec l'icône du pulvérisateur.
- [x] Traductions anglaises et espagnoles, mots-clés.

## 8. Icônes dessinées — effort moyen

- [x] « Boisson au choix » : la bouteille de droite se fond dans le décor en clair, la colorer.
- [x] Lapin : une tête de lapin, comme la vache et la volaille, au lieu de l'icône de viande.
- [x] Liseré oublié lors de la refonte : lait de coco, moutarde, tabasco.

## 9. Pastille de saison — effort bas

- [x] En clair, pas de rond vert pâle quand la pastille n'est pas sur le fond de l'app (vert pâle sur violet pâle ne se voit pas).

## 10. Cacher des articles — effort moyen

Pas de suppression : on cache, et on peut ré-afficher.

- [x] Cacher un article, ou d'un coup tous les articles d'une catégorie (ex. Bébé).
- [x] Catalogue : une catégorie n'apparaît que si elle a au moins un article visible.
- [x] Recherche (barre d'ajout, ingrédients) : sans les articles cachés.
- [x] Ré-afficher : choisir où (fiche de l'article, de la catégorie, filtre « Cachés » dans la gestion des articles…).

Décidé :

- Un article caché déjà dans une liste ou une recette y reste.
- Seuls les articles se cachent. « Cacher la catégorie » n'est qu'un raccourci qui cache tous ses articles d'un coup ; une catégorie est dite masquée quand tous ses articles sont cachés (rien à stocker sur la catégorie).
- Un article créé (ou rattaché) dans une catégorie masquée n'est pas caché : on vient de l'ajouter. Un message d'avertissement dit que les autres articles de cette catégorie sont cachés.
- Un article caché qui revient (lien de partage, restauration d'une sauvegarde) est ré-affiché.

Mettre à jour `docs/fonctionnalites.md` § 7 et `docs/architecture.md` (données).
