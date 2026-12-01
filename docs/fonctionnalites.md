# Fonctionnalités

Ce que fait l'app et les règles qu'elle suit. L'interface, les textes exacts et les cas fins sont dans le code (`src/features`, `src/i18n/fr.ts`) et ses tests.

**Principes** : aucune donnée ne quitte le téléphone (pas de serveur, pas de compte), l'app marche hors ligne, tout est gratuit. Elle est faite pour Chrome sur iPhone (cible principale) et sur Android. L'app apprend au lieu de demander des réglages, mais tout reste modifiable : articles, catégories, rayons, magasins, unités, listes, recettes. Hors périmètre : prix et budget, comptes et synchronisation, photos, gestion des placards.

## 1. Les notions

- **Article** : un produit qu'on achète (« Pommes »). Il a une catégorie, une unité et une quantité par défaut (« Œufs × 6 », « Beurre 250 g »), des **types** facultatifs (Gala, Golden…), des **alias** (« coca » pour _Coca-Cola_, « chocolatine »), une icône, un favori, des mois de saison. Un article vendu au poids peut « se compter à la pièce » (pommes : « 3 pommes » → × 3). Les articles **génériques** (« Fruits au choix ») viennent en tête de leur catégorie et de leur rayon.
- **Identifiant, libellé, slug** : l'identifiant ne change jamais ; le libellé se renomme librement ; le **slug** (libellé normalisé : minuscules, sans accents ni ponctuation, tous alphabets gardés) détecte les doublons. Deux articles ne peuvent pas avoir le même slug, ni un libellé égal à l'alias d'un autre : l'app propose l'article existant, ou la fusion au renommage. La recherche utilise une clé plus tolérante (singulier approximatif selon la langue) qui ne sert jamais à l'unicité.
- **Catégorie** : le type d'un article, indépendant des magasins, volontairement fine (une quarantaine). « Autres » ne se supprime pas ; « Achats ponctuels » reçoit ce qu'on n'achète qu'une fois.
- **Magasin et rayons** : un rayon regroupe des catégories, propres à chaque magasin, dans l'ordre du parcours. Une catégorie peut être dans plusieurs rayons d'un magasin, dont un seul **principal**. Un article peut avoir une **exception** pour un magasin. Rayon d'un article : son exception, sinon le rayon principal de sa catégorie, sinon « **À placer** », le rayon spécial de chaque magasin. Un rayon sans nom prend un titre tiré de ses catégories principales : le nom court de la seule catégorie, ou le nom de leur famille commune, ou les deux plus achetées et le nombre des autres (« Pain · Café & thé +2 »). Aucun magasin n'existe au départ, ni aucun modèle de magasin : ils se construisent en faisant les courses.
- **Unité** : masse (base g), volume (base ml) ou autre (pièce, paquet, bouteille…), avec un **pas** pour les boutons − / +. Deux unités de même dimension (hors « autre ») se convertissent ; changer l'unité d'une ligne convertit la quantité. Les **unités de cuisine** (cuillère, pincée, verre, dl) ne s'achètent pas : elles servent aux recettes.
- **Simplification** : une quantité s'écrit dans la plus grande unité qui donne au moins 1 avec 3 décimales au plus (1200 g → 1,2 kg, avec « Annuler »), jamais pour une quantité par défaut. Les boutons − / + avancent d'un pas et changent d'unité en chemin (950 g → 1 kg → 1,5 kg), sans descendre sous l'unité de l'article.
- **Liste et lignes** : une liste n'appartient à aucun magasin. Elle a **une ligne par article et par choix de types** (« Pommes » et « Pommes · Golden » sont deux lignes ; aucun type = peu importe). Une ligne a une quantité, une unité, des types acceptés (« Gala ou Golden »), une note, un statut (à prendre, dans le caddie, pas pris) et son origine (« via Raclette »). Le libellé de l'article n'est jamais recopié dans la ligne.
- **Fusion des quantités** (ajout d'une quantité, d'une liste ou d'une recette à une ligne existante) : même unité → somme ; unités convertibles → somme puis simplification ; sinon, garder, remplacer ou mettre la seconde quantité en note.
- **Recette** : des ingrédients pour un **rendement** fixe (« 4 personnes », « 1 cake »). Un ingrédient peut être **facultatif** ou à **quantité fixe** (le pot de crème de la raclette, pour 4 comme pour 10). Une liste convient à ce qu'on rachète tel quel (« Apéro »), une recette à ce qui dépend du nombre de convives.

## 2. Remplir la liste

- **Barre d'ajout** (en bas de l'écran Liste) : recherche dès la première lettre dans les libellés et les alias, sans tenir compte des accents, de la casse ni du pluriel ; 5 suggestions classées par pertinence puis par fréquence d'achat ; `Entrée` ajoute la première et la barre se vide pour enchaîner. Après le nom d'un article, le début d'un de ses types propose « Pommes · Gala ».
- **Saisie naturelle**, en français, en anglais et en espagnol :

  | Saisie                                     | Résultat                   |
  | ------------------------------------------ | -------------------------- |
  | `3 tomates`, `tomates x3`                  | Tomates × 3                |
  | `500g farine`, `farine 500 g`              | Farine, 500 g              |
  | `1200 g boeuf`                             | Bœuf, 1,2 kg               |
  | `deux baguettes`, `une douzaine d'œufs`    | Baguette × 2, Œufs × 12    |
  | `pommes gala`, `pommes gala ou golden`     | Pommes, type(s) accepté(s) |
  | `2 baguettes, du beurre et 6 œufs`         | 3 lignes                   |
  | `2 tins of tomatoes and half a dozen eggs` | 2 lignes (anglais)         |
  | `2 latas de tomate y media docena`         | 2 lignes (espagnol)        |

  Les articles se séparent par `,` `;` « et » « puis », un retour à la ligne, une puce ou un point de fin de phrase, jamais à l'intérieur d'un nombre (`1,5 kg`) ni d'un nom connu. Un **nombre seul compte des objets** : des pièces ou des contenants selon l'unité de l'article, des pièces pour un article « qui se compte », sinon des portions de la quantité par défaut (« 2 beurres » → 500 g). Sans nombre, la quantité par défaut. Une unité de cuisine n'est lue dans une liste que devant « de » ou abrégée (« 1 verre de vin » ajoute 1 bouteille). Une liste à puces collée dans la barre y arrive en une ligne.

