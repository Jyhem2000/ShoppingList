# Architecture

Comment l'app est construite, où regarder dans le code, et les choix qui ne se devinent pas en le lisant. Le fonctionnel est dans [fonctionnalites.md](fonctionnalites.md), les tests et la publication dans [qualite-et-publication.md](qualite-et-publication.md).

## 1. Principes

- **Application web statique** installable (PWA), entièrement hors ligne. Les données sont dans le navigateur (IndexedDB) et ne partent jamais vers le serveur, qui ne sert qu'à livrer les nouvelles versions.
- **100 % gratuit** : bibliothèques libres, fonctionnalités natives du navigateur, hébergement gratuit.
- **Logique métier en fonctions pures** dans `src/domain/`, sans React ni Dexie, testées seules. Seule exception : la langue de l'app, posée au démarrage et lue par `appLanguage()` (saisie, clés de recherche, tri, nombres, pluriels) plutôt que passée partout ; les tests la changent par `setAppLanguage`.
- **Aucune donnée dérivée stockée** (fréquences, « dans la liste », rythmes : tout se calcule) ; le libellé d'un article n'est jamais recopié (lignes, ingrédients et achats pointent vers son `id`). Identifiants : `crypto.randomUUID()`.

## 2. Stack

Vite · React 19 · TypeScript strict · Tailwind CSS v4 · shadcn/ui (Radix, Vaul pour les panneaux) · React Router 8 en `createHashRouter` (aucune configuration serveur) · Dexie + `dexie-react-hooks` (`useLiveQuery`) · Motion (animations, gestes) · dnd-kit (réordonner, chargé à part) · lucide-react · TipTap (étapes de recette, chargé seulement à la modification) · lz-string (lien de partage) · vite-plugin-pwa (Workbox) · police Plus Jakarta Sans embarquée · Vitest · Playwright · ESLint (typescript-eslint strict avec les types) · Prettier. Node : `.node-version` (seule source). La recherche est maison (`src/domain/search.ts`) : 500 articles n'ont pas besoin de bibliothèque.

## 3. Où regarder

| Dossier                          | Contenu                                                                                                                                                                                                     |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/domain/`                    | Fonctions pures. Types de données : `model.ts`. Un fichier par sujet : `search`, `entry` (saisie), `aisles`, `shopping` (apprentissage), `quantity`, `recipes`, `share`, `suggestions`, `season`, `usage`…  |
| `src/db/`                        | Schéma Dexie (`database.ts`), accès aux données et transactions par sujet, premier lancement (`seed.ts`), mise à jour du catalogue (`catalogUpdate.ts`), sauvegarde et copies (`backup.ts`, `copies.ts`)    |
| `src/data/`                      | Catalogue de départ (§ 6)                                                                                                                                                                                   |
| `src/features/<fonctionnalité>/` | Les écrans : `list`, `shopping`, `catalog`, `recipes`, `suggestions` (faire le tour), `share` (aperçu d'import), `manage` (articles, catégories, magasins, unités), `settings`, `dev` (maquette `#/dev/ui`) |
| `src/common/`                    | Modules propres à l'app partagés entre écrans : données d'une liste (`useListData`), ajout à une liste, barre d'ajout, grille d'articles, message de partage…                                               |
| `src/ui/`                        | Composants génériques : le design system (§ 8)                                                                                                                                                              |
| `src/app/`                       | Démarrage (`main.tsx` puis `start.tsx`), routes, onglets, thème, préférences de l'appareil, mise à jour PWA, aide du premier usage                                                                          |
| `src/platform/`                  | Fonctionnalités du navigateur : installation, écran allumé, partage, presse-papiers, hauteur d'écran iOS, fuseau et langues                                                                                 |
| `src/i18n/`                      | Tous les textes : `fr.ts` ; `en.ts` et `es.ts` ont son type (`Texts`), aucun texte ne peut manquer ; nouveautés de chaque version (`releaseNotes`)                                                          |
| `src/icons/`, `src/feedback/`    | Icônes (§ 8) ; sons, seul endroit qui touche à Web Audio                                                                                                                                                    |

Règles d'import, vérifiées par ESLint : un dossier de `src/features` n'importe jamais un autre ; `src/common` n'importe jamais `src/features` ; seul `src/app` importe les écrans.

## 4. iPhone et navigateur

