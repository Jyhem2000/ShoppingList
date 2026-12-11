/**
 * Tous les textes de l'interface (docs : interface en français, textes centralisés).
 * Typographie : une espace insécable, écrite `\u00a0`, à l'intérieur des guillemets « »
 * et avant « : ; ! ? » : ni un guillemet ni un signe ne se retrouve seul en début ou
 * en fin de ligne (vérifié par un test unitaire).
 */

/** « 1 jour », « 7 jours » (espace insécable). */
const days = (count: number) =>
  count > 1 ? `${count}\u00a0jours` : `${count}\u00a0jour`;

export const fr = {
  appName: "ShoppingList",
  /** Noms donnés aux données créées au premier lancement. */
  defaults: {
    listName: "Liste 1",
    unsortedAisle: "À placer",
  },
  /** Désigner un rayon : son nom, ou un titre tiré de ses catégories. */
  aisles: {
    kicker: "Rayon",
    label: (title: string) => `Rayon ${title}`,
    into: (title: string) => `au rayon ${title}`,
    newAisle: "Nouveau rayon",
    unplaced: "À placer",
    intoUnplaced: "dans «\u00a0À placer\u00a0»",
  },
  /** Bulles d'aide montrées une seule fois. */
  help: {
    title: "Aide",
    hint: "Bien démarrer, questions fréquentes",
    /** Le conseil, en trois étapes, en tête de l'écran. */
    start: {
      title: "Bien démarrer dans un magasin",
      steps: [
        {
          title: "Suivre le même parcours",
          text: "Les premières fois, faites le tour dans votre ordre habituel.",
        },
        {
          title: "Cocher en prenant",
          text: "Chaque article au moment où vous le prenez, pas tout à la caisse.",
        },
        {
          title: "Garder l'ordre",
          text: "Quand votre liste suit votre parcours, vous pouvez arrêter l'apprentissage du magasin.",
        },
      ],
    },
    questions: "Questions",
    questionCount: (count: number) =>
      count === 1 ? "1 question" : `${count} questions`,
    /** Questions fréquentes, par thème (ordre et icônes : HelpPage). */
    faq: {
      list: {
        title: "Votre liste",
        questions: [
          {
            question: "Comment ajouter plusieurs articles à la fois\u00a0?",
            answer:
              "Tapez-les dans la barre du bas, séparés par une virgule ou par «\u00a0et\u00a0»\u00a0: «\u00a02 baguettes, du beurre et 6 œufs\u00a0». Chacun arrive avec sa quantité, rangé dans sa catégorie.",
          },
          {
            question: "Et en dictée\u00a0?",
            answer:
              "Avec le micro du clavier, dites «\u00a0et\u00a0», «\u00a0puis\u00a0» ou «\u00a0virgule\u00a0» entre deux articles. Sinon, tout devient un seul article.",
          },
          {
            question: "Comment préciser une sorte (pommes golden)\u00a0?",
            answer:
              "Tapez-la après le nom, ou choisissez-la dans les suggestions. Pour une autre sorte d'un article déjà dans la liste, ajoutez-le à nouveau et choisissez «\u00a0Une autre sorte\u00a0»\u00a0: il aura sa propre ligne.",
          },
          {
            question:
              "Comment changer une quantité ou retirer un article\u00a0?",
            answer:
              "Touchez sa ligne pour changer sa quantité, sa note ou les types qui vous conviennent. Faites-la glisser vers la gauche pour la retirer.",
          },
          {
            question: "À quoi sert le Catalogue\u00a0?",
            answer:
              "Tous les articles, par catégorie, avec vos favoris et vos habituels en tête. Un toucher ajoute un article à la liste, un appui long ouvre sa fiche.",
          },
          {
            question: "Comment avoir plusieurs listes\u00a0?",
            answer:
              "Touchez le nom de la liste, en haut. Le menu ⋯ agit sur la liste affichée\u00a0: la compléter avec une autre, la partager, coller une liste reçue, la vider.",
          },
          {
            question: "À quoi sert «\u00a0Faire le tour\u00a0»\u00a0?",
            answer:
              "À ne rien oublier\u00a0: d'abord ce qu'il est temps de racheter («\u00a0Pas cette fois\u00a0» le met de côté jusqu'aux prochaines courses), puis vos articles habituels, catégorie par catégorie.",
          },
          {
            question: "Que veut dire la petite feuille verte\u00a0?",
            answer:
              "Un fruit, un légume ou une herbe de saison ce mois-ci. La puce «\u00a0De saison\u00a0» du Catalogue les montre tous\u00a0; leurs mois se modifient dans la fiche de l'article.",
          },
        ],
      },
      shopping: {
        title: "En magasin",
        questions: [
          {
            question: "Comment commencer les courses\u00a0?",
            answer:
              "Touchez «\u00a0Commencer les courses\u00a0» au-dessus de la liste, puis choisissez le magasin (ou donnez son nom la première fois).",
          },
          {
            question: "Comment cocher, et si un article manque\u00a0?",
            answer:
              "Touchez un article au moment où vous le prenez. S'il n'y en a pas, faites-le glisser. Appui long\u00a0: le mettre dans un autre rayon. Touchez sa quantité pour la corriger.",
          },
          {
            question: "Un article n'est pas dans le bon rayon\u00a0?",
            answer:
              "L'application range toute une catégorie dans le rayon où vous avez pris son premier article. Si l'un d'eux est ailleurs, appuyez longuement sur sa ligne, choisissez son rayon (ou «\u00a0À placer\u00a0» si vous ne savez pas encore où il est), puis «\u00a0Seulement\u00a0» cet article\u00a0: les autres ne bougent pas, et l'application s'en souviendra dans ce magasin.",
          },
          {
            question: "Pourquoi tout est-il «\u00a0À placer\u00a0»\u00a0?",
            answer:
              "Ce sont vos premières courses dans ce magasin. Cochez dans l'ordre où vous prenez les articles, et touchez «\u00a0Changer de rayon\u00a0» quand vous en changez\u00a0: l'application apprend ainsi votre magasin.",
          },
          {
            question: "Qu'est-ce que «\u00a0À récupérer\u00a0»\u00a0?",
            answer:
              "Un article ajouté pendant les courses, dont le rayon est déjà passé. Il vous attend en haut.",
          },
          {
            question: "Que se passe-t-il quand je termine\u00a0?",
            answer:
              "Les articles pris quittent la liste\u00a0; ceux qui manquaient y restent pour la prochaine fois. Le ✕ en haut, lui, quitte sans terminer\u00a0: vous pourrez reprendre.",
          },
          {
            question: "Un oubli constaté à la caisse\u00a0?",
            answer:
              "Touchez «\u00a0Rouvrir les courses\u00a0», depuis la liste, le jour même.",
          },
        ],
      },
      learning: {
        title: "Ce qu'elle apprend",
        questions: [
          {
            question: "Comment l'application range-t-elle mes rayons\u00a0?",
            answer:
              "D'après l'ordre de vos coches, magasin par magasin. Un article va dans le rayon de sa catégorie, sauf si vous l'avez rangé ailleurs.",
          },
          {
            question: "Comment garder l'ordre d'un magasin\u00a0?",
            answer:
              "Réglages → Magasins & rayons → votre magasin → désactivez «\u00a0Apprendre l'ordre de mes courses\u00a0».",
          },
          {
            question: "Pourquoi une unité s'ajoute-t-elle toute seule\u00a0?",
            answer:
              "À partir de 3 achats, l'application reprend l'unité que vous achetez le plus pour cet article, avec votre quantité habituelle. Une unité choisie dans sa fiche l'emporte.",
          },
          {
            question: "Comment l'application connaît-elle mes habitudes\u00a0?",
            answer:
              "Par vos achats\u00a0: ce que vous prenez souvent remonte dans la recherche et dans «\u00a0Habituels\u00a0» du Catalogue\u00a0; ce qu'il est temps de racheter passe en tête, d'après votre rythme.",
          },
        ],
      },
      sharing: {
        title: "Recettes et partage",
        questions: [
          {
            question: "Comment mettre une recette dans la liste\u00a0?",
            answer:
              "Dans sa fiche, «\u00a0Ajouter à une liste\u00a0»\u00a0: indiquez le nombre de personnes, les quantités suivent (cuillères et pincées comprises). Cochez ce qu'il vous faut\u00a0; les ingrédients facultatifs arrivent décochés.",
          },
          {
            question: "Comment partager une liste ou une recette\u00a0?",
            answer:
              "Menu ⋯ → «\u00a0Partager la liste\u00a0» (une recette, depuis sa fiche)\u00a0: un message lisible avec un lien, entre iPhone et Android.",
          },
          {
            question: "Comment ouvrir une liste ou une recette reçue\u00a0?",
            answer:
              "Copiez le message, puis ⋯ → «\u00a0Coller une liste\u00a0» (ou Recettes → «\u00a0Coller une recette\u00a0»). Sur Android, toucher le lien suffit souvent.",
          },
        ],
      },
      data: {
        title: "Vos données",
        questions: [
          {
            question: "Où sont mes données\u00a0?",
            answer:
              "Sur votre téléphone, et nulle part ailleurs\u00a0: pas de compte, pas de serveur. L'application fonctionne hors ligne.",
          },
          {
            question: "Comment changer de téléphone sans rien perdre\u00a0?",
            answer:
              "Exportez vos données avant\u00a0: Réglages → Sauvegarde. L'application garde aussi une copie par jour, à récupérer après une fausse manipulation.",
          },
        ],
      },
    },
  },
  tips: {
    place:
      "Touchez un article au moment où vous le prenez\u00a0: l'application retient dans quel rayon il se trouve.",
    next: "Vous changez de rayon\u00a0? Touchez ici\u00a0: les articles suivants iront dans le nouveau rayon.",
    move: "Un article n'est pas dans ce rayon\u00a0? Appuyez longuement sur sa ligne pour le déplacer\u00a0: l'application s'en souviendra dans ce magasin.",
    stored:
      "Votre magasin est enregistré\u00a0: la prochaine fois, votre liste suivra votre parcours.",
    reset: "Revoir le tutoriel",
  },
  guide: {
    next: "Suivant",
    skip: "Passer",
    finish: "J'ai compris",
    ok: "OK",
    progress: (step: number, total: number) => `${step}/${total}`,
    list: [
      {
        title: "Ajouter vos articles",
        text: "Tapez «\u00a02 baguettes et du beurre\u00a0»\u00a0: plusieurs articles à la fois, avec leur quantité. Le micro du clavier fonctionne aussi.",
      },
      {
        title: "Le Catalogue",
        text: "Tous les articles par catégorie, avec vos favoris et vos habituels\u00a0: un toucher en ajoute un à la liste.",
      },
      {
        title: "Vos listes",
        text: "Touchez le nom de la liste pour en changer ou en créer une autre. Le menu ⋯ sert à la partager ou à coller une liste reçue.",
      },
      {
        title: "Vos recettes",
        text: "Ajoutez leurs ingrédients à la liste, pour le nombre de personnes voulu.",
      },
      {
        title: "En magasin",
        text: "«\u00a0Commencer les courses\u00a0», au-dessus de la liste, range vos articles par rayon. Cochez chacun au moment où vous le prenez. Le reste est dans Réglages → Aide.",
      },
    ],
  },
  welcome: {
    label: "Bienvenue",
    skip: "Passer",
    next: "Suivant",
    start: "Commencer",
    goTo: (index: number, total: number) => `Carte ${index} sur ${total}`,
    cards: [
      {
        title: "Écrire comme on parle",
        text: "«\u00a06 pommes, des carottes et une pizza\u00a0»\u00a0: tapez ou dictez votre liste, les articles se rangent tout seuls.",
      },
      {
        title: "L'application apprend votre magasin",
        text: "En magasin, cochez chaque article au moment où vous le prenez. La fois suivante, votre liste suit votre parcours, rayon par rayon.",
      },
      {
        title: "Tout reste sur votre téléphone",
        text: "Pas de compte, pas de serveur, et l'application fonctionne hors ligne. Avant de changer de téléphone, exportez vos données depuis les Réglages.",
      },
    ],
  },
  sheet: { close: "Fermer", back: "Retour" },
  /** Glisser-déposer annoncé au lecteur d'écran (src/ui/sortable.ts). */
  sortable: {
    instructions:
      "Pour déplacer cet élément, appuyez sur Espace ou Entrée, puis sur les flèches haut et bas. Espace ou Entrée pour le poser, Échap pour annuler.",
    picked: (name: string) => `${name} saisi.`,
    over: (name: string, position: number, count: number) =>
      `${name}\u00a0: position ${position} sur ${count}.`,
    dropped: (name: string, position: number, count: number) =>
      `${name} posé en position ${position} sur ${count}.`,
    cancelled: (name: string) =>
      `Déplacement annulé\u00a0: ${name} reste à sa place.`,
  },
  /** Base de données impossible à ouvrir au démarrage (src/app/StartupError.tsx). */
  startup: {
    title: "Impossible d'ouvrir vos données",
    text: "Le stockage du téléphone est peut-être plein, ou la navigation privée l'empêche. Libérez de la place ou ouvrez l'application normalement, puis rechargez-la.",
    reload: "Recharger",
  },
  /** Écran qui n'a pas pu s'ouvrir (fichier non chargé, hors ligne…). */
  screenError: {
    title: "Cet écran n'a pas pu s'ouvrir",
    text: "Vérifiez votre connexion, puis rechargez l'application. Vos données ne sont pas touchées.",
    reload: "Recharger",
    home: "Revenir à la liste",
  },
  search: { clear: "Effacer la recherche" },
  /** Barre de mise en forme d'un texte (src/ui/Markdown.tsx). */
  markdown: {
    toolbar: "Mise en forme",
    bold: "Gras",
    heading: "Titre",
    bullets: "Liste à puces",
    numbers: "Liste numérotée",
  },
  tabs: {
    navigation: "Navigation principale",
    list: "Liste",
    catalog: "Catalogue",
    recipes: "Recettes",
    settings: "Réglages",
  },
  list: {
    loading: "Chargement…",
    emptyTitle: "Votre liste est vide",
    emptyText:
      "Ajoutez un article avec la barre du bas («\u00a06 pommes, des carottes\u00a0») ou parcourez le catalogue.",
    openCatalog: "Ouvrir le catalogue",
    chooseList: "Changer de liste",
    menu: "Actions sur la liste",
    addPlaceholder: "Ajouter un ou plusieurs articles…",
    addLabel: "Ajouter",
    create: (name: string) => `Créer «\u00a0${name}\u00a0»`,
    inList: (quantity: string) => `Dans la liste\u00a0: ${quantity}`,
    typesOne: (type: string) => `${type} uniquement`,
    typesMany: (types: string[]) => types.join(" ou "),
    withType: (name: string, type: string) => `${name} · ${type}`,
    otherType: "Une autre sorte, sur une ligne à part",
    linesJoined:
      "Mêmes types qu'une autre ligne\u00a0: les deux n'en font plus qu'une.",
    removed: (name: string) => `${name}\u00a0: retiré de la liste`,
    removedMany: (count: number) =>
      count > 1 ? `${count} lignes retirées` : "1 ligne retirée",
    undo: "Annuler",
    saveError: "Impossible d'enregistrer. Réessayez dans un instant.",
    converted: (quantity: string) => `Converti en ${quantity}`,
    inCart: (names: readonly string[]) =>
      `Déjà pris\u00a0: ${names.join(", ")}. Quantité augmentée, pensez à en reprendre.`,
    swipeHint: "Glisser vers la gauche pour retirer",
    exists: {
      text: (quantity: string) => `Déjà dans la liste\u00a0: ${quantity}.`,
      add: (quantity: string) => `Ajouter ${quantity}`,
      nothing: "Ne rien faire",
      incompatible: (existing: string, added: string) =>
        `Déjà dans la liste\u00a0: ${existing}. Unités différentes de ${added}.`,
      keep: "Garder l'existant",
      replace: (quantity: string) => `Remplacer par ${quantity}`,
      asNote: "Ajouter en note",
      otherType: (quantity: string) =>
        `Ou ajouter ${quantity} d'une autre sorte, sur une ligne à part`,
    },
    createSheet: {
      title: "Nouvel article",
      name: "Nom",
      category: "Catégorie",
      unit: "Unité",
      submit: "Créer et ajouter",
      cancel: "Annuler",
      oneOff: "Juste cette fois",
      oneOffHint:
        "Pour un achat ponctuel (une friteuse…)\u00a0: pas besoin de catégorie, il ne s'ajoute pas au catalogue.",
      oneOffOn:
        "Rangé dans «\u00a0Achats ponctuels\u00a0» pour le retrouver plus tard. Vous pourrez en faire un article normal en lui donnant une catégorie.",
    },
    keepOneOff: {
      hint: "Achat ponctuel. Pour le garder comme article normal, choisissez sa catégorie.",
      category: "Catégorie",
      choose: "Choisir une catégorie",
      keep: "Garder dans le catalogue",
      done: (name: string, category: string) =>
        `«\u00a0${name}\u00a0» rangé dans ${category}`,
    },
    unitGroups: {
      mass: "Poids",
      volume: "Volume",
      container: "Contenants",
      count: "À l'unité",
      kitchen: "Cuisine",
    },
    line: {
      quantity: "Quantité",
      less: "Diminuer",
      more: "Augmenter",
      unit: "Unité",
      types: "Types acceptés",
      anyType: "Peu importe",
      newType: "Nouveau type",
      addType: "Ajouter le type",
      note: "Note",
      articleNote: "Note de l'article",
      notePlaceholder: "bio, la marque verte…",
      remove: "Retirer de la liste",
      done: "Terminé",
    },
    menuSheet: {
      title: "Liste",
      description: "Actions sur cette liste",
      rename: "Renommer",
      duplicate: "Dupliquer",
      addLists: "Compléter avec une liste",
      clear: "Vider la liste",
      delete: "Supprimer la liste",
      confirmClear: "Vider la liste\u00a0?",
      confirmClearText:
        "Toutes les lignes seront retirées. Vous pourrez annuler juste après.",
      confirmDelete: (name: string) => `Supprimer «\u00a0${name}\u00a0»\u00a0?`,
      confirmDeleteText:
        "La liste et toutes ses lignes seront supprimées définitivement.",
      cancel: "Annuler",
      copyName: (name: string) => `${name} (copie)`,
      renameTitle: "Renommer la liste",
      save: "Enregistrer",
    },
    lists: {
      title: "Mes listes",
      reorder: (name: string) => `Déplacer ${name}`,
      newList: "Nouvelle liste",
      newTitle: "Nouvelle liste",
      name: "Nom de la liste",
      include: "Reprendre le contenu de",
      create: "Créer la liste",
    },
    merge: {
      title: (name: string) => `Compléter «\u00a0${name}\u00a0»`,
      text: "Les articles des listes choisies s'ajoutent à celle-ci\u00a0; ceux qu'elle contient déjà voient leur quantité augmenter.",
      sources: "Prendre le contenu de",
      lines: "Lignes",
      nothing: "Choisissez une ou plusieurs listes.",
      empty: "Ces listes n'ont rien à ajouter.",
      isNew: "à ajouter",
      merged: (quantity: string) => `→ ${quantity}`,
      apply: (count: number) =>
        count > 1 ? `Ajouter ${count} lignes` : "Ajouter 1 ligne",
      done: (count: number) =>
        count > 1 ? `${count} lignes ajoutées` : "1 ligne ajoutée",
    },
    unavailableLastTime: "Pas pris la dernière fois",
    via: (recipes: string[]) => `via ${recipes.join(", ")}`,
  },
  share: {
    send: "Partager la liste",
    sendRecipe: "Partager la recette",
    paste: "Coller une liste",
    pasteRecipe: "Coller une recette",
    messageTitle: (name: string, count: number) =>
      `${name} (${count > 1 ? `${count} articles` : "1 article"})`,
    messageLink:
      "Pour l'ajouter dans l'application ShoppingList\u00a0: copiez ce message (ou juste le lien), puis dans l'application, ⋯ → Coller une liste. Sur Android, toucher le lien suffit souvent\u00a0:",
    recipeMessageTitle: (name: string, amount: string) =>
      `${name} (pour ${amount})`,
    recipeMessageLink:
      "Pour l'ajouter dans l'application ShoppingList\u00a0: copiez ce message (ou juste le lien), puis dans l'application, Recettes → Coller une recette. Sur Android, toucher le lien suffit souvent\u00a0:",
    copied: "Liste copiée\u00a0: collez-la dans votre message.",
    recipeCopied: "Recette copiée\u00a0: collez-la dans votre message.",
    shareError: "Partage impossible sur ce téléphone.",
    pasteTitle: "Coller une liste",
    pasteText:
      "Collez ici le message reçu, ou n'importe quelle liste\u00a0: une ligne par article.",
    pastePlaceholder: "2 baguettes\ndu beurre\n6 œufs",
    pasteRecipeText:
      "Collez ici le message reçu\u00a0: une recette partagée depuis l'application ShoppingList.",
    pasteRecipePlaceholder: "Le message reçu, avec son lien",
    pasteContinue: "Continuer",
    titleShared: "Liste reçue",
    titlePasted: "Liste collée",
    titleRecipe: "Recette reçue",
    pastedListName: "Liste collée",
    loading: "Lecture…",
    brokenTitle: "Lien illisible",
    broken:
      "Ce lien est incomplet ou abîmé. Demandez à la personne de vous le renvoyer.",
    notRecipeTitle: "Pas de recette",
    notRecipe:
      "Ce texte n'est pas une recette partagée par l'application ShoppingList. Demandez à la personne de vous l'envoyer depuis l'application\u00a0: fiche de la recette → Partager la recette.",
    isRecipeTitle: "C'est une recette",
    isRecipe: `Ce message contient une recette\u00a0: collez-le depuis l'onglet Recettes → «\u00a0Coller une recette\u00a0».`,
    isListTitle: "C'est une liste",
    isList: `Ce message contient une liste\u00a0: collez-le depuis votre liste, ⋯ → «\u00a0Coller une liste\u00a0».`,
    empty: "Rien à ajouter dans ce texte.",
    catalogError:
      "Le catalogue de l'application n'a pas pu être chargé. Revenez à votre liste, puis réessayez.",
    outdated:
      "Certains articles viennent d'une version plus récente de l'application. Fermez-la puis rouvrez-la pour la mettre à jour.",
    backToList: "Revenir à la liste",
    backToRecipes: "Revenir aux recettes",
    summary: (known: number, probable: number, unknown: number) =>
      [
        known && (known > 1 ? `${known} reconnus` : "1 reconnu"),
        probable && `${probable} à confirmer`,
        unknown && (unknown > 1 ? `${unknown} non reconnus` : "1 non reconnu"),
      ]
        .filter(Boolean)
        .join(", "),
    summaryHint:
      "Touchez une ligne pour choisir l'article qui correspond chez vous, ou en créer un.",
    target: "Ajouter à",
    newList: (name: string) => `Une nouvelle liste «\u00a0${name}\u00a0»`,
    sectionCheck: "À vérifier",
    sectionKnown: "Reconnus",
    checkAll: "Tout cocher",
    uncheckAll: "Tout décocher",
    toConfirm: (label: string) =>
      `reçu\u00a0: «\u00a0${label}\u00a0», à confirmer`,
    received: (label: string) => `reçu\u00a0: «\u00a0${label}\u00a0»`,
    willCreate: (category: string) => `nouvel article, ${category}`,
    open: (name: string) => `Choisir l'article pour ${name}`,
    apply: (count: number) =>
      count > 1 ? `Ajouter ${count} lignes` : "Ajouter 1 ligne",
    applyRecipe: (count: number) =>
      count > 1
        ? `Ajouter la recette (${count} ingrédients)`
        : count === 1
          ? "Ajouter la recette (1 ingrédient)"
          : "Ajouter la recette",
    recipeDone: (name: string) => `Recette «\u00a0${name}\u00a0» ajoutée`,
    done: (count: number, list: string) =>
      `${count > 1 ? `${count} lignes ajoutées` : "1 ligne ajoutée"} à «\u00a0${list}\u00a0»`,
    choiceTitle: (label: string) => `«\u00a0${label}\u00a0»`,
    choiceText: (category: string, quantity: string) =>
      `Reçu\u00a0: ${category}, ${quantity}`,
    candidates: "Peut-être chez vous",
    noCandidates: "Aucun article ressemblant.",
    allInCategory: "Voir tous mes articles de cette catégorie",
    search: "Chercher dans mes articles",
    createTitle: "Ou créer un nouvel article",
    createName: "Nom",
    create: "Créer cet article",
    inCategory: (category: string) =>
      `Gardé dans le catalogue, dans la catégorie ${category}.`,
    browserTitle: "Ouvrez-la dans l'application",
    browserText:
      "Sur iPhone, l'application installée ne voit pas ce que reçoit le navigateur. Copiez le lien, ouvrez ShoppingList depuis votre écran d'accueil, puis ⋯ → «\u00a0Coller une liste\u00a0».",
    copyLink: "Copier le lien",
    linkCopied:
      "Lien copié. Ouvrez l'application, puis ⋯ → «\u00a0Coller une liste\u00a0».",
    copyError:
      "Copie impossible\u00a0: gardez le message et collez-le depuis l'application.",
    importHere: "Ajouter la liste ici quand même",
    browserRecipeText: `Sur iPhone, l'application installée ne voit pas ce que reçoit le navigateur. Copiez le lien, ouvrez ShoppingList depuis votre écran d'accueil, puis Recettes → «\u00a0Coller une recette\u00a0».`,
    linkCopiedRecipe: `Lien copié. Ouvrez l'application, puis Recettes → «\u00a0Coller une recette\u00a0».`,
    importRecipeHere: "Ajouter la recette ici quand même",
  },
  shopping: {
    /** Champ d'ajout, à côté de « Terminer » : la place manque pour le libellé de la liste. */
    addPlaceholder: "Ajouter…",
    start: "Commencer les courses",
    resume: "Reprendre les courses",
    reopen: (time: string) => `Rouvrir les courses (${time})`,
    startTitle: "Faire les courses",
    startText: "Dans quel magasin\u00a0?",
    newStore: "Un autre magasin",
    newStoreName: "Nom du magasin",
    newStorePlaceholder: "Super U, marché du samedi…",
    newStoreHint:
      "Ses rayons se rangent pendant vos courses\u00a0: touchez un article au moment où vous le prenez, et «\u00a0Changer de rayon\u00a0» quand vous en changez.",
    go: "Commencer",
    nextAisle: "Changer de rayon",
    nextAisleDone: "Nouveau rayon ouvert",
    placeInto: (into: string) => `Cochés, ils vont ${into}`,
    placeIntoNew: "Cochés, ils vont au nouveau rayon",
    placeIntoFirst: "Cochés, ils vont au premier rayon",
    placeIntoHead: "Cochés, ils vont dans un nouveau rayon, en tête du magasin",
    nextAisleHint: "Les articles cochés ensuite iront dans un nouveau rayon",
    emptyAisle:
      "Touchez un article de «\u00a0À placer\u00a0» au moment où vous le prenez\u00a0: il sera rangé dans ce rayon.",
    quit: "Quitter le mode courses (les courses restent ouvertes)",
    progress: (checked: number, total: number) => `${checked} / ${total}`,
    progressLabel: (checked: number, total: number) =>
      `${checked} articles pris sur ${total}`,
    finish: "Terminer",
    finishLong: "Terminer les courses",
    finishTitle: "Terminer les courses\u00a0?",
    finishText: (count: number) =>
      count > 0
        ? `${count === 1 ? "Il reste 1 article à prendre\u00a0: il restera" : `Il reste ${count} articles à prendre\u00a0: ils resteront`} dans la liste.`
        : "Les articles cochés quittent la liste.",
    finishConfirm: "Terminer",
    cancel: "Continuer les courses",
    pickUp: "À récupérer",
    aislePassed: (label: string) =>
      `${label} déjà passé\u00a0: il vous attend dans «\u00a0À récupérer\u00a0».`,
    current: "Vous êtes ici",
    taken: (count: number) => `${count} pris`,
    swipeHint:
      "Glisser vers la gauche\u00a0: pas pris · appui long\u00a0: autre rayon",
    unavailable: "Pas pris",
    moveAisle: "Mettre dans un autre rayon",
    changeQuantity: (name: string, quantity: string) =>
      `${quantity}, changer la quantité de ${name}`,
    unavailableToast: (name: string) => `${name}\u00a0: pas pris`,
    screenOnFailed:
      "L'écran pourra se mettre en veille\u00a0: ce téléphone ne permet pas de le garder allumé.",
    allDone: "Tous les articles sont pris.",
    added: {
      title: (name: string) => `${name} ajouté`,
      inAisle: (into: string) => `Rangé ${into}.`,
      alreadyTaken: "Je l'ai déjà pris",
      otherAisle: "Il est dans un autre rayon…",
      ok: "OK, à prendre",
    },
    where: {
      title: (name: string) => `Où avez-vous pris ${name}\u00a0?`,
      text: "Pour que l'application sache où le trouver la prochaine fois.",
      here: (into: string) => `Ici, ${into}`,
      hereHint: "Il sera rangé dans ce rayon pour les prochaines courses.",
      usual: (title: string) => `Dans son rayon\u00a0: ${title}`,
      other: "Dans un autre rayon…",
    },
    move: {
      title: (name: string) => `Déplacer ${name}`,
      text: "Vers quel rayon de ce magasin\u00a0?",
      unplacedHint: "Il sera rangé dans le rayon où vous le cocherez.",
      unplacedScopeText:
        "Il sera rangé dans le rayon où vous le cocherez. Qu'est-ce qui revient dans «\u00a0À placer\u00a0»\u00a0?",
      hereSection: "Le rayon où vous êtes",
      withCategory: "Où l'on trouve sa catégorie",
      others: "Autres rayons",
      all: "Rayons du magasin",
      current: "son rayon actuel",
      scopeTitle: (into: string) => `Ranger ${into}`,
      scopeText: (into: string) =>
        `L'application s'en souviendra pour vos prochaines courses dans ce magasin. Qu'est-ce qui se trouve ${into}\u00a0?`,
      onlyArticle: (name: string) => `Seulement ${name}`,
      onlyArticleHint: (category: string) =>
        `Les autres articles de ${category} restent où ils sont.`,
      wholeCategory: (category: string) => `Toute la catégorie ${category}`,
      wholeCategoryHint: (into: string) => `Tous ses articles iront ${into}.`,
      done: (name: string, label: string) => `${name} → ${label}`,
    },
    when: {
      today: "aujourd'hui",
      yesterday: "hier",
      /** « 18 h 02 », « 18 h » à l'heure pile. */
      clock: (hours: number, minutes: number) =>
        `${hours} h${minutes ? ` ${String(minutes).padStart(2, "0")}` : ""}`,
      /** « 42 min », « 1 h 05 ». */
      duration: (hours: number, minutes: number) =>
        hours
          ? `${hours} h ${String(minutes).padStart(2, "0")}`
          : `${minutes} min`,
    },
    stale: {
      title: (when: string) =>
        `Avez-vous terminé vos courses de ${when}\u00a0?`,
      text: "Elles sont restées ouvertes.",
      finish: "Terminer",
      resume: "Continuer",
    },
    recap: {
      title: "Courses terminées",
      summary: "Récapitulatif",
      bought: (count: number) =>
        count > 1
          ? `${count} articles achetés`
          : count === 1
            ? "1 article acheté"
            : "Aucun article acheté",
      unavailable: (count: number) =>
        count > 1
          ? `${count} pas pris, restés dans la liste`
          : "1 pas pris, resté dans la liste",
      duration: (duration: string) => `Durée\u00a0: ${duration}`,
      learned: "Ordre des rayons mis à jour pour ce magasin.",
      route: "Votre parcours",
      newAisle: "nouveau rayon",
      items: (count: number) =>
        count > 1 ? `${count} articles` : `${count} article`,
      back: "Retour à la liste",
      reopen: "Rouvrir les courses",
      missing: "Ces courses ne sont plus disponibles.",
    },
  },
  manage: {
    section: "Mes données",
    style: {
      icon: "Icône",
      color: "Couleur",
      none: "Aucune",
    },
    confirmCancel: "Annuler",
    backup: {
      section: "Sauvegarde",
      keep: "Garder une copie",
      restore: "Récupérer une copie",
      export: "Exporter un fichier",
      exportHint:
        "Un fichier avec vos listes, magasins, rayons, articles et votre historique, à garder dans vos fichiers ou votre stockage en ligne. Utile pour changer de téléphone ou réinstaller l'application\u00a0: la supprimer efface ses données.",
      last: (days: number | undefined) =>
        days === undefined
          ? "Aucune sauvegarde pour l'instant."
          : days === 0
            ? "Dernière sauvegarde\u00a0: aujourd'hui."
            : `Dernière sauvegarde\u00a0: il y a ${days} jour${days > 1 ? "s" : ""}.`,
      exported: "Sauvegarde prête",
      copy: "Copier les données",
      copyHint:
        "La même sauvegarde, en texte dans le presse-papiers\u00a0: collez-la dans une note ou un message pour la garder, puis «\u00a0Coller les données\u00a0» dans l'application réinstallée.",
      copied:
        "Données copiées dans le presse-papiers\u00a0: collez-les dans une note ou un message pour les garder",
      copyFailed:
        "Copie impossible\u00a0: utilisez plutôt «\u00a0Exporter un fichier\u00a0».",
      paste: "Coller les données",
      pasteTitle: "Coller une sauvegarde",
      pasteText:
        "Collez ici le texte d'une sauvegarde copiée (appui long → Coller).",
      pastePlaceholder: '{ "app": "ShoppingList", … }',
      pasteCheck: "Vérifier la sauvegarde",
      invalidText: "Ce texte n'est pas une sauvegarde de ShoppingList.",
      import: "Importer un fichier",
      importHint:
        "Remplace toutes les données de l'application par celles d'une sauvegarde, après confirmation.",
      importTitle: "Remplacer toutes vos données\u00a0?",
      importText: (
        date: string,
        articles: number,
        lists: number,
        stores: number,
      ) =>
        `Sauvegarde du ${date}\u00a0: ${articles} articles, ${lists} liste${lists > 1 ? "s" : ""}, ${stores} magasin${stores > 1 ? "s" : ""}. Vos données actuelles seront remplacées\u00a0; elles sont d'abord gardées dans les copies automatiques, en bas de cet écran.`,
      importConfirm: "Remplacer mes données",
      invalid: "Ce fichier n'est pas une sauvegarde de ShoppingList.",
      newer:
        "Cette sauvegarde vient d'une version plus récente de l'application\u00a0: mettez d'abord l'application à jour.",
      replaceFailed:
        "Le remplacement a échoué\u00a0: vos données n'ont pas changé.",
      copies: {
        section: "Copies automatiques",
        hint: "Chaque jour, l'application garde une copie de vos données dans le téléphone, sur les 7 derniers jours\u00a0: pour revenir en arrière après une fausse manipulation, un import ou une mise à jour. Elles disparaissent avec l'application\u00a0: pour changer de téléphone, exportez un fichier.",
        none: "Aucune copie pour l'instant\u00a0: la première sera faite au prochain lancement de l'application.",
        title: (date: string, beforeReplace: boolean) =>
          date.charAt(0).toLocaleUpperCase("fr") +
          date.slice(1) +
          (beforeReplace ? ", avant remplacement" : ""),
        summary: (articles: number, lists: number, stores: number) =>
          `${articles} articles · ${lists} liste${lists > 1 ? "s" : ""} · ${stores === 0 ? "aucun magasin" : `${stores} magasin${stores > 1 ? "s" : ""}`}`,
        restoreTitle: (date: string) => `Revenir à la copie du ${date}\u00a0?`,
        restoreText:
          "Toutes vos données actuelles (listes, magasins, articles, historique) seront remplacées par celles de cette copie. Elles sont d'abord copiées, et les copies restent\u00a0: vous pourrez revenir en arrière.",
        restoreConfirm: "Restaurer cette copie",
      },
    },
    categories: {
      title: "Catégories",
      hint: "Noms, icônes et couleurs, fusion",
      count: (count: number) =>
        count > 1 ? `${count} articles` : `${count} article`,
      add: "Nouvelle catégorie",
      masked: "tous cachés",
      hide: "Cacher ses articles",
      hideHint:
        "Ils n'apparaissent plus dans le catalogue ni dans les suggestions, la catégorie non plus (la recherche les propose encore, marqués « Caché »). Ils restent dans les listes et les recettes qui les ont déjà. Désactivé, tous ses articles sont ré-affichés, même ceux cachés un par un.",
      newTitle: "Nouvelle catégorie",
      name: "Nom",
      create: "Créer la catégorie",
      nameTaken: "Une autre catégorie porte déjà ce nom.",
      shortName: "Nom court (facultatif)",
      shortNameHint:
        "Sert au titre des rayons qui la contiennent («\u00a0Pain · Café & thé +2\u00a0»).",
      coverIcon: "Icône du catalogue",
      coverHint: "Le dessin de la catégorie dans la grille du catalogue.",
      coverNone: "Aucune (icône des courses)",
      coverChange: "Changer l'icône catalogue",
      shoppingIcon: "Icône des courses",
      shoppingHint:
        "Repère la catégorie dans la liste, les courses, les rayons et les réglages.",
      system:
        "Catégorie de l'application\u00a0: elle ne peut pas être supprimée. Ses articles vont dans «\u00a0À placer\u00a0».",
      newHint:
        "Pensez à la ranger dans un rayon de chaque magasin (Magasins & rayons).",
      merge: "Fusionner avec une autre catégorie",
      mergeTitle: (name: string) => `Fusionner ${name} dans…`,
      mergeText:
        "La catégorie choisie reprend ses articles et ses rayons\u00a0; celle-ci disparaît.",
      merged: (from: string, into: string) => `${from} fusionnée dans ${into}`,
      delete: "Supprimer la catégorie",
      deleteTitle: (name: string) => `Supprimer ${name}\u00a0?`,
      deleteText: (count: number) =>
        count === 0
          ? "Elle ne contient aucun article."
          : `${count > 1 ? `Ses ${count} articles iront` : "Son article ira"} dans la catégorie choisie.`,
      moveTo: "Déplacer ses articles vers",
      deleted: (name: string) => `Catégorie ${name} supprimée`,
      done: "Terminé",
    },
    units: {
      title: "Unités",
      hint: "Poids, volumes, contenants et leurs abréviations",
      add: "Nouvelle unité",
      newTitle: "Nouvelle unité",
      singular: "Nom (singulier)",
      plural: "Pluriel",
      abbr: "Abréviation",
      abbrHint:
        "Facultative. Sans abréviation\u00a0: le nom en entier («\u00a02 sachets\u00a0»).",
      group: "Type",
      factor: (base: string) => `Valeur en ${base}`,
      factorHint: (base: string) =>
        `Combien de ${base} dans une unité\u00a0: 1000 pour un kilogramme. Permet de convertir.`,
      base: { mass: "grammes", volume: "millilitres" },
      step: "Pas des boutons − et +",
      create: "Créer l'unité",
      nameTaken: "Une autre unité porte déjà ce nom.",
      save: "Enregistrer",
      usage: (lines: number, articles: number) =>
        `Utilisée par ${articles} article${articles > 1 ? "s" : ""} et ${lines} ligne${lines > 1 ? "s" : ""}.`,
      delete: "Supprimer l'unité",
      deleteTitle: (name: string) => `Supprimer «\u00a0${name}\u00a0»\u00a0?`,
      deleteText:
        "Les articles et les lignes qui l'utilisent passent à l'unité choisie, la quantité convertie quand c'est possible.",
      replaceWith: "Remplacer par",
      deleted: (name: string) => `Unité «\u00a0${name}\u00a0» supprimée`,
    },
    icon: {
      title: "Icône",
      search: "Chercher une icône",
      none: "Aucune (initiales)",
      noResult: "Aucune icône ne correspond.",
      change: "Changer l'icône",
      featured: "Plats et desserts",
      others: "Toutes les icônes",
    },
    articles: {
      title: "Articles",
      hint: "Noms, catégories, unités, types, icônes",
      search: "Chercher un article",
      allCategories: "Toutes les catégories",
      count: (count: number) =>
        count > 1 ? `${count} articles` : `${count} article`,
      add: "Nouvel article",
      create: "Créer l'article",
      exists: (name: string) => `«\u00a0${name}\u00a0» existe déjà`,
      duplicates: "Doublons probables",
      duplicatesHint:
        "Même catégorie, même icône et noms proches. Fusionnez-les, ou indiquez à l'application qu'il s'agit bien de deux articles.",
      merge: "Fusionner",
      notDuplicate: "Ce ne sont pas des doublons",
      notDuplicateDone: "C'est noté, ils ne seront plus proposés",
      noResult: "Aucun article trouvé.",
      hiddenFilter: "Cachés",
    },
    article: {
      name: "Nom",
      nameTaken: "Un autre article porte déjà ce nom.",
      category: "Catégorie",
      unit: "Unité par défaut",
      unitHint:
        "Sans unité précisée, l'article prend celle que vous achetez le plus, à partir de 3 achats. Une unité ou une quantité choisie ici l'emporte.",
      unitFromUsage: (amount: string) =>
        `D'après vos achats\u00a0: ${amount} à l'ajout.`,
      unitChosen: "Choisie à la main\u00a0: elle l'emporte sur vos achats.",
      unitFollowUsage: "Suivre mes achats",
      quantity: "Quantité par défaut",
      quantityHint: "Ajoutée quand vous n'en précisez pas (vide\u00a0: 1).",
      note: "Note",
      notePlaceholder: "20 L pour la cuisine, 10 L pour la salle de bain",
      noteHint:
        "Affichée sous l'article dans vos listes et pendant les courses.",
      types: "Types",
      typesHint:
        "Les variétés qu'on peut choisir sur une ligne\u00a0: Gala, Golden…",
      newType: "Nouveau type",
      addType: "Ajouter le type",
      removeType: (type: string) => `Retirer le type ${type}`,
      aliases: "Autres noms",
      aliasesHint:
        "Pour le trouver aussi sous ces noms en tapant\u00a0: sopalin, pdt, coca…",
      newAlias: "Autre nom",
      addAlias: "Ajouter le nom",
      removeAlias: (alias: string) => `Retirer le nom ${alias}`,
      favorite: "Favori",
      favoriteHint: "Toujours en tête du catalogue.",
      hidden: "Caché",
      hiddenHint:
        "N'apparaît plus dans le catalogue ni dans les suggestions. La recherche le propose encore, marqué « Caché » : le choisir le ré-affiche. Reste dans les listes et les recettes qui l'ont déjà.",
      categoryMasked: (category: string) =>
        `Les autres articles de «\u00a0${category}\u00a0» sont cachés.`,
      season: "Mois de saison",
      seasonHint: (region: string) =>
        `Les mois où il est de saison là où vous faites vos courses (${region}). Touchez un mois pour l'ajouter ou le retirer. Aucun mois ou les douze\u00a0: pas de pastille «\u00a0de saison\u00a0».`,
      countable: "Se compte à la pièce",
      countableHint:
        "Un nombre tapé seul compte des pièces\u00a0: 3\u00a0pommes. Sinon, des portions de la quantité par défaut\u00a0: 2\u00a0beurres → 500\u00a0g.",
      merge: "Fusionner avec un autre article",
      mergeTitle: (name: string) => `Fusionner dans ${name}`,
      mergeSearch: "Article à fusionner",
      mergeText: (keep: string, other: string) =>
        `${other} disparaît\u00a0: ses lignes et son historique passent à ${keep}, et «\u00a0${other}\u00a0» devient un autre nom de ${keep}.`,
      mergeConfirm: "Fusionner",
      merged: (other: string, keep: string) => `${other} fusionné dans ${keep}`,
      keep: (name: string) => `Garder ${name}`,
      delete: "Supprimer l'article",
      deleteTitle: (name: string) => `Supprimer ${name}\u00a0?`,
      deleteText: (lists: number, recipes: number) => {
        const where = [
          lists > 1 ? `des ${lists} listes` : lists === 1 ? "de la liste" : "",
          recipes > 1
            ? `des ${recipes} recettes`
            : recipes === 1
              ? "de la recette"
              : "",
        ].filter(Boolean);
        return where.length === 0
          ? "Il disparaît du catalogue. L'historique de vos courses reste."
          : `Il disparaît du catalogue et ${where.join(" et ")} où il se trouve. L'historique de vos courses reste.`;
      },
      deleted: (name: string) => `${name} supprimé`,
      missing: "Cet article n'existe plus.",
      edit: "Modifier l'article",
    },
    stores: {
      title: "Magasins & rayons",
      hint: "Rayons, leur ordre et les catégories de chacun",
      aisles: (count: number) =>
        count > 1 ? `${count} rayons` : `${count} rayon`,
      add: "Nouveau magasin",
      emptyTitle: "Aucun magasin pour l'instant",
      emptyText:
        "Le premier se crée au premier «\u00a0Commencer les courses\u00a0», et ses rayons se rangent pendant vos courses. Vous pouvez aussi le préparer d'ici.",
      newTitle: "Nouveau magasin",
      name: "Nom du magasin",
      from: "Rayons de départ",
      fromCopy: "Une copie",
      fromEmpty: "Aucun rayon",
      emptyHint:
        "Ses rayons se rangent pendant vos premières courses\u00a0: touchez un article au moment où vous le prenez, et «\u00a0Changer de rayon\u00a0» quand vous en changez.",
      copyOf: "Copier les rayons de",
      create: "Créer le magasin",
    },
    store: {
      name: "Nom",
      learn: "Apprendre l'ordre de mes courses",
      learnHint:
        "À la fin des courses, les rayons parcourus prennent l'ordre de votre passage.",
      aisles: "Rayons",
      aislesHint:
        "Faites glisser la poignée pour changer l'ordre\u00a0; touchez un rayon pour voir ses catégories.",
      reorder: (name: string) => `Déplacer ${name}`,
      categories: (count: number) =>
        count === 0
          ? "Aucune catégorie"
          : count > 1
            ? `${count} catégories`
            : "1 catégorie",
      always: "toujours en dernier",
      addAisle: "Nouveau rayon",
      unattached: "Catégories non rattachées",
      unattachedHint:
        "Leurs articles vont dans «\u00a0À placer\u00a0». Touchez-en une pour la ranger.",
      place: (category: string) => `Ranger ${category}`,
      placeHint: "Dans quel rayon\u00a0? Elle y sera principale.",
      overrides: "Exceptions",
      overridesHint:
        "Articles rangés ailleurs que dans le rayon de leur catégorie, pour ce magasin.",
      removeOverride: (name: string) => `Retirer l'exception de ${name}`,
      overrideRemoved: (name: string) =>
        `${name} retourne dans le rayon de sa catégorie`,
      delete: "Supprimer le magasin",
      deleteTitle: (name: string) => `Supprimer «\u00a0${name}\u00a0»\u00a0?`,
      deleteText:
        "Ses rayons et ses exceptions seront supprimés. Vos listes et l'historique de vos courses restent.",

      deleteShopping:
        "Des courses sont en cours dans ce magasin\u00a0: terminez-les d'abord.",
      deleted: (name: string) => `«\u00a0${name}\u00a0» supprimé`,
      edit: "Modifier ce magasin",
      missing: "Ce magasin n'existe plus.",
    },
    aisle: {
      title: "Rayon",
      name: "Nom du rayon (facultatif)",
      nameHint:
        "Sans nom, son titre vient de ses catégories (indiqué en gris).",
      description: "Repère (facultatif)",
      descriptionPlaceholder: "Au fond du magasin, à côté des caisses…",
      categories: "Catégories",
      categoriesHint:
        "Pleine\u00a0: rayon principal de la catégorie (ses articles y vont). Contour\u00a0: elle s'y trouve aussi.",
      primary: "principale",
      secondary: "aussi ici",
      makePrimary: (category: string) => `${category}\u00a0: rendre principale`,
      makeSecondary: (category: string) =>
        `${category}\u00a0: rendre secondaire`,
      removeCategory: (category: string) => `Retirer ${category}`,
      addCategory: "Ajouter une catégorie",
      chooseCategory: "Choisir une catégorie",
      unsortedHint:
        "Les articles dont la catégorie n'a pas encore de rayon dans ce magasin. En courses, touchez-les au moment où vous les prenez\u00a0: ils se rangent dans le rayon où vous êtes.",
      merge: "Fusionner avec un autre rayon",
      mergeTitle: (name: string) => `Fusionner ${name} dans…`,
      mergeText:
        "Le rayon choisi reçoit toutes ses catégories\u00a0; celui-ci disparaît.",
      merged: (from: string, into: string) => `${from} fusionné dans ${into}`,
      delete: "Supprimer le rayon",
      deleteTitle: (name: string) => `Supprimer ${name}\u00a0?`,
      deleteText:
        "Les catégories dont c'est le rayon principal iront dans «\u00a0À placer\u00a0».",
      deletePromote:
        "Ou dans un de leurs rayons secondaires quand elles en ont un",
      deleted: (label: string) => `${label} supprimé`,
      done: "Terminé",
    },
  },
  recipes: {
    title: "Recettes",
    search: "Rechercher une recette",
    create: "Nouvelle recette",
    menu: "Actions sur les recettes",
    menuDescription: "Ajouter une recette",
    count: (count: number) =>
      count > 1 ? `${count} recettes` : count === 1 ? "1 recette" : "Recettes",
    noResult: "Aucune recette ne correspond.",
    emptyTitle: "Aucune recette",
    emptyText:
      "Notez une recette une fois\u00a0: ses ingrédients s'ajoutent ensuite à votre liste, pour le nombre de personnes voulu.",
    newTitle: "Nouvelle recette",
    name: "Nom",
    namePlaceholder: "Cake aux olives",
    yield: "Pour",
    yieldUnit: "Unité",
    // Unités de rendement proposées, chacune avec sa quantité habituelle.
    yieldUnits: [
      { unit: "personnes", usual: 4 },
      { unit: "parts", usual: 6 },
      { unit: "cake", usual: 1 },
      { unit: "tarte", usual: 1 },
      { unit: "gâteau", usual: 1 },
      { unit: "pièces", usual: 12 },
    ],
    createSubmit: "Créer la recette",
    missing: "Cette recette n'existe plus.",
    serves: (amount: string) => `Pour ${amount}`,
    edit: "Modifier",
    editDone: "OK",
    ingredients: "Ingrédients",
    noIngredients: "Aucun ingrédient pour l'instant.",
    noIngredientsEdit:
      "Ajoutez les ingrédients avec la barre du bas\u00a0: «\u00a0200 g de farine, 3 œufs\u00a0».",
    steps: "Étapes",
    noSteps: "Aucune étape notée.",
    stepsPlaceholder: "1. Préchauffer le four à 180 °C…",
    optional: "facultatif",
    fixed: "quantité fixe",
    addPlaceholder: "Ajouter un ingrédient…",
    addLabel: "Ajouter l'ingrédient",
    addToList: "Ajouter à une liste",
    duplicate: "Dupliquer",
    duplicateTitle: (name: string) => `Dupliquer «\u00a0${name}\u00a0»`,
    duplicateName: "Nom de la nouvelle recette",
    duplicateSubmit: "Créer la copie",
    duplicated: (name: string) => `«\u00a0${name}\u00a0» créée`,
    delete: "Supprimer la recette",
    deleteTitle: (name: string) => `Supprimer «\u00a0${name}\u00a0»\u00a0?`,
    deleteText:
      "Les ingrédients déjà ajoutés à vos listes y restent. La recette, elle, ne pourra pas être récupérée.",
    deleted: (name: string) => `«\u00a0${name}\u00a0» supprimée`,
    /** Icônes de plats (`src/icons/dishes`) : libellé et mots-clés pour la recherche. */
    dishes: {
      soupe: { label: "Soupe", keywords: ["velouté", "potage", "bouillon"] },
      cake: { label: "Cake", keywords: ["cake salé", "cake sucré"] },
      tarte: { label: "Tarte", keywords: ["tarte aux pommes", "tarte sucrée"] },
      gateau: {
        label: "Gâteau",
        keywords: ["gâteau au chocolat", "anniversaire", "layer cake"],
      },
      gratin: { label: "Gratin", keywords: ["gratin dauphinois", "four"] },
      "salade-composee": {
        label: "Salade composée",
        keywords: ["salade", "crudités"],
      },
    } as Record<string, { label: string; keywords: string[] } | undefined>,
    ingredient: {
      optional: "Facultatif",
      optionalHint: "décoché au moment d'ajouter la recette à une liste",
      fixed: "Quantité fixe",
      fixedHint:
        "ne change pas avec le nombre de personnes\u00a0: un pot de crème pour la raclette",
      remove: "Retirer",
      done: "OK",
    },
    add: {
      title: (name: string) => `Ajouter «\u00a0${name}\u00a0»`,
      into: (list: string) => `Dans la liste «\u00a0${list}\u00a0».`,
      list: "Dans la liste",
      amount: "Pour",
      less: "Moins",
      more: "Plus",
      ingredients: "Ingrédients",
      hint: "Décochez ce que vous avez déjà.",
      isNew: "à ajouter",
      merged: (before: string, after: string) => `déjà ${before} → ${after}`,
      note: (before: string) => `déjà ${before}, ajouté en note`,
      empty: "Cette recette n'a pas encore d'ingrédient.",
      apply: (count: number) =>
        count > 1
          ? `Ajouter ${count} ingrédients`
          : count === 1
            ? "Ajouter 1 ingrédient"
            : "Rien à ajouter",
      done: (count: number, list: string) =>
        count > 1
          ? `${count} ingrédients ajoutés à «\u00a0${list}\u00a0»`
          : `1 ingrédient ajouté à «\u00a0${list}\u00a0»`,
    },
  },
  season: {
    badge: "De saison",
    months: [
      "janv.",
      "févr.",
      "mars",
      "avr.",
      "mai",
      "juin",
      "juil.",
      "août",
      "sept.",
      "oct.",
      "nov.",
      "déc.",
    ],
    monthNames: [
      "janvier",
      "février",
      "mars",
      "avril",
      "mai",
      "juin",
      "juillet",
      "août",
      "septembre",
      "octobre",
      "novembre",
      "décembre",
    ],
  },
  catalog: {
    title: "Catalogue",
    search: "Chercher un article",
    favorites: "Favoris",
    usual: "Habituels",
    categories: "Catégories",
    seasonFilter: (month: string) => `De saison (${month})`,
    seasonEmpty: "Aucun article de saison ce mois-ci.",
    noResult: "Aucun article trouvé.",
    emptyCategory: "Aucun article ici",
    emptyCategoryText:
      "Tapez le nom d'un nouvel article dans la barre d'ajout de la liste pour le créer, ou passez par Réglages → Articles.",
    suggestions: "Articles trouvés",
    added: (name: string) => `${name} ajouté à la liste`,
    showAll: (count: number) => `Voir les ${count} résultats`,
    categoryResult: (count: number) =>
      `Catégorie · ${count > 1 ? `ses ${count} articles` : "son article"}`,
    back: "Catalogue",
    quantityTitle: (name: string) => name,
    otherType: "Ajouter une autre sorte",
    removeLine: (label?: string) =>
      label ? `Retirer la ligne «\u00a0${label}\u00a0»` : "Retirer de la liste",
    remove: "Retirer de la liste",
    done: "Terminé",
    count: (count: number) =>
      count > 1 ? `${count} articles` : `${count} article`,
  },
  tour: {
    open: "Rien oublié\u00a0? Faire le tour",
    openHint: (count: number) =>
      count > 1
        ? `${count} articles à racheter`
        : `${count} article à racheter`,
    title: "Faire le tour",
    restock: "À racheter",
    restockIntro:
      "Vous en reprenez d'habitude à ce rythme\u00a0: c'est peut-être le moment.",
    restockDone: "Rien d'autre à racheter pour l'instant.",
    rhythm: (every: number, ago: number) =>
      // Insécables : la coupure tombe après « · », jamais dans « tous les 7 jours ».
      `Il y a ${days(ago)} · tous\u00a0les\u00a0${days(every)}`,
    notThisTime: "Pas cette fois",
    notThisTimeLabel: (name: string) => `Pas cette fois\u00a0: ${name}`,
    categoryIntro:
      "Ce que vous prenez d'habitude. Un toucher l'ajoute à la liste.",
    wholeCategory: (name: string) => `Voir tous les articles\u00a0: ${name}`,
    step: (index: number, total: number) => `${index}/${total}`,
    previous: "Précédent",
    nextTo: (name: string) => `Suivant\u00a0: ${name}`,
    finish: "Terminer",
    emptyTitle: "Pas encore d'habitudes",
    emptyText:
      "Après quelques courses terminées, l'application saura ce que vous prenez souvent et vous le proposera ici.",
    backToList: "Retour à la liste",
  },
  settings: {
    title: "Réglages",
    dataIntro:
      "Le cœur de l'application\u00a0: vos articles, leurs catégories, les rayons de vos magasins. Tout se modifie ici.",
    counts: {
      articles: (n: number) => (n > 1 ? `${n} articles` : `${n} article`),
      categories: (n: number) => (n > 1 ? `${n} catégories` : `${n} catégorie`),
      stores: (n: number) =>
        n === 0 ? "Aucun magasin" : n > 1 ? `${n} magasins` : "1 magasin",
      units: (n: number) => (n > 1 ? `${n} unités` : `${n} unité`),
    },
    preferences: {
      title: "Préférences",
      hint: "Sons, écran allumé, thème, langue",
    },
    sectionFeatures: "Fonctionnalités",
    sectionApp: "Application",
    sectionDisplay: "Affichage",
    theme: {
      title: "Thème",
      hint: "Automatique\u00a0: suit le réglage clair ou sombre du téléphone.",
      options: { auto: "Automatique", dark: "Sombre", light: "Clair" },
    },
    language: {
      title: "Langue",
      hint: "L'application redémarre dans la langue choisie.",
      /** Titre de la confirmation, selon la langue choisie. */
      confirmTitle: {
        fr: "Passer au fran\u00e7ais\u00a0?",
        en: "Passer \u00e0 l'anglais\u00a0?",
        es: "Passer \u00e0 l'espagnol\u00a0?",
      },
      confirmText:
        "Les articles, catégories et unités du catalogue de départ que vous n'avez pas renommés prennent leur nom dans cette langue, comme la première liste. Ce que vous avez créé ou renommé garde son nom.",
      confirm: "Changer de langue",
    },
    region: {
      title: "Région des saisons",
      hint: "L'endroit où vous faites vos courses\u00a0: il donne les mois de saison des fruits, légumes et herbes.",
      /** Régions, dans l'ordre des choix (`regions`, src/domain/season.ts). */
      options: {
        fr: "France métropolitaine",
        "fr-se": "Sud-Est de la France",
        be: "Belgique",
        lu: "Luxembourg",
        ch: "Suisse",
        gb: "Royaume-Uni",
        ie: "Irlande",
        es: "Espagne",
        pt: "Portugal",
        it: "Italie",
        south: "Hémisphère sud",
      },
      confirmTitle: "Changer les mois de saison\u00a0?",
      confirmText:
        "Les fruits, légumes et herbes du catalogue de départ prennent les mois de saison de cette région, même ceux que vous avez changés dans leur fiche. Les articles que vous avez créés gardent les leurs.",
      confirm: "Changer de région",
    },
    about: "À propos",
    unavailable: "Non disponible sur ce téléphone",
    sounds: {
      title: "Sons",
      hint: "Petits sons quand vous ajoutez, cochez ou terminez un rayon.",
      stateOff: "Désactivés",
      stateAll: "Activés",
      stateSome: (on: number, total: number) => `${on} sons sur ${total}`,
    },
    keepScreenOn: {
      title: "Écran allumé",
      hint: "Seulement sur deux écrans\u00a0: le mode courses et la fiche d'une recette. Ailleurs, le téléphone se met en veille comme d'habitude.",
    },
  },
  soundsPage: {
    title: "Sons",
    master: "Sons de l'application",
    silentIos:
      "Le mode silencieux de l'iPhone a toujours le dernier mot\u00a0: quand il est activé, aucun son n'est joué, même si les sons de l'application sont activés.",
    silentOther:
      "Le volume des sons est celui du multimédia du téléphone\u00a0: baissez-le pour les rendre plus discrets.",
    listen: (label: string) => `Écouter «\u00a0${label}\u00a0»`,
    events: {
      add: "Ajout d'un article",
      check: "Article coché",
      aisleDone: "Rayon terminé",
      done: "Courses terminées",
      remove: "Suppression",
      error: "Action impossible",
    },
  },
  about: {
    title: "À propos",
    tagline:
      "Une liste de courses qui se range toute seule dans l'ordre de votre parcours en magasin.",
    version: "Version",
    build: "Compilée le",
    source: "Code source",
    donate: "Soutenir l'application",
    donateHint: "Un petit don sur Ko-fi, sans obligation",
    licences: "Licences",
    licencesHint: "Bibliothèques utilisées par l'application",
    releaseNotes: "Nouveautés",
    releaseNotesHint: "Ce qui a changé à chaque version",
    channels: {
      production: "",
      preprod: "préproduction",
      preview: "aperçu",
      dev: "développement",
    } as Record<string, string>,
    updates: {
      check: "Rechercher une mise à jour",
      checking: "Recherche…",
      upToDate: "L'application est à jour.",
      available:
        "Une nouvelle version est prête\u00a0: touchez «\u00a0Mettre à jour\u00a0» en bas de l'écran.",
      failed:
        "Pas de réponse du serveur. Vérifiez votre connexion et réessayez.",
      unavailable:
        "Mises à jour indisponibles dans cette version de développement.",
    },
  },
  devUi: {
    title: "Maquette",
    link: "Maquette des composants",
    linkHint: "Hors production\u00a0: couleurs, icônes, sons",
    intro:
      "Aperçu des éléments de l'application avec de fausses données, pour valider le rendu sur le téléphone.",
    colors: "Couleurs",
    aisleColors: "Couleurs des rayons",
    typography: "Typographie",
    typeTitle: "Titre d'écran",
    typeBody: "Texte d'une ligne de liste",
    typeMuted: "Texte secondaire\u00a0: notes, types, descriptions",
    buttons: "Boutons",
    letsGo: "Commencer les courses",
    outline: "Secondaire",
    delete: "Supprimer",
    confirmDelete: "Oui, supprimer",
    disabled: "Désactivé",
    listen: "Écouter",
    toggle: "Interrupteur",
    list: "Liste rangée par catégorie",
    shopping: "Mode courses",
    shoppingHint:
      "Touchez une ligne pour la cocher\u00a0: elle glisse en bas du rayon.",
    catalog: "Catalogue",
    fields: "Champs et choix",
    nameLabel: "Nom",
    namePlaceholder: "Lait demi-écrémé",
    tip: "Bulle d'aide",
    tipOpen: "Montrer une bulle",
    tipTitle: "Une bulle d'aide",
    tipText: "Elle montre un élément de l'écran et dit à quoi il sert.",
    tipAction: "J'ai compris",
    sheet: "Panneau",
    openSheet: "Ouvrir le panneau",
    sheetTitle: "Lait",
    sheetText: "Déjà dans la liste\u00a0: 6 litres.",
    sheetAdd: "Ajouter 1 litre",
    sheetNothing: "Ne rien faire",
    sounds: "Sons",
    soundsHint: "Les sons de l'application, à écouter un par un.",
    icons: (count: number) => `Icônes d'articles (${count})`,
    iconsHint:
      "Le pack embarqué dans l'application, disponible hors ligne. Un monogramme remplace les icônes manquantes.",
    addBar: "Barre d'ajout",
    addPlaceholder: "Ajouter un ou plusieurs articles…",
    add: "Ajouter",
    added: (text: string) => `«\u00a0${text}\u00a0» ajouté (maquette)`,
  },
  licences: {
    title: "Licences",
    intro:
      "ShoppingList est construite avec ces bibliothèques libres. Touchez une ligne pour lire sa licence.",
    unknown: "licence non précisée",
    packages: (count: number) => `${count} bibliothèques`,
    noText: "Texte de licence non fourni par la bibliothèque.",
    unavailable: "Liste disponible dans la version installée de l'application.",
  },
  /**
   * Nouveautés de chaque version, écrites pour l'utilisateur (pas les messages de commit).
   * La plus récente en premier ; `npm run release` refuse de publier une version absente d'ici.
   */
  releaseNotes: {
    title: "Nouveautés",
    version: (version: string) => `Version ${version}`,
    versions: [
      {
        version: "1.8.1",
        date: "2026-12-11",
        items: ["Corrections de bugs."],
      },
      {
        version: "1.8.0",
        date: "2026-12-11",
        items: [
          "Un article peut avoir une note\u00a0: elle s'affiche sous l'article dans vos listes et pendant les courses.",
        ],
      },
      {
        version: "1.7.0",
        date: "2026-12-07",
        items: [
          "Nouvelle apparence\u00a0: votre parcours dessiné comme une ligne de rayons, nouvelles icônes et nouveau logo.",
          "Un article peut être caché sans être supprimé.",
          "Un lien pour soutenir l'application, dans Réglages → À propos.",
        ],
      },
      {
        version: "1.6.0",
        date: "2026-12-01",
        items: [
          "Un tutoriel accompagne le premier usage, et l'aide est revue.",
        ],
      },
      {
        version: "1.5.1",
        date: "2026-11-30",
        items: [
          "Démarrage plus rapide, corrections de bugs, améliorations de l'accessibilité et de l'expérience utilisateur.",
        ],
      },
      {
        version: "1.5.0",
        date: "2026-11-29",
        items: [
          "L'application existe en espagnol.",
          "Nouvelles régions des saisons\u00a0: Espagne, Portugal et Italie.",
        ],
      },
      {
        version: "1.4.0",
        date: "2026-11-28",
        items: [
          "Les mois de saison suivent la région où vous faites vos courses.",
        ],
      },
      {
        version: "1.3.0",
        date: "2026-11-27",
        items: ["L'application existe en anglais."],
      },
      {
        version: "1.2.2",
        date: "2026-11-24",
        items: ["Corrections de bugs et améliorations graphiques."],
      },
      {
        version: "1.2.1",
        date: "2026-11-23",
        items: ["Glissé pour supprimer une ligne plus fiable."],
      },
      {
        version: "1.2.0",
        date: "2026-11-23",
        items: [
          "«\u00a0Rien oublié\u00a0? Faire le tour\u00a0»\u00a0: ce qu'il est temps de racheter, puis vos articles habituels.",
          "Les fruits, légumes et herbes de saison sont signalés.",
          "Un article ajouté prend l'unité que vous achetez le plus pour lui.",
        ],
      },
      {
        version: "1.1.1",
        date: "2026-11-19",
        items: [
          "Recettes\u00a0: nouvelles unités et ajout à la liste plus juste.",
          "Une liste à puces se colle d'un coup dans la barre d'ajout.",
        ],
      },
      {
        version: "1.1.0",
        date: "2026-11-19",
        items: ["Partage d'une liste ou d'une recette par message."],
      },
      {
        version: "1.0.1",
        date: "2026-11-16",
        items: [
          "Corrections de bugs et améliorations de l'expérience utilisateur.",
        ],
      },
      {
        version: "1.0.0",
        date: "2026-11-16",
        items: [
          "Votre liste de courses, rangée par rayon dans l'ordre de votre parcours en magasin.",
          "Ajout rapide au clavier ou en dictée.",
          "Recettes\u00a0: leurs ingrédients s'ajoutent à la liste.",
          "Plusieurs listes, thème sombre ou clair, et l'application fonctionne sans connexion.",
        ],
      },
    ],
  },
  install: {
    title: "Installer l'application",
    intro:
      "ShoppingList s'utilise comme une application installée sur votre écran d'accueil\u00a0: plein écran, hors ligne, et vos données restent sur votre téléphone.",
    iosWarning:
      "Sur iPhone, l'application installée et le navigateur ne partagent pas leurs données\u00a0: installez-la avant de commencer.",
    iosChromeSteps: [
      "Touchez le bouton Partager dans la barre d'adresse de Chrome.",
      "Choisissez «\u00a0Ajouter à l'écran d'accueil\u00a0».",
      "Touchez «\u00a0Ajouter\u00a0», puis ouvrez l'application depuis son icône.",
    ],
    iosSafariSteps: [
      "Touchez le bouton Partager en bas de l'écran.",
      "Choisissez «\u00a0Sur l'écran d'accueil\u00a0».",
      "Touchez «\u00a0Ajouter\u00a0», puis ouvrez l'application depuis son icône.",
    ],
    androidButton: "Installer l'application",
    androidManual:
      "Si le bouton reste grisé\u00a0: menu ⋮ de Chrome → «\u00a0Installer l'application\u00a0».",
    otherText:
      "Utilisez le menu de votre navigateur pour installer l'application, s'il le permet.",
    continue: "Continuer dans le navigateur",
  },
  update: {
    available: "Nouvelle version disponible",
    availableVersion: (version: string) => `Version ${version} disponible`,
    action: "Mettre à jour",
    applying: "Mise à jour…",
  },
} as const;