- **Unité selon l'usage** : sans unité tapée, un article prend l'unité qu'on achète le plus pour lui (à partir de 3 achats dans des courses terminées), avec la quantité la plus prise. Une unité ou une quantité choisie à la main dans la fiche article l'emporte (« Suivre mes achats » y revient).
- **Article déjà dans la liste** (mêmes types) : rien ne change d'office ; un panneau propose « Ajouter [quantité] », une autre sorte sur une ligne à part, ou « Ne rien faire » (par défaut). Pendant les courses, une ligne déjà dans le caddie qui reçoit plus (ce panneau, une recette, une liste ajoutée, un import) reste cochée : un message d'avertissement, affiché le temps de le lire, dit d'en reprendre.
- **Article inconnu** : « Créer … » ouvre une fiche rapide où la catégorie, l'unité et l'icône sont devinées par un dictionnaire de mots-clés (au pire « Autres » / pièce). « Juste cette fois » le range dans « Achats ponctuels ».
- **Catalogue** : recherche, favoris, habituels (à racheter d'abord, puis les plus achetés), filtre « De saison », grille des catégories puis des articles. Un toucher ajoute l'article ; s'il est déjà dans la liste, un panneau règle toutes ses lignes. Un appui long ouvre sa fiche.
- **Dictée** : le micro du clavier suffit ; dire « et » entre deux articles les sépare.
- **Coller une liste** (menu `⋯` de la liste) : un texte (SMS, note, recette du web) est lu ligne par ligne, nettoyé de sa mise en forme ; si des lignes ont une puce, seules celles-là comptent. Même aperçu qu'une liste reçue (§ 6).
- **Plusieurs listes** : créer, renommer, dupliquer, réordonner, supprimer ; « Compléter avec une liste » ajoute le contenu d'autres listes (« Base de la semaine » + « Apéro »), avec un aperçu à cocher et la fusion des quantités.
- **Rangement de la liste** : par catégorie, dans l'ordre du catalogue (« Autres » et « Achats ponctuels » en dernier). Toucher une ligne ouvre sa fiche (quantité, unité, types acceptés, note) ; la glisser à gauche la supprime, avec « Annuler ». « Vider la liste » existe, pas « Retirer les cochées » : c'est la fin des courses qui les retire.

## 3. Faire les courses

- **« C'est parti »** propose le dernier magasin de la liste, ou « Un autre magasin » à nommer ; sans magasin, seul son nom est demandé. Le mode courses groupe les lignes **par rayon**, dans l'ordre du parcours, avec de grandes lignes, une barre de progression et l'écran qui reste allumé.
- **Cocher** (toucher) : la ligne est barrée et glisse en fin de rayon ; un rayon terminé se replie. **Pas pris** (glisser) : la ligne reste dans la liste pour la prochaine fois, à prendre au prochain « C'est parti ». **Déplacer** (appui long) : vers un autre rayon, pour cet article seulement (exception) ou pour toute sa catégorie dans ce magasin (le rayon devient principal).
- **Le magasin se range en cochant** : ce qui n'a pas de rayon est dans « À placer », juste après le rayon en cours. Cocher un de ces articles le range dans le rayon en cours, et avec lui toute sa catégorie si elle n'avait pas de rayon. **« Rayon suivant »** ouvre un nouveau rayon après le rayon en cours : le rayon fini se replie, « À placer » ne bouge pas sous le doigt, et l'écran ne va au nouveau rayon que s'il est caché ; un rayon resté vide disparaît à la fin des courses. Le rayon en cours porte l'étiquette « Tu es ici ».
- **Ajouter en magasin** : un article dont le rayon est déjà passé va dans « À récupérer », en haut. Après l'ajout : « OK, à prendre », « Je l'ai déjà dans le caddie » (coché, et compté au bon rayon) ou « Il est dans un autre rayon… ».
- **Terminer les courses** : les lignes cochées quittent la liste pour l'historique, les autres restent ; bilan (achetés, pas pris, durée). C'est là que l'app apprend :
  - **ordre des rayons** : les rayons où l'on a coché prennent, entre leurs propres places, l'ordre des coches (rang médian de chaque rayon, pas l'heure : une pause ou un oubli repris à la fin ne déplace rien) ; les rayons non visités ne bougent pas. Désactivable par magasin (« Apprendre l'ordre de mes courses ») ;
  - **ordre des articles** dans chaque rayon, de la même façon ;
  - **habitudes** : fréquences d'achat, unité selon l'usage, articles à racheter.
- **Rouvrir les courses** : le jour même, tant qu'aucune nouvelle course n'a démarré sur la liste. Les achats reviennent cochés, et la clôture suivante remplace les calculs de la première (jamais comptés deux fois). Des courses restées ouvertes plus de 3 heures après la dernière coche (ou la réouverture) font demander « Terminer · Continuer » au retour dans l'app.

## 4. Ne rien oublier

- **« Rien oublié ? Faire le tour »** (au-dessus des lignes, dès que des habitudes sont connues) enchaîne deux étapes :
  - **À racheter** : les articles achetés au moins 3 fois dont le rythme dit qu'il est temps (au moins 90 % de l'intervalle médian écoulé), 5 au plus, les plus en retard d'abord. Un toucher ajoute ; « Pas cette fois » écarte l'article jusqu'aux prochaines courses terminées. Des achats à moins de 12 heures d'intervalle comptent pour un.
  - **Revue par catégorie** : un écran par catégorie avec ses habituels (favoris et articles achetés au moins 2 fois).