Sur iPhone, tous les navigateurs et l'app installée tournent dans **WebKit** : ses limites s'appliquent même dans Chrome. Une fonctionnalité **essentielle** doit marcher sur iPhone et Android ; une fonctionnalité **de confort** sur au moins un des deux, détectée avant usage, sans erreur ailleurs.

| Fonctionnalité                | Usage                             | iPhone                                | Android | Rôle      |
| ----------------------------- | --------------------------------- | ------------------------------------- | ------- | --------- |
| IndexedDB, Service Worker     | Données, hors ligne               | ✅                                    | ✅      | Essentiel |
| Screen Wake Lock              | Écran allumé                      | ✅ (app installée : iOS 18.4+)        | ✅      | Essentiel |
| Web Share, Clipboard          | Partage, sauvegarde, collage      | ✅ (presse-papiers sur geste)         | ✅      | Essentiel |
| Web Audio, Audio Session      | Sons, mode silencieux (`ambient`) | ✅ (après un geste ; session iOS 17+) | sons    | Confort   |
| `navigator.storage.persist()` | Limiter l'effacement              | ✅                                    | ✅      | Confort   |
| `beforeinstallprompt`         | Bouton « Installer »              | ❌                                    | ✅      | Confort   |

Écartés : la vibration (absente sur iPhone) et la reconnaissance vocale du navigateur (le micro du clavier fait mieux partout).

Pièges de l'iPhone :

- **Stockage séparé** : l'app installée ne voit pas les données du navigateur (d'où l'écran d'installation avant toute saisie, et le collage d'un lien partagé). Les copies automatiques vivent dans le même stockage : seul l'export protège d'un effacement.
- **Hauteur au lancement** : l'app installée démarre avec une zone d'affichage trop courte de la hauteur de la barre d'état, jusqu'au premier défilement. Tant que c'est le cas, le cadre de l'app est posé en position absolue à la hauteur de l'écran, puis redevient fixe une fois la zone corrigée, et seulement quand aucun champ n'a le focus (`src/platform/viewport.ts`). Les panneaux sont posés dans le cadre, pas dans la page. La page ne rebondit pas (`overscroll-behavior: none`), sinon l'appui suivant sur les onglets est ignoré.
- **Son** : le moteur audio peut rester bloqué après un passage en arrière-plan ; il est fermé quand l'app est masquée et recréé au son suivant.
- **Barre d'état** : `black-translucent`, style lu seulement au lancement ; le thème est posé avant l'affichage par un script de `index.html`.

Chaque adresse (production, préproduction) est une app distincte, avec ses propres données.

## 5. Données

- Types dans `src/domain/model.ts`, tables et index dans `src/db/database.ts`. La version du schéma est indépendante de celle de l'app : elle n'augmente que si une table ou un index change (`version(n)` déclarée, les anciennes gardées). Un champ sans index s'ajoute sans nouvelle version.
- **Pas de migration de données tant que l'app n'a pas d'autres utilisateurs** : un changement incompatible se règle en effaçant les données ou en réinstallant. Ensuite, chaque évolution aura sa fonction `upgrade` et son test.
- **Invariants** vérifiés par la couche `src/db` : dans un magasin, une catégorie a au plus un rayon principal ; une liste a une ligne par article et par choix de types (hors lignes archivées).
- **Courses** : une session garde, à la clôture, un instantané de l'ordre des rayons et des articles (`learningSnapshot`) pour pouvoir rouvrir ; les lignes achetées sont archivées (`closedInSessionId`) puis supprimées au démarrage des courses suivantes ; les achats (`purchases`) restent pour l'historique.
- **Réglages** (`Settings`, dans la base et la sauvegarde) : langue, région, version du catalogue, liste courante, suggestions écartées. **Préférences de l'appareil** (sons, écran allumé, thème, aide du premier usage déjà vue) : `localStorage` (`src/app/preferences.ts`), hors sauvegarde.
- **Sauvegarde** : un fichier JSON de toutes les tables ; l'import remplace tout en une transaction, après une copie automatique. Les copies (`copies`, `copyBackups`) sont hors du fichier.
- **Langue** : un réglage des données, car les noms copiés du catalogue sont dans cette langue. `main.tsx` la lit, puis charge les textes de cette langue seule (`src/i18n/load.ts`, un fichier par langue) avant le reste de l'app (les textes se lisent au chargement des modules) ; les fichiers du démarrage (`start.tsx` et ses imports) sont annoncés dans la page (`modulepreload`, `vite.config.ts`) pour être lus pendant l'ouverture de la base. Toutes les langues à la fois (`src/i18n/all.ts`) : seulement dans des modules chargés à la demande (données de départ, changement de langue). `changeLanguage` (`src/db/language.ts`, logique dans `src/domain/languageChange.ts`) renomme en une transaction ce dont le nom est encore celui du catalogue dans l'ancienne langue, puis recharge l'app.

