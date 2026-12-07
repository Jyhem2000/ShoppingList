# ShoppingList

[English](README.md) · **Français**

**Une liste de courses qui se range toute seule dans l'ordre de votre parcours en magasin.**

Fini les allers-retours au rayon frais pour le beurre oublié : l'application trie votre liste rayon par rayon, dans l'ordre de **votre** magasin, et apprend ce parcours au fil de vos courses.

## Ce qu'elle fait

- ⚡ **Ajout éclair** : tapez `3 tom`, puis Entrée, c'est ajouté. Elle comprend « 500 g de farine », « une douzaine d'œufs », « pommes gala ».
- 🗺️ **Tri par rayon** selon le magasin choisi : ses rayons se créent pendant vos premières courses, tels qu'ils sont vraiment.
- 🧠 **Apprentissage de l'ordre des rayons** à partir de l'ordre dans lequel vous cochez vos articles.
- 🛒 **Mode courses** : grandes lignes, rayons qui se replient une fois terminés, écran qui reste allumé, alerte si vous ajoutez un article d'un rayon déjà passé, clôture des courses (et réouverture en cas d'oubli à la caisse).
- ✏️ **Tout est modifiable** : articles, catégories, rayons, magasins, unités.
- 🍲 **Recettes** : ajoutez une recette pour 6 personnes ou 2 cakes, les ingrédients sont recalculés et ajoutés à votre liste.
- 📤 **Partage** : envoyez une liste ou une recette à quelqu'un qui l'importe dans son application (iPhone ↔ Android). Vous pouvez aussi coller une liste écrite à la main.
- 💡 **Ne rien oublier** : l'application vous rappelle ce que vous achetez d'habitude, et montre les fruits et légumes de saison.
- 🌍 **En français, en anglais ou en espagnol** : l'interface et le catalogue de départ. L'application démarre dans la langue du téléphone ; Réglages → Préférences → Langue la change.
- 🔒 **Sans compte, sans serveur, sans publicité, gratuite.** Vos données restent sur votre téléphone et l'application marche hors ligne.

## Mode d'emploi

1. **Remplissez votre liste** avec la barre du bas (`2 baguettes, du beurre`) ou le catalogue. Elle se range toute seule par catégorie ; en magasin, elle se range par rayon, dans l'ordre de votre parcours.
2. **En magasin**, touchez **Commencer les courses** et choisissez le magasin (ou donnez son nom, la première fois). La première fois, tout est « À placer » : touchez chaque article au moment où vous le prenez, et **Changer de rayon** quand vous passez à un autre rayon ; le magasin est enregistré tel que vous l'avez parcouru. Touchez une ligne au moment où vous prenez l'article ; faites-la glisser vers la gauche si vous ne le prenez pas (introuvable, plus besoin…) : il reste dans la liste ; un appui long le met dans un autre rayon.
3. **Un article vous revient en chemin** : ajoutez-le avec la barre. Si vous l'avez déjà pris, choisissez « Je l'ai déjà pris » ; s'il n'est pas dans le rayon prévu, « Il est dans un autre rayon… ». Si son rayon est déjà passé, il vous attend en haut dans « À récupérer ».
4. **À la caisse**, touchez **Terminer**. Un oubli ? « Rouvrir les courses » sur la liste, tant que vous n'avez pas commencé de nouvelles courses.
5. **Partager** : `⋯` → « Partager la liste » (ou, sur une recette, « Partager la recette ») envoie un message par Messages, WhatsApp… La personne copie le message, puis dans son application `⋯` → « Coller une liste » (ou Recettes → `⋯` → « Coller une recette ») ; sur Android, toucher le lien suffit souvent.

### Vos données

Tout reste sur votre téléphone. Pensez à **Réglages → Sauvegarde → Exporter un fichier** de temps en temps : le fichier se range dans Fichiers ou Drive, et « Importer un fichier » remet tout en place (nouveau téléphone, réinstallation). L'application garde aussi une copie automatique par jour (7 jours), pour revenir sur une fausse manipulation. Les nouveaux articles du catalogue arrivent avec les mises à jour, sans réinstaller.

### Ce que l'application règle toute seule

Rien à paramétrer à l'avance : votre magasin se construit pendant vos premières courses, puis l'application s'adapte chaque fois que vous les terminez.

- **L'ordre des rayons** : les rayons où vous avez coché quelque chose sont rangés dans l'ordre où vous les avez parcourus. Seul l'**ordre des coches** compte, pas l'heure : une pause ou une attente au rayon coupe ne change rien. Un aller-retour (un oubli repris à la fin) ne fait pas passer un rayon en dernier. Les rayons où vous n'êtes pas passé gardent leur place.
- **L'ordre des articles dans chaque rayon** : même principe, d'après l'ordre dans lequel vous les prenez.
- **Le rayon d'un article** : quand vous le déplacez (appui long), l'application retient votre choix pour ce magasin, pour cet article seul ou pour toute sa catégorie.
- **Vos habitudes** : les articles que vous achetez souvent remontent en premier quand vous tapez dans la barre.

**Conseil** : dans un nouveau magasin, suivez votre parcours habituel pendant les premières courses et cochez chaque article au moment où vous le prenez, pas à la caisse : l'application apprend plus vite et plus juste.

Chaque magasin a son propre ordre : en apprendre un ne change pas les autres. Des courses rouvertes puis terminées à nouveau ne sont jamais comptées deux fois.

## Installation

Optimisée pour **Chrome** sur iPhone et Android. Adresse : **https://shoppinglist.jyhem.cloud**.

**iPhone (Chrome)**

1. Ouvrir l'adresse dans Chrome.
2. Bouton **Partager** (dans la barre d'adresse) → **Ajouter à l'écran d'accueil** → **Ajouter**.
3. Lancer l'application depuis l'icône de l'écran d'accueil.

> Important : installez l'application **avant** de commencer à vous en servir. Sur iPhone, l'application installée et le navigateur ne partagent pas leurs données.

**Android (Chrome)**

1. Ouvrir l'adresse dans Chrome.
2. Toucher **Installer l'application** (bouton proposé par l'application, ou menu ⋮ → _Installer l'application_).

## État du projet

L'application est complète : liste, catalogue, mode courses, magasins construits pendant les courses, recettes, partage, rappel des achats habituels, fruits et légumes de saison selon la région, en français, en anglais et en espagnol.

## Soutenir

L'application est gratuite, sans publicité ni compte. Si elle vous rend service, vous pouvez laisser un don sur [Ko-fi](https://ko-fi.com/jyhem) : rien n'est débloqué en échange.

## Pour les développeurs

- [Fonctionnalités](docs/fonctionnalites.md) : ce que fait l'application et ses règles.
- [Architecture](docs/architecture.md) : stack, organisation du code, données, choix techniques.
- [Qualité et publication](docs/qualite-et-publication.md) : tests, versions, mise en ligne.