- **Saisons** : les fruits, légumes et herbes du catalogue ont leurs mois de saison, copiés dans l'article à sa création et modifiables dans sa fiche (calendrier des 12 mois). Une feuille verte marque ce qui est de saison ce mois-ci (pas un produit de toute l'année) ; le catalogue a un filtre « De saison ».
- **Région des saisons** (Réglages → Préférences), indépendante de la langue. Chaque région appartient à une zone : **tempérée** (France métropolitaine, Belgique, Luxembourg, Suisse, Royaume-Uni, Irlande), **méditerranéenne** (Sud-Est de la France, Espagne, Portugal, Italie) ou **hémisphère sud** (mois tempérés décalés de six mois). Au premier lancement, la région vient du fuseau horaire du téléphone, sinon du pays de sa langue, sinon la France métropolitaine (l'Espagne pour un téléphone en espagnol). Changer de zone recopie, après confirmation, les mois de la nouvelle zone dans les articles du catalogue qui ont une saison ; les articles créés à la main gardent les leurs.

## 5. Recettes

- Onglet Recettes : créer, modifier, dupliquer, supprimer. Une recette a un nom, une icône (dont six plats dessinés), un rendement, des ingrédients ajoutés avec la barre d'ajout (saisie naturelle, unités de cuisine comprises) et des étapes mises en forme (gras, titres, listes) sans Markdown visible. Sa fiche garde l'écran allumé.
- **Ajouter à une liste** : choisir la liste et la quantité voulue (« Pour combien de personnes ? », « Combien de cakes ? »). Les quantités non fixes deviennent `quantité × demandé ÷ rendement`, arrondies au pas supérieur de la plus petite unité de leur dimension, puis simplifiées (4 → 6 personnes : 2 oignons → 3, 500 g de farine → 750 g). Aperçu à cocher (les facultatifs décochés), puis fusion avec la liste. Un ingrédient en unité de cuisine ajoute la quantité habituelle de l'article, la quantité de la recette en note. Rien de ce qui arrive ensuite aux lignes ne touche la recette.

## 6. Partage

Entre iPhone et Android, dans les deux sens, sans serveur : un message lisible (une puce par article) suivi d'un **lien d'import** qui porte les données compressées. Seules les lignes à acheter partent, sans magasin.

- **Envoyer** : `⋯` → « Partager la liste » (ou, sur une recette, « Partager la recette ») ouvre la feuille de partage du téléphone.
- **Recevoir** : sur Android, toucher le lien ouvre souvent l'app. Sur iPhone, un lien s'ouvre dans le navigateur, qui n'a pas les données de l'app installée : on copie le message, puis dans l'app `⋯` → « Coller une liste » (ou Recettes → `⋯` → « Coller une recette »).
- **Reconnaître les articles** : un article du catalogue voyage par sa clé, et se retrouve quelle que soit la langue de chacun. Sinon : même slug, alias croisés, puis le catalogue sert de dictionnaire (toutes langues), puis une ressemblance à confirmer. Pour un article non reconnu, l'aperçu propose des candidats (même icône et même catégorie, puis même icône, puis même catégorie) : « C'est celui-là » mémorise le libellé reçu en alias ; « Créer » (libellé modifiable) le crée, par défaut « juste cette fois ». Les types acceptés d'un article du catalogue sont traduits.
- **Aperçu** : « À vérifier » puis « Reconnus », chaque ligne à cocher, vers une nouvelle liste ou une liste existante (quantités fusionnées). Une recette reçue est créée sous un nom libre (« Raclette (2) »), jamais remplacée.

## 7. Gérer ses données

- **Articles** (Réglages → Mes données) : recherche, filtre par catégorie, fiche complète, suppression (l'app dit où l'article est utilisé), **fusion** (le second devient un alias du premier). Section « Doublons probables » : même icône, même catégorie, libellés proches ou alias commun ; « Ce ne sont pas des doublons » est mémorisé.
- **Catégories** : nom, nom court (titre des rayons), icône et couleur ; suppression avec réaffectation des articles ; fusion.
- **Magasins et rayons** : créer (vide ou copie d'un autre), renommer, supprimer (jamais pendant des courses). Rayons : nom et repère facultatifs (« au fond du magasin »), icône, couleur, ordre par glisser-déposer, catégories principales ou secondaires, fusion, suppression (ses catégories vont dans « À placer » ou un rayon secondaire). Sections « Catégories non rattachées » et « Exceptions ».
- **Unités** : créer, renommer, dimension, facteur, pas ; suppression avec une unité de remplacement.
- **Icônes** : chaque article a une icône dessinée pour l'app ; un sélecteur permet d'en choisir une autre, ou un monogramme.

## 8. Réglages, sauvegarde et mises à jour

- **Préférences du téléphone** (hors sauvegarde) : sons (général et un par son, avec écoute ; coupés par le mode silencieux de l'iPhone), écran allumé (mode courses et fiche d'une recette), thème (automatique, sombre, clair). **Préférences des données** : langue et région des saisons.
- **Langues** : français, anglais britannique et espagnol d'Espagne (mots américains et d'Amérique latine en alias). Au premier lancement, la langue du téléphone. Changer de langue redémarre l'app et renomme, après confirmation, ce qui vient du catalogue et n'a jamais été renommé (articles, catégories, unités, noms donnés par l'app) ; le reste garde son nom.
- **Sauvegarde** : exporter un fichier `.json` ou copier les données en texte ; importer un fichier ou coller le texte, en **remplacement** après confirmation (pas de fusion). **Copies automatiques** : une par jour et une avant chaque remplacement, 7 gardées, à restaurer en cas de fausse manipulation ; elles disparaissent avec l'app, d'où l'export pour changer de téléphone.
- **Installation** : dans le navigateur, un écran explique comment installer l'app (indispensable sur iPhone, où l'app installée a son propre stockage) ; bouton « Installer » sur Android. Le stockage persistant est demandé sans rien afficher.
- **Mises à jour** : un bandeau « Version X disponible — Mettre à jour », jamais en mode courses, puis « Quoi de neuf ». Les nouveaux articles du catalogue arrivent avec les mises à jour, sans toucher ce que l'utilisateur a modifié ou supprimé. Réglages → À propos : version, recherche de mise à jour, nouveautés, licences.
- **Premier usage** : après l'écran d'installation (ou directement dans l'app installée), un **accueil** de trois cartes (saisie naturelle, le magasin appris en cochant, les données restent sur le téléphone), à faire glisser ou « Suivant », puis une **visite de l'écran Liste** à lire (barre d'ajout, Catalogue, listes, recettes, départ en courses), une bulle par élément éclairé, « Suivant » ou « Passer ». « Passer » sur l'accueil saute aussi la visite. Ni l'un ni l'autre à l'ouverture d'un lien d'import. En mode courses, trois **bulles d'aide** au moment où elles servent (première course, « Rayon suivant », premier bilan), fermées par « OK ». Chacune n'est montrée qu'une fois (préférence du téléphone).
- **Aide** : mode d'emploi (remplir la liste, courses, terminer et rouvrir, recettes, partage, ce que l'app règle seule, données), et le conseil de suivre son parcours habituel en cochant au moment où l'on prend l'article. « Revoir le tutoriel » ramène l'accueil tout de suite, puis la visite et les bulles.