## 6. Catalogue de départ

- `src/data/` : `catalog.json` (483 articles), `categories.json`, `families.json`, `units.json`, `keywords.json`. Chaque entrée a une **clé** sans langue, figée pour toujours (un slug français, jamais affiché), et ses textes par langue (`fr`, `en`, `es`). Les **types** ont le même nombre et le même ordre dans chaque langue : le type à la même place est sa traduction (changement de langue, partage). Les tests vérifient ces règles.
- Copié dans la base au premier lancement (`buildInitialData`), puis ce sont les données de l'utilisateur. Le catalogue reste embarqué : dictionnaire des imports, source des nouveautés.
- **Règles d'écriture** : l'unité par défaut est ce qu'on compte devant le rayon (pièce quand la taille des lots varie, le contenant s'il est toujours le même, le poids pour le vrac et la coupe, toujours avec une quantité par défaut) ; libellé au pluriel pour ce qui se compte ; une variété est un **type**, pas un article ; les alias ne répètent jamais un simple pluriel ; `countable` pour ce qui se vend au poids mais se compte ; `generic` pour « … au choix ».
- **Saisons** : `season` donne les mois par zone écrite (`temperate`, `mediterranean`) ; une région se rattache à une zone et l'hémisphère sud décale la zone tempérée de six mois (`src/domain/season.ts`). Une région d'un climat connu ne demande aucune donnée.
- **Dictionnaire de mots-clés** (`keywords.json`) : pour un article créé à la main, catégorie, unité et icône d'après les mots du slug, première règle trouvée.
- **Mise à jour sans réinstaller** : `CATALOG_VERSION` (`src/data/catalogVersion.ts`) est comparée à `Settings.catalogVersion` au lancement. Ce qui porte un `since` plus récent est ajouté s'il n'existe pas déjà ; rien de ce que l'utilisateur a créé, modifié ou supprimé n'est touché. Une correction d'un article existant passe par `catalogFixes` (`src/data/catalog.ts`) et ne s'applique qu'à un article jamais modifié. **Toute donnée nouvelle qui doit atteindre les installations existantes passe par là** (comme les mois de saison, `SEASONS_SINCE`) ; chaque enrichissement augmente `CATALOG_VERSION`.

## 7. Algorithmes clés

- **Recherche** (`search.ts`) : clé de recherche = slug + singulier approximatif selon la langue (`s`/`x` final en français ; `s`, `e`, `y` → `i` en anglais ; `s`, `e`, `z` → `c` en espagnol). Score : début du libellé > début d'un mot > alias > libellé suivi d'un type > contient > une faute de frappe. Avec des accents tapés, les libellés qui les portent passent devant (`accentKey`).
- **Saisie** (`parseEntry`, `entry.ts`) : découpe en segments, retire les mots de liaison de la langue, lit quantité (chiffres, nombres en lettres jusqu'à vingt, douzaines) et unité (celles de l'utilisateur). La résolution cherche ensuite l'article sur des préfixes de plus en plus courts et lit les mots restants comme des types. `entryAmount` calcule la quantité selon l'article trouvé.
- **Rangement** : `aisleResolver` (exception → rayon principal → « À placer ») ; `groupListForStore` trie les rayons par `position` et les lignes par statut, génériques, ordre appris, puis nom ; la liste hors courses est groupée par catégorie (`groupListByCategory`).
- **Apprentissage** (`shopping.ts`, appliqué par `closeSession`) : les achats sont numérotés dans l'ordre des coches ; chaque rayon visité prend le rang médian de ses achats, et les rayons visités se répartissent entre leurs propres positions dans cet ordre. Pas de moyenne avec l'ancien ordre : elle tirerait les rayons visités vers les extrémités alors que la course ne dit rien de leur place par rapport aux rayons non visités. Même principe pour les articles (`Store.articleOrder`). Un ordre déplacé à la main répartit les positions sur [0, 1].
- **Habitudes** (`history.ts`, `occasions.ts`, `suggestions.ts`, `usage.ts`) : calculées à chaque lecture depuis les achats des courses terminées ; des achats à moins de 12 h comptent pour une occasion. À racheter : au moins 3 occasions, `maintenant − dernier ≥ 0,9 × intervalle médian`. Unité selon l'usage : `withUsualAmount` remplace l'unité et la quantité par défaut à l'ajout, sauf choix fait dans la fiche (`defaultUnitChosen`).
- **Quantités** (`quantity.ts`) : `convert`, `simplify`, `mergeQuantity`, `stepAmount` (appliqué en base dans une transaction depuis la valeur enregistrée, pour ne perdre aucun appui rapproché), `scaleRecipe` (calcul dans la plus petite unité, arrondi au pas supérieur, puis simplification).
- **Partage** (`src/domain/share.ts`, `src/db/share.ts`) : JSON aux noms courts (`{ v: 1, type, l, n, i: [{ k?, n?, a?, q, u, t?, o?, op?, fx? }], c?, u? }`, plus `y`, `ic`, `s` pour une recette), compressé par lz-string dans le fragment de l'adresse (`#/import?d=…`, jamais envoyé au serveur). Un article du catalogue ne voyage que par sa clé (et son nom s'il a été renommé) ; un article créé à la main est décrit en entier. `findShared` retrouve le lien dans n'importe quel texte ; `resolveImport` applique l'ordre clé → slug → alias croisés → dictionnaire du catalogue → recherche floue, puis `suggestCandidates`. Deux articles du catalogue de clés différentes ne sont jamais proposés l'un pour l'autre.

