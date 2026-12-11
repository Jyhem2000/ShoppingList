# Qualité et publication

Tests, contrôles, versions, mise en ligne, diffusion. L'architecture est dans [architecture.md](architecture.md).

## 1. Contrôles

- `npm run check` : format (Prettier, tout le dépôt, doc comprise), lint (ESLint strict avec les types, règles des hooks, règles d'import entre dossiers), types, tests unitaires. Cloudflare le lance avant chaque build (`npm run build:checked`) : rien n'est mis en ligne si un contrôle échoue.
- `npm run e2e` : scénarios Playwright, sur le poste de développement, avant chaque commit et dans `npm run release`. Résultats dans `tests/e2e/.results` et `tests/e2e/.report` (ignorés par git). Navigateurs absents (`Executable doesn't exist`) : `npx playwright install chromium webkit`.

## 2. Tests

Uniquement dans `tests/unit` (Vitest, fonctions de `src/domain` et couche `src/db` sur une base en mémoire) et `tests/e2e` (Playwright). Aucun test dans `src/`. On teste **ce qui peut casser sans se voir et ce qui fait la valeur de l'app**, sans course à la couverture :

- **Unitaires** : slug et clé de recherche (trois langues, autres alphabets), recherche, saisie naturelle, rayon effectif et rangement, rangement en cochant et titres de rayon, clôture, apprentissage et réouverture (jamais de double comptage), quantités (conversions, simplification, − / +, recettes), mise en forme des étapes, suggestions et unité selon l'usage, saisons et régions, partage et import, doublons, note d'un article (sur sa ligne, après les types et la note de la ligne ; réunie à la fusion), articles cachés (catégorie masquée, saisie, fusion, ré-affichage à l'import), changement de langue (l'aller-retour rend les données d'origine), données initiales (slugs, alias, icônes, types alignés entre langues), sauvegarde, copies automatiques, mise à jour du catalogue, typographie des textes français (espace insécable avant « : ; ! ? » et dans les guillemets).
- **Bout en bout** : chaque scénario tourne sur **WebKit + iPhone émulé** et **Chromium + Android émulé** : premier lancement (installation, accueil, visite de la liste, « Revoir le tutoriel »), ajout éclair (dont une suggestion touchée au doigt par-dessus la liste), articles cachés (une catégorie cachée, puis un de ses articles retrouvé par la recherche et ré-affiché), construction d'un magasin en cochant (puis, à la course suivante, un article remis dans « À placer » par appui long, puis rangé à sa coche dans un rayon qui prend son nom), mode courses (repli, « À récupérer », terminer, rouvrir, une coche qui ne fait pas défiler l'écran, bulles d'aide actives : le saut se mesure sous Chromium), réglage d'un magasin, persistance, recette, partage d'une liste et d'une recette, saisons, faire le tour, langues (anglais, espagnol), région des saisons. Les textes attendus sont lus dans `src/i18n` et `src/data` (`tests/e2e/texts.ts`), jamais recopiés ; les scénarios à date fixe figent l'horloge.

**Stabilité sous WebKit (Windows)** : le WebKit de Playwright fait des pauses et écrit lentement dans IndexedDB, rien qui vienne de l'app. D'où un essai de plus pour les scénarios iPhone (`retries: 1` : « flaky » au second essai, vrai problème s'il échoue deux fois), 3 workers au plus, 60 s par scénario iPhone, `tapUntil` pour les gestes du mode courses (rejoués tant que l'effet n'est pas visible), `enterApp` qui attend la fin des données de départ. Sur une machine chargée, les scénarios iPhone dépassent leur délai : attendre qu'elle soit libre, ou construire, ouvrir l'aperçu sur 4173 et lancer `npx playwright test --workers=1`. Playwright réutilise un serveur d'aperçu resté ouvert : vérifier le port avant de chercher un bug.

**Avant une version**, sur la préproduction installée sur l'iPhone puis sur Android : plein écran et hors ligne (mode avion), rien sous l'encoche ni la barre d'accueil, barre d'ajout au-dessus du clavier, nouveautés au doigt, écran allumé en mode courses, données gardées après fermeture, sons coupés par le mode silencieux, bandeau de mise à jour qui garde les données.

## 3. Branches et environnements

| Branche                    | Rôle                                                                              | Adresse                                          |
| -------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------ |
| `dev` (branche par défaut) | Tout le travail, poussé directement (pas de branche de travail ni de PR)          | Préproduction : `dev.shoppinglist-app.pages.dev` |
| `main`                     | Un commit par version, copie exacte de `dev` ; n'avance que par `npm run release` | Production : `shoppinglist.jyhem.cloud`          |

Tester en préproduction avec une copie des vraies données : exporter une sauvegarde depuis la production, l'importer en préproduction.

## 4. Versions

- **SemVer**, source unique : `version` dans `package.json`, injectée au build. `patch` pour des corrections, `minor` pour une fonctionnalité, `major` pour un changement incompatible. Le type est toujours donné, jamais déduit des commits.
- **Nouveautés** écrites pour l'utilisateur dans `releaseNotes` de `src/i18n/fr.ts`, `en.ts` et `es.ts`, affichées dans « Quoi de neuf » ; on peut les écrire à l'avance (l'écran n'affiche que les versions déjà publiées). Les versions publiées sont les tags git `vX.Y.Z`.
- Le build génère aussi `licences.json` (bibliothèques et leur licence), affiché dans Réglages → À propos → Licences.

**Publier** — `npm run release -- <major|minor|patch>`, depuis `dev` à jour et propre, seulement sur demande (`--dry-run` affiche la version sans rien faire) :

1. vérifie que `main` a le contenu du dernier tag (rien n'y a été poussé à la main) et que les nouveautés sont écrites dans les trois langues ;
2. lance tous les contrôles, E2E compris ;
3. fige la version sur `dev` : `package.json`, commit « Release MINOR X.Y.0 », tag ;
4. pousse `dev`, puis ajoute sur `main` un seul commit de même titre, au contenu de `dev`, dont le seul parent est la version précédente (`git commit-tree`). Cloudflare met la production à jour, et les téléphones proposent la mise à jour.

**Revenir en arrière** : Cloudflare → **Deployments** → déploiement précédent → **Rollback**, puis un correctif sur `dev` et une nouvelle version.

## 5. Hébergement Cloudflare Pages

Projet `shoppinglist-app`, connecté au dépôt GitHub `Jyhem2000/ShoppingList` : chaque push est construit et mis en ligne, sans jeton, secret ni GitHub Actions. Réglages (à refaire seulement si le projet est recréé) :

- **Build** : branche de production `main`, preset `None`, commande `npm run build:checked`, sortie `dist`, aucune variable d'environnement (Node vient de `.node-version` ; ne pas définir `NODE_VERSION`).
- **Branch control** : _Preview branch_ → _Custom branches_, _Include_ `dev` **validé par Entrée** (sinon rien n'est enregistré). Seules `main` et `dev` sont construites ; le canal affiché vient de `CF_PAGES_BRANCH`.
- **Domaine** : _Custom domains_ → `shoppinglist.jyhem.cloud` (DNS chez Cloudflare). `shoppinglist-app.pages.dev` y redirige par un _Bulk Redirect_ (301, sous-domaines exclus pour garder la préproduction). Les données d'une app installée appartiennent à son adresse : changer d'adresse demande d'exporter puis d'importer une sauvegarde. Aucune adresse n'est écrite en dur dans le code.
- **Dépannage** : un projet relié à Git n'a pas de bouton de déploiement, seul un push en lance un (« Retry deployment » reconstruit le même commit). Si un push ne déclenche rien, ou « This project is disconnected from your Git account » : GitHub → Settings → Applications → Cloudflare Workers and Pages → Configure → autoriser `ShoppingList`. Pour reconstruire sans push : _Settings_ → _Deploy Hooks_, puis `curl -X POST` sur l'adresse donnée, à ne jamais écrire dans le dépôt.

## 6. Diffusion

L'application se diffuse par son adresse : une PWA qu'on installe depuis le navigateur, sur iPhone comme sur Android. Aucun store pour l'instant.

- **App Store** : non. La licence de développeur est payante chaque année.
- **Google Play**, si l'application y va : en **TWA** (Trusted Web Activity, générée par Bubblewrap), pas avec Capacitor. La TWA ouvre la PWA dans Chrome, sans barre d'adresse : même moteur que la version web, mêmes données (rien à transférer), mises à jour immédiates par Cloudflare, liens de partage qui marchent tels quels. Avec Capacitor, l'application tournerait dans la WebView d'Android, où manquent le partage, la lecture du presse-papiers et le téléchargement, avec une base de données à part et une version à publier sur le store à chaque mise à jour.
- **Ce que demande la TWA** : un compte Google Play (25 $, une seule fois) ; un fichier `/.well-known/assetlinks.json` servi par Cloudflare (empreinte de la clé de signature) ; sur Android dans le navigateur, « Installer » qui mène à la fiche Play, l'installation de la PWA restant inchangée sur iPhone ; une fiche en trois langues ; une politique de confidentialité (aucune donnée collectée) ; chaque année, le niveau d'API Android exigé par Google.
- **Lien de don** (Réglages → À propos, vers Ko-fi) : vérifier avant la publication sur Google Play que ses règles l'acceptent dans une TWA, sinon le masquer dans cette version.
- **Avant la publication**, un compte personnel doit tenir un test fermé avec au moins 12 testeurs pendant 14 jours d'affilée : à faire au moment de la diffusion, avec les premiers utilisateurs.
- **Une fois l'application diffusée**, on ne demande plus de la réinstaller pour un changement de schéma : chaque nouvelle version Dexie a sa migration et son test.