## 8. Apparence

- **Tokens** de couleur dans `src/styles/index.css`, redéfinis pour le thème clair (`:root[data-theme="light"]`). Jamais de couleur écrite en dur.
- **Deux couleurs** : violet (`--primary`) pour ce qui s'actionne, les titres d'écran et les repères rares (onglet actif, quantités, chevrons) ; or (`--gold`) pour les aplats (« Terminer », progression, pastilles) et, en sombre, la coche du choix retenu. Une icône dans un bouton avec texte prend la couleur du texte ; un bouton fait d'une icône seule est violet. Fonds neutres ; palette douce par catégorie et rayon (`src/ui/palette.ts`). Contraste visé : WCAG AA dans les deux thèmes.
- **Composants partagés** (`src/ui`) : tout élément générique présent à deux endroits est un composant, et un changement de style se fait dans le composant. La maquette `#/dev/ui` (hors production) montre composants et icônes.
- **Icônes** : Lucide pour l'interface, les catégories et les rayons ; **une icône dessinée par article** (`src/icons/drawn/<clé>.svg`, grille 32 × 32, style plat), réunies au build dans un pack chargé à la demande (`packData.ts`, `scripts/iconSvg.ts`) ; plats des recettes dans `src/icons/dishes/`. Un même dessin sert à 5 articles au plus (variante recolorée ou dessin propre au-delà). Sans icône : icône devinée par mots-clés, puis icône de la catégorie, puis monogramme. Règles de dessin : fidèle au produit, sobre (un seul produit, aucun accessoire), un filet sombre détoure l'objet de devant, rien ne dépasse du cadre.
- **Animations** par Motion, toujours présentes sauf si le téléphone demande de les réduire (`<MotionConfig reducedMotion="user">`, `motion-safe:` en CSS). Sous le WebKit des tests, une animation d'opacité ou de translation peut ne jamais finir : rien ne doit attendre la fin d'une sortie animée.
- **Sons** : Kenney Interface Sounds (CC0, `public/sounds/`), à volume bas, joués par `src/feedback/` (ajout, coche, rayon terminé, courses terminées, suppression, action impossible).
- **Icône de l'app** : `public/logo.svg` ; `npm run icons` en tire toutes les tailles (`pwa-assets.config.ts`).

## 9. Mises à jour de l'app

Le service worker précache toute l'app (code, police, pack d'icônes, sons). À l'ouverture, au retour au premier plan et toutes les heures, le navigateur vérifie si le service worker a changé (empreintes des fichiers, pas le numéro de version), avec un délai maximal de 10 s. Une nouvelle version se télécharge en arrière-plan, puis l'app propose de recharger (mode `prompt`), jamais en mode courses ; après rechargement, « Quoi de neuf » compare avec `Settings.lastSeenVersion`. La version (`package.json`), le commit et le canal sont injectés au build (`src/version.ts`) ; hors production, l'app s'appelle « ShoppingList DEV ».
