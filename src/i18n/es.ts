import type { Texts } from "./index";

/**
 * Tous les textes de l'interface en espagnol (d'Espagne, tutoiement, jamais
 * « vosotros »). Même forme que `fr.ts`, vérifiée par le type `Texts` :
 * aucun texte ne peut manquer. Guillemets « » sans espace, points ¿ ? et ¡ !.
 */

/** Espace insécable, pour garder ensemble « 7 días ». */
const nbsp = String.fromCharCode(160);

/** « 1 día », « 7 días » (espace insécable). */
const days = (count: number) =>
  count === 1 ? `${count}${nbsp}día` : `${count}${nbsp}días`;

/** « 1 artículo », « 3 artículos ». */
const items = (count: number) =>
  count === 1 ? `${count} artículo` : `${count} artículos`;

/** Pluriel d'un mot selon le nombre : « lista » → « listas », « unidad » → « unidades ». */
const plural = (count: number, word: string, many = `${word}s`) =>
  count === 1 ? word : many;

export const es: Texts = {
  appName: "ShoppingList",
  defaults: {
    listName: "Lista 1",
    unsortedAisle: "Por colocar",
  },
  aisles: {
    kicker: "Pasillo",
    label: (title: string) => `Pasillo ${title}`,
    into: (title: string) => `en el pasillo ${title}`,
    newAisle: "Pasillo nuevo",
    unplaced: "Por colocar",
    intoUnplaced: "en «Por colocar»",
  },
  help: {
    title: "Ayuda",
    hint: "Cómo se usa, lo que la app organiza sola",
    advice: {
      title: "Consejo para empezar bien",
      text: "En tus primeras compras en una tienda, sigue siempre el mismo recorrido y marca cada artículo al cogerlo, no todos en la caja: la app aprende antes tu tienda. Más adelante, puedes fijar el orden si te conviene.",
    },
    sections: [
      {
        title: "Llenar la lista",
        points: [
          "Escribe «2 barras de pan, mantequilla» en la barra de abajo: los artículos se añaden con su cantidad, ordenados por categoría.",
          "Varios artículos a la vez: sepáralos con una coma o con «y». Con el dictado (el micrófono del teclado), di «y» (o «luego», «coma») entre dos artículos: si no, todo se convierte en un solo artículo.",
          "¿Un tipo concreto? Escríbelo después del nombre («manzanas gala») o elígelo en las sugerencias. Para otro tipo de un artículo que ya está en la lista, añádelo otra vez y elige «de otro tipo»: tendrá su propia línea y su propia cantidad.",
          "En el Catálogo, un toque añade un artículo y una pulsación larga abre su ficha. Tus favoritos y tus habituales salen primero.",
          "Toca una línea para cambiar su cantidad, su nota o los tipos que te valen; deslízala a la izquierda para quitarla.",
          "Varias listas: toca el nombre de la lista arriba. El menú ⋯ actúa sobre la lista mostrada: completarla con otra lista, compartirla, pegar una lista recibida, vaciarla.",
          "«¿Se te olvida algo? Repasa», encima de la lista: primero lo que toca volver a comprar («Esta vez no» lo aparta hasta tu próxima compra), luego tus artículos habituales, categoría por categoría.",
          "La hoja verde señala una fruta, una verdura o una hierba de temporada este mes; el filtro «De temporada» del Catálogo las muestra todas. Sus meses se cambian en la ficha del artículo.",
        ],
      },
      {
        title: "Hacer la compra",
        points: [
          "«Vamos», luego elige la tienda, o escribe su nombre la primera vez.",
          "Toca un artículo en cuanto esté en el carro. Deslízalo si no había; mantén pulsado para pasarlo a otro pasillo; toca la cantidad para corregirla.",
          "Primera compra en una tienda: todo está «Por colocar». Marca los artículos en el orden en que los coges y toca «Pasillo siguiente» al cambiar de pasillo: la app construye tu tienda.",
          "Un artículo añadido en la tienda cuyo pasillo ya has pasado te espera arriba, en «Por coger».",
          "✕ arriba: sales del modo compra sin terminar, y puedes retomarla donde la dejaste.",
        ],
      },
      {
        title: "Terminar y reabrir",
        points: [
          "«Terminar»: los artículos comprados salen de la lista, los que faltaban se quedan para la próxima vez.",
          "¿Se te olvidó algo en la caja? «Reabrir la compra», el mismo día, desde la lista.",
        ],
      },
      {
        title: "Recetas",
        points: [
          "Pestaña Recetas: una receta tiene sus ingredientes, para un número de personas, y sus pasos. Las cucharadas y las pizcas se entienden.",
          "«Añadir a una lista»: di para cuántas personas y las cantidades se ajustan. Marca lo que necesitas; los ingredientes opcionales llegan sin marcar.",
        ],
      },
      {
        title: "Compartir",
        points: [
          "Menú ⋯ → «Compartir la lista»: un mensaje legible, con un enlace, entre iPhone y Android. Una receta se comparte desde su ficha.",
          "¿Te han enviado una lista? Copia el mensaje y luego ⋯ → «Pegar una lista» (o Recetas → «Pegar una receta»). En Android, tocar el enlace suele bastar.",
        ],
      },
      {
        title: "Lo que la app organiza sola",
        points: [
          "El orden de los pasillos y de los artículos, según el orden en que marcas, tienda por tienda.",
          "El pasillo de un artículo: el de su categoría, salvo si lo has puesto en otro sitio.",
          "La unidad de un artículo añadido sin ella: la que más compras para él, tras 3 compras, con la cantidad que sueles coger. Una unidad o una cantidad elegida en su ficha tiene prioridad.",
          "Tus costumbres: lo que compras a menudo sale primero en la búsqueda y en «Habituales» del Catálogo; lo que toca volver a comprar sale arriba, según cada cuánto lo compras.",
          "Si el orden de una tienda te conviene, fíjalo: Ajustes → Tiendas y pasillos → tu tienda → desactiva «Aprender el orden de mis compras».",
        ],
      },
      {
        title: "Tus datos",
        points: [
          "Todo se queda en tu móvil: sin cuenta, sin servidor, y la app funciona sin conexión.",
          "Antes de cambiar de móvil, exporta tus datos: Ajustes → Copia de seguridad. La app también guarda una copia al día, para recuperarla tras un error.",
        ],
      },
    ],
  },
  tips: {
    place:
      "Toca un artículo en cuanto esté en el carro: la app recuerda en qué pasillo está.",
    next: "¿Cambias de pasillo? Toca aquí: los siguientes artículos irán al pasillo nuevo.",
    stored:
      "Tu tienda está guardada: la próxima vez, tu lista seguirá tu recorrido.",
    reset: "Volver a ver el tutorial",
    resetAction: "Ver",
    resetHint:
      "La bienvenida, la visita de la lista y las burbujas del modo compra volverán a aparecer.",
  },
  guide: {
    next: "Siguiente",
    skip: "Saltar",
    finish: "Entendido",
    ok: "OK",
    progress: (step: number, total: number) => `${step}/${total}`,
    list: [
      {
        title: "Añade tus artículos",
        text: "Escribe «2 barras de pan y mantequilla»: varios artículos a la vez, con su cantidad. El micrófono del teclado también funciona.",
      },
      {
        title: "El Catálogo",
        text: "Todos los artículos por categoría, con tus favoritos y tus habituales: un toque añade uno a la lista.",
      },
      {
        title: "Tus listas",
        text: "Toca el nombre de la lista para cambiar de lista o crear otra. El menú ⋯ sirve para compartirla o pegar una lista recibida.",
      },
      {
        title: "Tus recetas",
        text: "Añade sus ingredientes a la lista, para las personas que quieras.",
      },
      {
        title: "En la tienda",
        text: "«Vamos», encima de la lista, ordena tus artículos por pasillo. Marca cada uno al cogerlo. Lo demás está en Ajustes → Ayuda.",
      },
    ],
  },
  welcome: {
    label: "Bienvenida",
    skip: "Saltar",
    next: "Siguiente",
    start: "Empezar",
    cards: [
      {
        title: "Escribe como hablas",
        text: "«2 barras de pan, mantequilla y 6 huevos»: escribe o dicta tu lista, y los artículos se ordenan solos.",
      },
      {
        title: "La app aprende tu tienda",
        text: "En la tienda, marca cada artículo al cogerlo. La próxima vez, tu lista sigue tu recorrido, pasillo a pasillo.",
      },
      {
        title: "Todo se queda en tu móvil",
        text: "Sin cuenta, sin servidor, y funciona sin conexión. Antes de cambiar de móvil, exporta tus datos desde Ajustes.",
      },
    ],
  },
  sheet: { close: "Cerrar", back: "Atrás" },
  sortable: {
    instructions:
      "Para mover este elemento, pulsa Espacio o Intro y luego las flechas arriba y abajo. Espacio o Intro para soltarlo, Escape para cancelar.",
    picked: (name: string) => `${name} cogido.`,
    over: (name: string, position: number, count: number) =>
      `${name}: posición ${position} de ${count}.`,
    dropped: (name: string, position: number, count: number) =>
      `${name} soltado en la posición ${position} de ${count}.`,
    cancelled: (name: string) =>
      `Movimiento cancelado: ${name} se queda donde estaba.`,
  },
  toast: { close: "Cerrar el mensaje" },
  startup: {
    title: "No se pueden abrir tus datos",
    text: "Puede que el almacenamiento del teléfono esté lleno o que la navegación privada lo bloquee. Libera espacio o abre la app con normalidad y vuelve a cargarla.",
    reload: "Volver a cargar",
  },
  screenError: {
    title: "No se ha podido abrir esta pantalla",
    text: "Comprueba tu conexión y vuelve a cargar la app. Tus datos no se han tocado.",
    reload: "Volver a cargar",
    home: "Volver a la lista",
  },
  search: { clear: "Borrar la búsqueda" },
  markdown: {
    toolbar: "Formato",
    bold: "Negrita",
    heading: "Título",
    bullets: "Lista con viñetas",
    numbers: "Lista numerada",
  },
  tabs: {
    navigation: "Navegación principal",
    list: "Lista",
    catalog: "Catálogo",
    recipes: "Recetas",
    settings: "Ajustes",
  },
  list: {
    loading: "Cargando…",
    emptyTitle: "Tu lista está vacía",
    emptyText:
      "Añade un artículo con la barra de abajo («2 barras de pan, mantequilla») o recorre el catálogo.",
    openCatalog: "Abrir el catálogo",
    chooseList: "Cambiar de lista",
    menu: "Acciones de la lista",
    addPlaceholder: "Añade uno o varios artículos…",
    addLabel: "Añadir",
    create: (name: string) => `Crear «${name}»`,
    inList: (quantity: string) => `En la lista: ${quantity}`,
    typesOne: (type: string) => `Solo ${type}`,
    typesMany: (types: string[]) => types.join(" o "),
    withType: (name: string, type: string) => `${name} · ${type}`,
    otherType: "Otro tipo, en una línea aparte",
    linesJoined: "Mismos tipos que otra línea: ahora son una sola.",
    removed: (name: string) => `${name}: quitado de la lista`,
    removedMany: (count: number) =>
      count === 1 ? "1 línea quitada" : `${count} líneas quitadas`,
    undo: "Deshacer",
    saveError: "No se ha podido guardar. Inténtalo de nuevo en un momento.",
    converted: (quantity: string) => `Convertido a ${quantity}`,
    inCart: (names: readonly string[]) =>
      `Ya en el carro: ${names.join(", ")}. Cantidad aumentada, acuérdate de coger más.`,
    swipeHint: "Desliza a la izquierda para quitar",
    exists: {
      text: (quantity: string) => `Ya en la lista: ${quantity}.`,
      add: (quantity: string) => `Añadir ${quantity}`,
      nothing: "No hacer nada",
      incompatible: (existing: string, added: string) =>
        `Ya en la lista: ${existing}. Unidades distintas de ${added}.`,
      keep: "Dejar la que hay",
      replace: (quantity: string) => `Sustituir por ${quantity}`,
      asNote: "Añadir como nota",
      otherType: (quantity: string) =>
        `O añadir ${quantity} de otro tipo, en una línea aparte`,
    },
    createSheet: {
      title: "Artículo nuevo",
      name: "Nombre",
      category: "Categoría",
      unit: "Unidad",
      submit: "Crear y añadir",
      cancel: "Cancelar",
      oneOff: "Solo esta vez",
      oneOffHint:
        "Para una compra puntual (una freidora…): sin categoría, no se añade al catálogo.",
      oneOffOn:
        "Se guarda en «Compras puntuales» para encontrarlo más tarde. Puedes convertirlo en un artículo normal dándole una categoría.",
    },
    keepOneOff: {
      hint: "Compra puntual. Para guardarlo como artículo normal, elige su categoría.",
      category: "Categoría",
      choose: "Elegir una categoría",
      keep: "Guardar en el catálogo",
      done: (name: string, category: string) =>
        `«${name}» guardado en ${category}`,
    },
    unitGroups: {
      mass: "Peso",
      volume: "Volumen",
      container: "Envases",
      count: "Por unidades",
      kitchen: "Cocina",
    },
    line: {
      quantity: "Cantidad",
      less: "Menos",
      more: "Más",
      unit: "Unidad",
      types: "Tipos que valen",
      anyType: "Cualquiera",
      newType: "Tipo nuevo",
      addType: "Añadir el tipo",
      note: "Nota",
      notePlaceholder: "ecológico, la marca verde…",
      remove: "Quitar de la lista",
      done: "Hecho",
    },
    menuSheet: {
      title: "Lista",
      description: "Acciones sobre esta lista",
      rename: "Cambiar el nombre",
      duplicate: "Duplicar",
      addLists: "Añadir desde otra lista",
      clear: "Vaciar la lista",
      delete: "Eliminar la lista",
      confirmClear: "¿Vaciar la lista?",
      confirmClearText:
        "Se quitarán todas las líneas. Puedes deshacerlo justo después.",
      confirmDelete: (name: string) => `¿Eliminar «${name}»?`,
      confirmDeleteText:
        "La lista y todas sus líneas se eliminarán definitivamente.",
      cancel: "Cancelar",
      copyName: (name: string) => `${name} (copia)`,
      renameTitle: "Cambiar el nombre de la lista",
      save: "Guardar",
    },
    lists: {
      title: "Mis listas",
      reorder: (name: string) => `Mover ${name}`,
      newList: "Lista nueva",
      newTitle: "Lista nueva",
      name: "Nombre de la lista",
      include: "Copiar el contenido de",
      create: "Crear la lista",
    },
    merge: {
      title: (name: string) => `Añadir a «${name}»`,
      text: "Los artículos de las listas elegidas se añaden a esta; los que ya tiene aumentan de cantidad.",
      sources: "Coger el contenido de",
      lines: "Líneas",
      nothing: "Elige una o varias listas.",
      empty: "Estas listas no tienen nada que añadir.",
      isNew: "por añadir",
      merged: (quantity: string) => `→ ${quantity}`,
      apply: (count: number) =>
        count === 1 ? "Añadir 1 línea" : `Añadir ${count} líneas`,
      done: (count: number) =>
        count === 1 ? "1 línea añadida" : `${count} líneas añadidas`,
    },
    unavailableLastTime: "No cogido la última vez",
    via: (recipes: string[]) => `por ${recipes.join(", ")}`,
  },
  share: {
    send: "Compartir la lista",
    sendRecipe: "Compartir la receta",
    paste: "Pegar una lista",
    pasteRecipe: "Pegar una receta",
    messageTitle: (name: string, count: number) => `${name} (${items(count)})`,
    messageLink:
      "Para añadirla en la app ShoppingList: copia este mensaje (o solo el enlace) y luego, en la app, ⋯ → Pegar una lista. En Android, a menudo basta con tocar el enlace:",
    recipeMessageTitle: (name: string, amount: string) =>
      `${name} (para ${amount})`,
    recipeMessageLink:
      "Para añadirla en la app ShoppingList: copia este mensaje (o solo el enlace) y luego, en la app, Recetas → Pegar una receta. En Android, a menudo basta con tocar el enlace:",
    copied: "Lista copiada: pégala en tu mensaje.",
    recipeCopied: "Receta copiada: pégala en tu mensaje.",
    shareError: "No se puede compartir en este teléfono.",
    pasteTitle: "Pegar una lista",
    pasteText:
      "Pega aquí el mensaje recibido, o cualquier lista: un artículo por línea.",
    pastePlaceholder: "2 barras de pan\nmantequilla\n6 huevos",
    pasteRecipeText:
      "Pega aquí el mensaje recibido: una receta compartida desde la app ShoppingList.",
    pasteRecipePlaceholder: "El mensaje recibido, con su enlace",
    pasteContinue: "Continuar",
    titleShared: "Lista recibida",
    titlePasted: "Lista pegada",
    titleRecipe: "Receta recibida",
    pastedListName: "Lista pegada",
    loading: "Leyendo…",
    brokenTitle: "Enlace ilegible",
    broken:
      "Este enlace está incompleto o dañado. Pide a la persona que te lo vuelva a enviar.",
    notRecipeTitle: "No es una receta",
    notRecipe:
      "Este texto no es una receta compartida por la app ShoppingList. Pide a la persona que la envíe desde la app: ficha de la receta → Compartir la receta.",
    isRecipeTitle: "Es una receta",
    isRecipe:
      "Este mensaje contiene una receta: pégala desde la pestaña Recetas → «Pegar una receta».",
    isListTitle: "Es una lista",
    isList:
      "Este mensaje contiene una lista: pégala desde tu lista, ⋯ → «Pegar una lista».",
    empty: "Nada que añadir en este texto.",
    catalogError:
      "No se ha podido cargar el catálogo de la app. Vuelve a tu lista e inténtalo de nuevo.",
    outdated:
      "Algunos artículos vienen de una versión más reciente de la app. Ciérrala y ábrela de nuevo para actualizarla.",
    backToList: "Volver a mi lista",
    backToRecipes: "Volver a las recetas",
    summary: (known: number, probable: number, unknown: number) =>
      [
        known && `${known} ${plural(known, "reconocido")}`,
        probable && `${probable} por confirmar`,
        unknown && `${unknown} sin reconocer`,
      ]
        .filter(Boolean)
        .join(", "),
    summaryHint:
      "Toca una línea para elegir el artículo correspondiente en tu app, o para crearlo.",
    target: "Añadir a",
    newList: (name: string) => `Una lista nueva «${name}»`,
    sectionCheck: "Por revisar",
    sectionKnown: "Reconocidos",
    checkAll: "Marcar todo",
    uncheckAll: "Desmarcar todo",
    toConfirm: (label: string) => `recibido: «${label}», por confirmar`,
    received: (label: string) => `recibido: «${label}»`,
    willCreate: (category: string) => `artículo nuevo, ${category}`,
    open: (name: string) => `Elegir el artículo para ${name}`,
    apply: (count: number) =>
      count === 1 ? "Añadir 1 línea" : `Añadir ${count} líneas`,
    applyRecipe: (count: number) =>
      count === 0
        ? "Añadir la receta"
        : `Añadir la receta (${count} ${plural(count, "ingrediente")})`,
    recipeDone: (name: string) => `Receta «${name}» añadida`,
    done: (count: number, list: string) =>
      `${count === 1 ? "1 línea añadida" : `${count} líneas añadidas`} a «${list}»`,
    choiceTitle: (label: string) => `«${label}»`,
    choiceText: (category: string, quantity: string) =>
      `Recibido: ${category}, ${quantity}`,
    candidates: "Quizá en tu app",
    noCandidates: "Ningún artículo parecido.",
    allInCategory: "Ver todos mis artículos de esta categoría",
    search: "Buscar en mis artículos",
    createTitle: "O crear un artículo nuevo",
    createName: "Nombre",
    create: "Crear este artículo",
    inCategory: (category: string) =>
      `Se guarda en el catálogo, en la categoría ${category}.`,
    browserTitle: "Ábrela en la app",
    browserText:
      "En iPhone, la app instalada no ve lo que recibe el navegador. Copia el enlace, abre ShoppingList desde tu pantalla de inicio y luego ⋯ → «Pegar una lista».",
    copyLink: "Copiar el enlace",
    linkCopied: "Enlace copiado. Abre la app y luego ⋯ → «Pegar una lista».",
    copyError: "No se puede copiar: guarda el mensaje y pégalo desde la app.",
    importHere: "Añadir la lista aquí de todos modos",
    browserRecipeText:
      "En iPhone, la app instalada no ve lo que recibe el navegador. Copia el enlace, abre ShoppingList desde tu pantalla de inicio y luego Recetas → «Pegar una receta».",
    linkCopiedRecipe:
      "Enlace copiado. Abre la app y luego Recetas → «Pegar una receta».",
    importRecipeHere: "Añadir la receta aquí de todos modos",
  },
  shopping: {
    addPlaceholder: "Añadir…",
    start: "Vamos",
    resume: "Retomar la compra",
    reopen: (time: string) => `Reabrir la compra (${time})`,
    startTitle: "Ir a comprar",
    startText: "¿Qué tienda?",
    newStore: "Otra tienda",
    newStoreName: "Nombre de la tienda",
    newStorePlaceholder: "Mercadona, mercado del sábado…",
    newStoreHint:
      "Sus pasillos se organizan mientras compras: toca un artículo en cuanto esté en el carro, y «Pasillo siguiente» al cambiar de pasillo.",
    go: "Vamos",
    nextAisle: "Pasillo siguiente",
    nextAisleHint: "Los artículos que marques ahora irán a un pasillo nuevo",
    emptyAisle:
      "Toca un artículo de «Por colocar» en cuanto esté en el carro: irá a este pasillo.",
    quit: "Salir del modo compra (la compra sigue abierta)",
    progress: (checked: number, total: number) => `${checked} / ${total}`,
    progressLabel: (checked: number, total: number) =>
      `${checked} de ${total} artículos en el carro`,
    finish: "Terminar",
    finishLong: "Terminar la compra",
    finishTitle: "¿Terminar la compra?",
    finishText: (count: number) =>
      count > 0
        ? `${count === 1 ? "Queda 1 artículo por coger: se quedará" : `Quedan ${count} artículos por coger: se quedarán`} en la lista.`
        : "Los artículos marcados salen de la lista.",
    finishConfirm: "Terminar",
    cancel: "Seguir comprando",
    pickUp: "Por coger",
    aislePassed: (label: string) =>
      `${label} ya pasado: te espera en «Por coger».`,
    current: "Estás aquí",
    aisleOpened: "Pasillo nuevo: los artículos que marques ahora irán en él.",
    aisleStillEmpty:
      "Ya estás en un pasillo nuevo, todavía vacío: marca un artículo de «Por colocar» para llenarlo.",
    swipeHint:
      "Desliza a la izquierda: no cogido · mantén pulsado: cambiar de pasillo",
    unavailable: "No cogido",
    moveAisle: "Cambiar de pasillo",
    changeQuantity: (name: string, quantity: string) =>
      `${quantity}, cambiar la cantidad de ${name}`,
    unavailableToast: (name: string) => `${name}: no cogido`,
    screenOnFailed:
      "La pantalla puede apagarse: este teléfono no puede mantenerla encendida.",
    allDone: "¡Todo está en el carro!",
    added: {
      title: (name: string) => `${name} añadido`,
      inAisle: (into: string) => `Colocado ${into}.`,
      alreadyTaken: "Ya está en mi carro",
      otherAisle: "Está en otro pasillo…",
      ok: "Vale, por coger",
    },
    where: {
      title: (name: string) => `¿Dónde has cogido ${name}?`,
      text: "Para que la app sepa dónde encontrarlo la próxima vez.",
      here: (into: string) => `Aquí, ${into}`,
      hereHint: "Irá a este pasillo en tus próximas compras.",
      usual: (title: string) => `En su pasillo: ${title}`,
      other: "En otro pasillo…",
    },
    move: {
      title: (name: string) => `Mover ${name}`,
      text: "¿A qué pasillo de esta tienda?",
      hereSection: "El pasillo en el que estás",
      withCategory: "Donde está su categoría",
      others: "Otros pasillos",
      all: "Los pasillos de la tienda",
      current: "su pasillo actual",
      scopeTitle: (into: string) => `Colocar ${into}`,
      scopeText: (into: string) =>
        `La app lo recordará en tus próximas compras en esta tienda. ¿Qué se encuentra ${into}?`,
      onlyArticle: (name: string) => `Solo ${name}`,
      onlyArticleHint: (category: string) =>
        `Los demás artículos de ${category} se quedan donde están.`,
      wholeCategory: (category: string) => `Toda la categoría ${category}`,
      wholeCategoryHint: (into: string) => `Todos sus artículos irán ${into}.`,
      done: (name: string, label: string) => `${name} → ${label}`,
    },
    when: {
      today: "hoy",
      yesterday: "ayer",
      /** « 18:02 », « 18:00 » : l'heure sur 24 heures, comme en Espagne. */
      clock: (hours: number, minutes: number) =>
        `${hours}:${String(minutes).padStart(2, "0")}`,
      /** « 42 min », « 1 h 05 min ». */
      duration: (hours: number, minutes: number) =>
        hours
          ? `${hours} h ${String(minutes).padStart(2, "0")} min`
          : `${minutes} min`,
    },
    stale: {
      title: (when: string) => `¿Has terminado tu compra de ${when}?`,
      text: "Se quedó abierta.",
      finish: "Terminar",
      resume: "Continuar",
    },
    recap: {
      title: "Compra terminada",
      summary: "Resumen",
      bought: (count: number) =>
        count === 0
          ? "Ningún artículo comprado"
          : `${items(count)} ${plural(count, "comprado")}`,
      unavailable: (count: number) =>
        `${count} ${plural(count, "no cogido", "no cogidos")}, ${plural(count, "se queda", "se quedan")} en la lista`,
      duration: (duration: string) => `Tiempo: ${duration}`,
      learned: "Orden de los pasillos actualizado para esta tienda.",
      back: "Volver a la lista",
      reopen: "Reabrir la compra",
      missing: "Esta compra ya no está disponible.",
    },
  },
  manage: {
    section: "Mis datos",
    style: {
      icon: "Icono",
      color: "Color",
      none: "Ninguno",
    },
    confirmCancel: "Cancelar",
    backup: {
      section: "Copia de seguridad",
      keep: "Guardar una copia",
      restore: "Recuperar una copia",
      export: "Exportar un archivo",
      exportHint:
        "Un archivo con tus listas, tiendas, pasillos, artículos e historial, para guardarlo en tus archivos o en la nube. Útil al cambiar de teléfono o reinstalar la app: borrarla borra sus datos.",
      last: (days: number | undefined) =>
        days === undefined
          ? "Todavía no hay copia de seguridad."
          : days === 0
            ? "Última copia: hoy."
            : `Última copia: hace ${days} ${plural(days, "día")}.`,
      exported: "Copia de seguridad lista",
      copy: "Copiar los datos",
      copyHint:
        "La misma copia, como texto en el portapapeles: pégala en una nota o un mensaje para guardarla y luego usa «Pegar los datos» en la app reinstalada.",
      copied:
        "Datos copiados en el portapapeles: pégalos en una nota o un mensaje para guardarlos",
      copyFailed: "No se puede copiar: usa «Exportar un archivo».",
      paste: "Pegar los datos",
      pasteTitle: "Pegar una copia de seguridad",
      pasteText:
        "Pega aquí el texto de una copia copiada (mantén pulsado → Pegar).",
      pastePlaceholder: '{ "app": "ShoppingList", … }',
      pasteCheck: "Comprobar la copia",
      invalidText: "Este texto no es una copia de seguridad de ShoppingList.",
      import: "Importar un archivo",
      importHint:
        "Sustituye todos los datos de la app por los de una copia, tras confirmarlo.",
      importTitle: "¿Sustituir todos tus datos?",
      importText: (
        date: string,
        articles: number,
        lists: number,
        stores: number,
      ) =>
        `Copia del ${date}: ${items(articles)}, ${lists} ${plural(lists, "lista")}, ${stores} ${plural(stores, "tienda")}. Tus datos actuales se sustituirán; antes se guardan en las copias automáticas, al final de esta pantalla.`,
      importConfirm: "Sustituir mis datos",
      invalid: "Este archivo no es una copia de seguridad de ShoppingList.",
      newer:
        "Esta copia viene de una versión más reciente de la app: actualiza primero la app.",
      replaceFailed: "La sustitución ha fallado: tus datos no han cambiado.",
      copies: {
        section: "Copias automáticas",
        hint: "Cada día, la app guarda una copia de tus datos en el teléfono, durante los últimos 7 días: para volver atrás tras un error, una importación o una actualización. Desaparecen con la app: para cambiar de teléfono, exporta un archivo.",
        none: "Todavía no hay copia: la primera se hará la próxima vez que se abra la app.",
        title: (date: string, beforeReplace: boolean) =>
          date.charAt(0).toLocaleUpperCase("es") +
          date.slice(1) +
          (beforeReplace ? ", antes de sustituir" : ""),
        summary: (articles: number, lists: number, stores: number) =>
          `${items(articles)} · ${lists} ${plural(lists, "lista")} · ${stores === 0 ? "ninguna tienda" : `${stores} ${plural(stores, "tienda")}`}`,
        restoreTitle: (date: string) => `¿Volver a la copia del ${date}?`,
        restoreText:
          "Todos tus datos actuales (listas, tiendas, artículos, historial) se sustituirán por los de esta copia. Antes se copian y las copias se quedan: podrás volver atrás.",
        restoreConfirm: "Restaurar esta copia",
      },
    },
    categories: {
      title: "Categorías",
      hint: "Nombres, iconos y colores, fusión",
      count: items,
      add: "Categoría nueva",
      newTitle: "Categoría nueva",
      name: "Nombre",
      create: "Crear la categoría",
      nameTaken: "Otra categoría ya tiene este nombre.",
      shortName: "Nombre corto (opcional)",
      shortNameHint:
        "Se usa en el título de los pasillos que la contienen («Pan · Café y té +2»).",
      system:
        "Una de las categorías de la app: no se puede eliminar. Sus artículos van a «Por colocar».",
      newHint:
        "Acuérdate de ponerla en un pasillo de cada tienda (Tiendas y pasillos).",
      merge: "Fusionar con otra categoría",
      mergeTitle: (name: string) => `Fusionar ${name} con…`,
      mergeText:
        "La categoría elegida se queda con sus artículos y sus pasillos; esta desaparece.",
      merged: (from: string, into: string) => `${from} fusionada con ${into}`,
      delete: "Eliminar la categoría",
      deleteTitle: (name: string) => `¿Eliminar ${name}?`,
      deleteText: (count: number) =>
        count === 0
          ? "No contiene ningún artículo."
          : `${count === 1 ? "Su artículo irá" : `Sus ${count} artículos irán`} a la categoría elegida.`,
      moveTo: "Pasar sus artículos a",
      deleted: (name: string) => `Categoría ${name} eliminada`,
      done: "Hecho",
    },
    units: {
      title: "Unidades",
      hint: "Pesos, volúmenes, envases y sus abreviaturas",
      add: "Unidad nueva",
      newTitle: "Unidad nueva",
      singular: "Nombre (singular)",
      plural: "Plural",
      abbr: "Abreviatura",
      abbrHint: "Opcional. Sin abreviatura: el nombre completo («2 botellas»).",
      group: "Tipo",
      factor: (base: string) => `Valor en ${base}`,
      factorHint: (base: string) =>
        `Cuántos ${base} hay en una unidad: 1000 para un kilogramo. Sirve para las conversiones.`,
      base: { mass: "gramos", volume: "mililitros" },
      step: "Paso de los botones − y +",
      create: "Crear la unidad",
      nameTaken: "Otra unidad ya tiene este nombre.",
      save: "Guardar",
      usage: (lines: number, articles: number) =>
        `Usada por ${items(articles)} y ${lines} ${plural(lines, "línea")}.`,
      delete: "Eliminar la unidad",
      deleteTitle: (name: string) => `¿Eliminar «${name}»?`,
      deleteText:
        "Los artículos y las líneas que la usan pasan a la unidad elegida, con la cantidad convertida cuando se puede.",
      replaceWith: "Sustituir por",
      deleted: (name: string) => `Unidad «${name}» eliminada`,
    },
    icon: {
      title: "Icono",
      search: "Buscar un icono",
      none: "Ninguno (iniciales)",
      noResult: "Ningún icono coincide.",
      change: "Cambiar el icono",
      featured: "Platos y postres",
      others: "Todos los iconos",
    },
    articles: {
      title: "Artículos",
      hint: "Nombres, categorías, unidades, tipos, iconos",
      search: "Buscar un artículo",
      allCategories: "Todas las categorías",
      count: items,
      add: "Artículo nuevo",
      create: "Crear el artículo",
      exists: (name: string) => `«${name}» ya existe`,
      duplicates: "Probables duplicados",
      duplicatesHint:
        "Misma categoría, mismo icono y nombres parecidos. Fusiónalos, o dile a la app que son de verdad dos artículos.",
      merge: "Fusionar",
      notDuplicate: "No son duplicados",
      notDuplicateDone: "Entendido, no se volverán a proponer",
      noResult: "Ningún artículo encontrado.",
    },
    article: {
      name: "Nombre",
      nameTaken: "Otro artículo ya tiene este nombre.",
      category: "Categoría",
      unit: "Unidad por defecto",
      unitHint:
        "Cuando no se indica unidad, el artículo toma la que más compras, tras 3 compras. Una unidad o una cantidad elegida aquí tiene prioridad.",
      unitFromUsage: (amount: string) =>
        `Según tus compras: ${amount} al añadirlo.`,
      unitChosen: "Elegida a mano: tiene prioridad sobre tus compras.",
      unitFollowUsage: "Seguir mis compras",
      quantity: "Cantidad por defecto",
      quantityHint: "Se añade cuando no indicas ninguna (vacío: 1).",
      types: "Tipos",
      typesHint: "Las variedades que puedes elegir en una línea: Golden, Fuji…",
      newType: "Tipo nuevo",
      addType: "Añadir el tipo",
      removeType: (type: string) => `Quitar el tipo ${type}`,
      aliases: "Otros nombres",
      aliasesHint:
        "Para encontrarlo también con estos nombres al escribir: papel de cocina, papas, coca-cola…",
      newAlias: "Otro nombre",
      addAlias: "Añadir el nombre",
      removeAlias: (alias: string) => `Quitar el nombre ${alias}`,
      favorite: "Favorito",
      favoriteHint: "Siempre arriba del catálogo.",
      season: "Meses de temporada",
      seasonHint: (region: string) =>
        `Los meses en que es de temporada donde compras (${region}). Toca un mes para añadirlo o quitarlo. Ningún mes o los doce: sin distintivo «de temporada».`,
      countable: "Se cuenta por unidades",
      countableHint: `Un número escrito solo cuenta unidades: 3${nbsp}manzanas. Si no, raciones de la cantidad por defecto: 2${nbsp}mantequillas → 500${nbsp}g.`,
      usage: (lines: number, lists: number, recipes: number) =>
        [
          lines === 0
            ? "Todavía en ninguna lista."
            : lists === 1
              ? "En una lista."
              : `En ${lists} listas.`,
          recipes === 0
            ? ""
            : recipes === 1
              ? "Usado en una receta."
              : `Usado en ${recipes} recetas.`,
        ]
          .filter(Boolean)
          .join(" "),
      merge: "Fusionar con otro artículo",
      mergeTitle: (name: string) => `Fusionar con ${name}`,
      mergeSearch: "Artículo que fusionar",
      mergeText: (keep: string, other: string) =>
        `${other} desaparece: sus líneas y su historial pasan a ${keep}, y «${other}» se convierte en otro nombre de ${keep}.`,
      mergeConfirm: "Fusionar",
      merged: (other: string, keep: string) => `${other} fusionado con ${keep}`,
      keep: (name: string) => `Quedarse con ${name}`,
      delete: "Eliminar el artículo",
      deleteTitle: (name: string) => `¿Eliminar ${name}?`,
      deleteText: (lists: number, recipes: number) => {
        const where = [
          lists > 1 ? `las ${lists} listas` : lists === 1 ? "la lista" : "",
          recipes > 1
            ? `las ${recipes} recetas`
            : recipes === 1
              ? "la receta"
              : "",
        ].filter(Boolean);
        return where.length === 0
          ? "Desaparece del catálogo. Tu historial de compras se queda."
          : `Desaparece del catálogo y de ${where.join(" y de ")} donde está. Tu historial de compras se queda.`;
      },
      deleted: (name: string) => `${name} eliminado`,
      missing: "Este artículo ya no existe.",
      edit: "Editar el artículo",
    },
    stores: {
      title: "Tiendas y pasillos",
      hint: "Pasillos, su orden y las categorías de cada uno",
      aisles: (count: number) => `${count} ${plural(count, "pasillo")}`,
      add: "Tienda nueva",
      emptyTitle: "Todavía no hay tiendas",
      emptyText:
        "La primera se crea la primera vez que tocas «Vamos», y sus pasillos se organizan mientras compras. También puedes prepararla desde aquí.",
      newTitle: "Tienda nueva",
      name: "Nombre de la tienda",
      from: "Pasillos de partida",
      fromCopy: "Una copia",
      fromEmpty: "Sin pasillos",
      emptyHint:
        "Sus pasillos se organizan en tus primeras compras: toca un artículo en cuanto esté en el carro, y «Pasillo siguiente» al cambiar de pasillo.",
      copyOf: "Copiar los pasillos de",
      create: "Crear la tienda",
    },
    store: {
      name: "Nombre",
      learn: "Aprender el orden de mis compras",
      learnHint:
        "Al terminar la compra, los pasillos recorridos toman el orden en que pasaste por ellos.",
      aisles: "Pasillos",
      aislesHint:
        "Arrastra el asa para cambiar el orden; toca un pasillo para ver sus categorías.",
      reorder: (name: string) => `Mover ${name}`,
      categories: (count: number) =>
        count === 0
          ? "Ninguna categoría"
          : count === 1
            ? "1 categoría"
            : `${count} categorías`,
      always: "siempre al final",
      addAisle: "Pasillo nuevo",
      unattached: "Categorías sin pasillo",
      unattachedHint:
        "Sus artículos van a «Por colocar». Toca una para ponerla en un pasillo.",
      place: (category: string) => `Poner ${category} en un pasillo`,
      placeHint: "¿Qué pasillo? Será su pasillo principal.",
      overrides: "Excepciones",
      overridesHint:
        "Artículos colocados en otro sitio que el pasillo de su categoría, en esta tienda.",
      removeOverride: (name: string) => `Quitar la excepción de ${name}`,
      overrideRemoved: (name: string) =>
        `${name} vuelve al pasillo de su categoría`,
      delete: "Eliminar la tienda",
      deleteTitle: (name: string) => `¿Eliminar «${name}»?`,
      deleteText:
        "Sus pasillos y excepciones se eliminarán. Tus listas y tu historial de compras se quedan.",
      deleteShopping:
        "Hay una compra en curso en esta tienda: termínala antes.",
      deleted: (name: string) => `«${name}» eliminada`,
      edit: "Editar esta tienda",
      missing: "Esta tienda ya no existe.",
    },
    aisle: {
      title: "Pasillo",
      name: "Nombre del pasillo (opcional)",
      nameHint:
        "Sin nombre, su título viene de sus categorías (mostrado en gris).",
      description: "Referencia (opcional)",
      descriptionPlaceholder: "Al fondo de la tienda, junto a las cajas…",
      categories: "Categorías",
      categoriesHint:
        "Llena: el pasillo principal de la categoría (sus artículos van ahí). Contorno: también se encuentra aquí.",
      primary: "principal",
      secondary: "también aquí",
      makePrimary: (category: string) => `${category}: hacer principal`,
      makeSecondary: (category: string) => `${category}: hacer secundario`,
      removeCategory: (category: string) => `Quitar ${category}`,
      addCategory: "Añadir una categoría",
      chooseCategory: "Elegir una categoría",
      unsortedHint:
        "Artículos cuya categoría todavía no tiene pasillo en esta tienda. Durante la compra, tócalos en cuanto estén en el carro: van al pasillo en el que estás.",
      merge: "Fusionar con otro pasillo",
      mergeTitle: (name: string) => `Fusionar ${name} con…`,
      mergeText:
        "El pasillo elegido recibe todas sus categorías; este desaparece.",
      merged: (from: string, into: string) => `${from} fusionado con ${into}`,
      delete: "Eliminar el pasillo",
      deleteTitle: (name: string) => `¿Eliminar ${name}?`,
      deleteText:
        "Las categorías cuyo pasillo principal es este irán a «Por colocar».",
      deletePromote: "O a uno de sus pasillos secundarios cuando lo tienen",
      deleted: (label: string) => `${label} eliminado`,
      done: "Hecho",
    },
  },
  recipes: {
    title: "Recetas",
    search: "Buscar una receta",
    create: "Receta nueva",
    menu: "Acciones de las recetas",
    menuDescription: "Añadir una receta",
    count: (count: number) =>
      count === 0 ? "Recetas" : `${count} ${plural(count, "receta")}`,
    noResult: "Ninguna receta coincide.",
    emptyTitle: "Ninguna receta",
    emptyText:
      "Escribe una receta una vez: luego podrás añadir sus ingredientes a tu lista, para el número de personas que quieras.",
    newTitle: "Receta nueva",
    name: "Nombre",
    namePlaceholder: "Bizcocho de limón",
    yield: "Para",
    yieldUnit: "Unidad",
    yieldUnits: ["personas", "raciones", "bizcocho", "tarta", "pan", "piezas"],
    createSubmit: "Crear la receta",
    missing: "Esta receta ya no existe.",
    serves: (amount: string) => `Para ${amount}`,
    edit: "Editar",
    editDone: "Vale",
    ingredients: "Ingredientes",
    noIngredients: "Todavía no hay ingredientes.",
    noIngredientsEdit:
      "Añade los ingredientes con la barra de abajo: «200 g de harina, 3 huevos».",
    steps: "Preparación",
    noSteps: "Ningún paso escrito.",
    stepsPlaceholder: "1. Precalienta el horno a 180 °C…",
    optional: "opcional",
    fixed: "cantidad fija",
    addPlaceholder: "Añadir un ingrediente…",
    addLabel: "Añadir el ingrediente",
    addToList: "Añadir a una lista",
    duplicate: "Duplicar",
    duplicateTitle: (name: string) => `Duplicar «${name}»`,
    duplicateName: "Nombre de la receta nueva",
    duplicateSubmit: "Crear la copia",
    duplicated: (name: string) => `«${name}» creada`,
    delete: "Eliminar la receta",
    deleteTitle: (name: string) => `¿Eliminar «${name}»?`,
    deleteText:
      "Los ingredientes ya añadidos a tus listas se quedan. La receta en sí no se puede recuperar.",
    deleted: (name: string) => `«${name}» eliminada`,
    dishes: {
      soupe: { label: "Sopa", keywords: ["crema", "caldo", "potaje"] },
      cake: { label: "Bizcocho", keywords: ["bizcocho salado", "plum cake"] },
      tarte: {
        label: "Tarta",
        keywords: ["tarta de manzana", "quiche", "empanada"],
      },
      gateau: {
        label: "Pastel",
        keywords: ["tarta de chocolate", "cumpleaños", "pastel de capas"],
      },
      gratin: {
        label: "Gratinado",
        keywords: ["patatas gratinadas", "al horno"],
      },
      "salade-composee": {
        label: "Ensalada mixta",
        keywords: ["ensalada", "crudités"],
      },
    },
    ingredient: {
      optional: "Opcional",
      optionalHint: "desmarcado al añadir la receta a una lista",
      fixed: "Cantidad fija",
      fixedHint:
        "no cambia con el número de personas: un bote de nata para la raclette",
      remove: "Quitar",
      done: "Vale",
    },
    add: {
      title: (name: string) => `Añadir «${name}»`,
      into: (list: string) => `A la lista «${list}».`,
      list: "A la lista",
      amount: "Para",
      less: "Menos",
      more: "Más",
      ingredients: "Ingredientes",
      hint: "Desmarca lo que ya tienes.",
      isNew: "por añadir",
      merged: (before: string, after: string) => `ya ${before} → ${after}`,
      note: (before: string) => `ya ${before}, añadido como nota`,
      empty: "Esta receta todavía no tiene ingredientes.",
      apply: (count: number) =>
        count === 0
          ? "Nada que añadir"
          : `Añadir ${count} ${plural(count, "ingrediente")}`,
      done: (count: number, list: string) =>
        `${count} ${plural(count, "ingrediente añadido", "ingredientes añadidos")} a «${list}»`,
    },
  },
  season: {
    badge: "De temporada",
    months: [
      "ene",
      "feb",
      "mar",
      "abr",
      "may",
      "jun",
      "jul",
      "ago",
      "sept",
      "oct",
      "nov",
      "dic",
    ],
    monthNames: [
      "enero",
      "febrero",
      "marzo",
      "abril",
      "mayo",
      "junio",
      "julio",
      "agosto",
      "septiembre",
      "octubre",
      "noviembre",
      "diciembre",
    ],
  },
  catalog: {
    title: "Catálogo",
    search: "Buscar un artículo",
    favorites: "Favoritos",
    usual: "Habituales",
    categories: "Categorías",
    seasonFilter: (month: string) => `De temporada (${month})`,
    seasonEmpty: "Nada de temporada este mes.",
    noResult: "Ningún artículo encontrado.",
    emptyCategory: "Ningún artículo aquí",
    emptyCategoryText:
      "Escribe el nombre de un artículo nuevo en la barra de la lista para crearlo, o ve a Ajustes → Artículos.",
    suggestions: "Artículos encontrados",
    added: (name: string) => `${name} añadido a la lista`,
    showAll: (count: number) => `Ver los ${count} resultados`,
    categoryResult: (count: number) =>
      `Categoría · ${count === 1 ? "su artículo" : `sus ${count} artículos`}`,
    back: "Catálogo",
    quantityTitle: (name: string) => name,
    otherType: "Añadir otro tipo",
    removeLine: (label?: string) =>
      label ? `Quitar la línea «${label}»` : "Quitar de la lista",
    remove: "Quitar de la lista",
    done: "Hecho",
    count: items,
  },
  tour: {
    open: "¿Se te olvida algo? Repasa",
    openHint: (count: number) =>
      count === 1
        ? "1 artículo por volver a comprar"
        : `${count} artículos por volver a comprar`,
    title: "Repaso",
    restock: "Por volver a comprar",
    restockIntro: "Sueles volver a comprarlo a este ritmo: quizá toque.",
    restockDone: "Nada más que volver a comprar por ahora.",
    rhythm: (every: number, ago: number) =>
      // Insécables : la coupure tombe après « · », jamais dans « cada 7 días ».
      `hace ${days(ago)} · cada${nbsp}${days(every)}`,
    notThisTime: "Esta vez no",
    notThisTimeLabel: (name: string) => `Esta vez no: ${name}`,
    categoryIntro: "Lo que sueles coger. Un toque lo añade a la lista.",
    wholeCategory: (name: string) => `Ver todos los artículos: ${name}`,
    step: (index: number, total: number) => `${index}/${total}`,
    previous: "Anterior",
    nextTo: (name: string) => `Siguiente: ${name}`,
    finish: "Terminar",
    emptyTitle: "Todavía no hay costumbres",
    emptyText:
      "Tras unas cuantas compras terminadas, la app sabrá lo que coges a menudo y te lo propondrá aquí.",
    backToList: "Volver a la lista",
  },
  settings: {
    title: "Ajustes",
    dataIntro:
      "El corazón de la app: tus artículos, sus categorías, los pasillos de tus tiendas. Todo se puede cambiar aquí.",
    counts: {
      articles: items,
      categories: (n: number) => (n === 1 ? "1 categoría" : `${n} categorías`),
      stores: (n: number) =>
        n === 0 ? "Ninguna tienda" : `${n} ${plural(n, "tienda")}`,
      units: (n: number) => `${n} ${plural(n, "unidad", "unidades")}`,
    },
    preferences: {
      title: "Preferencias",
      hint: "Sonidos, pantalla encendida, tema, idioma",
    },
    sectionFeatures: "Funciones",
    sectionApp: "App",
    sectionDisplay: "Pantalla",
    theme: {
      title: "Tema",
      hint: "Automático: sigue el modo claro u oscuro del teléfono.",
      options: { auto: "Automático", dark: "Oscuro", light: "Claro" },
    },
    language: {
      title: "Idioma",
      hint: "La app se reinicia en el idioma elegido.",
      confirmTitle: {
        fr: "¿Cambiar al francés?",
        en: "¿Cambiar al inglés?",
        es: "¿Cambiar al español?",
      },
      confirmText:
        "Los artículos, categorías y unidades del catálogo inicial a los que no has cambiado el nombre toman su nombre en este idioma, igual que la primera lista. Lo que has creado o renombrado conserva su nombre.",
      confirm: "Cambiar de idioma",
    },
    region: {
      title: "Región de las temporadas",
      hint: "Donde haces la compra: fija los meses en que las frutas, las verduras y las hierbas son de temporada.",
      options: {
        fr: "Francia metropolitana",
        "fr-se": "Sureste de Francia",
        be: "Bélgica",
        lu: "Luxemburgo",
        ch: "Suiza",
        gb: "Reino Unido",
        ie: "Irlanda",
        es: "España",
        pt: "Portugal",
        it: "Italia",
        south: "Hemisferio sur",
      },
      confirmTitle: "¿Cambiar los meses de temporada?",
      confirmText:
        "Las frutas, verduras y hierbas del catálogo inicial toman los meses de temporada de esta región, incluso las que cambiaste en su ficha. Los artículos que has creado conservan los suyos.",
      confirm: "Cambiar de región",
    },
    about: "Acerca de",
    unavailable: "No disponible en este teléfono",
    sounds: {
      title: "Sonidos",
      hint: "Pequeños sonidos al añadir, marcar o terminar un pasillo.",
      stateOff: "Desactivados",
      stateAll: "Activados",
      stateSome: (on: number, total: number) => `${on} de ${total} sonidos`,
    },
    keepScreenOn: {
      title: "Pantalla encendida",
      hint: "Solo en dos pantallas: el modo compra y la ficha de una receta. En el resto, el teléfono se bloquea como siempre.",
    },
  },
  soundsPage: {
    title: "Sonidos",
    master: "Sonidos de la app",
    silentIos:
      "El modo silencio del iPhone siempre tiene la última palabra: cuando está activado, no suena nada, aunque los sonidos de la app estén activados.",
    silentOther:
      "Los sonidos suenan al volumen multimedia del teléfono: bájalo para que suenen más bajo.",
    listen: (label: string) => `Escuchar «${label}»`,
    events: {
      add: "Artículo añadido",
      check: "Artículo marcado",
      aisleDone: "Pasillo terminado",
      done: "Compra terminada",
      remove: "Eliminación",
      error: "Acción imposible",
    },
  },
  about: {
    title: "Acerca de",
    tagline:
      "Una lista de la compra que se ordena según tu recorrido por la tienda.",
    version: "Versión",
    build: "Compilada el",
    source: "Código fuente",
    licences: "Licencias",
    licencesHint: "Bibliotecas que usa la app",
    releaseNotes: "Novedades",
    releaseNotesHint: "Lo que ha cambiado en cada versión",
    channels: {
      production: "",
      preprod: "preproducción",
      preview: "vista previa",
      dev: "desarrollo",
    },
    updates: {
      check: "Buscar una actualización",
      checking: "Comprobando…",
      upToDate: "La app está al día.",
      available:
        "Hay una versión nueva lista: toca «Actualizar» al final de la pantalla.",
      failed:
        "El servidor no responde. Comprueba tu conexión e inténtalo de nuevo.",
      unavailable:
        "Las actualizaciones no están disponibles en esta versión de desarrollo.",
    },
  },
  devUi: {
    title: "Maqueta",
    link: "Maqueta de los componentes",
    linkHint: "Fuera de producción: colores, iconos, sonidos",
    intro:
      "Una vista previa de los elementos de la app con datos falsos, para comprobar su aspecto en el teléfono.",
    colors: "Colores",
    typography: "Tipografía",
    typeTitle: "Título de pantalla",
    typeBody: "Texto de una línea de la lista",
    typeMuted: "Texto secundario: notas, tipos, descripciones",
    buttons: "Botones",
    letsGo: "Vamos",
    outline: "Secundario",
    delete: "Eliminar",
    listen: "Escuchar",
    toggle: "Interruptor",
    list: "Lista ordenada por categoría",
    shopping: "Modo compra",
    shoppingHint:
      "Toca una línea para marcarla: se desliza al final del pasillo.",
    catalog: "Catálogo",
    sheet: "Panel",
    openSheet: "Abrir el panel",
    sheetTitle: "Leche",
    sheetText: "Ya en la lista: 6 litros.",
    sheetAdd: "Añadir 1 litro",
    sheetNothing: "No hacer nada",
    sounds: "Sonidos",
    soundsHint: "Los sonidos de la app, para escucharlos uno a uno.",
    icons: (count: number) => `Iconos de los artículos (${count})`,
    iconsHint:
      "El paquete integrado en la app, disponible sin conexión. Un monograma sustituye a los iconos que faltan.",
    addBar: "Barra para añadir",
    addPlaceholder: "Añade uno o varios artículos…",
    add: "Añadir",
    added: (text: string) => `«${text}» añadido (maqueta)`,
  },
  licences: {
    title: "Licencias",
    intro:
      "ShoppingList está hecha con estas bibliotecas de código abierto. Toca una línea para leer su licencia.",
    unknown: "licencia no indicada",
    packages: (count: number) => `${count} bibliotecas`,
    noText: "Texto de la licencia no proporcionado por la biblioteca.",
    unavailable: "Lista disponible en la versión instalada de la app.",
  },
  /**
   * Nouveautés de chaque version, en espagnol : les mêmes versions que dans `fr.ts`
   * (`npm run release` vérifie les trois langues).
   */
  releaseNotes: {
    title: "Novedades",
    version: (version: string) => `Versión ${version}`,
    versions: [
      {
        version: "1.6.0",
        date: "2026-12-01",
        items: [
          "Un tutorial acompaña el primer uso y la ayuda se ha renovado.",
        ],
      },
      {
        version: "1.5.1",
        date: "2026-11-30",
        items: [
          "Inicio más rápido, correcciones de errores y mejoras de la accesibilidad y de la experiencia de uso.",
        ],
      },
      {
        version: "1.5.0",
        date: "2026-11-29",
        items: [
          "La app habla español.",
          "Nuevas regiones de las temporadas: España, Portugal e Italia.",
        ],
      },
      {
        version: "1.4.0",
        date: "2026-11-28",
        items: ["Los meses de temporada siguen la región donde compras."],
      },
      {
        version: "1.3.0",
        date: "2026-11-27",
        items: ["La app habla inglés."],
      },
      {
        version: "1.2.2",
        date: "2026-11-24",
        items: ["Correcciones de errores y mejoras visuales."],
      },
      {
        version: "1.2.1",
        date: "2026-11-23",
        items: ["Deslizar para borrar una línea es más fiable."],
      },
      {
        version: "1.2.0",
        date: "2026-11-23",
        items: [
          "«¿Se te olvida algo? Repasa»: lo que toca volver a comprar y luego tus artículos habituales.",
          "Las frutas, verduras y hierbas de temporada están señaladas.",
          "Un artículo añadido toma la unidad que más compras para él.",
        ],
      },
      {
        version: "1.1.1",
        date: "2026-11-19",
        items: [
          "Recetas: nuevas unidades y un añadido a la lista más acertado.",
          "Una lista con viñetas se pega de una vez en la barra para añadir.",
        ],
      },
      {
        version: "1.1.0",
        date: "2026-11-19",
        items: ["Compartir una lista o una receta por mensaje."],
      },
      {
        version: "1.0.1",
        date: "2026-11-16",
        items: ["Correcciones de errores y mejoras de la experiencia de uso."],
      },
      {
        version: "1.0.0",
        date: "2026-11-16",
        items: [
          "Tu lista de la compra, ordenada por pasillo en el orden de tu recorrido por la tienda.",
          "Añadir rápido con el teclado o el dictado.",
          "Recetas: sus ingredientes se añaden a tu lista.",
          "Varias listas, tema oscuro o claro, y la app funciona sin conexión.",
        ],
      },
    ],
  },
  install: {
    title: "Instalar la app",
    intro:
      "ShoppingList funciona como una app instalada en tu pantalla de inicio: a pantalla completa, sin conexión, y tus datos se quedan en tu teléfono.",
    iosWarning:
      "En iPhone, la app instalada y el navegador no comparten sus datos: instálala antes de empezar.",
    iosChromeSteps: [
      "Toca el botón Compartir en la barra de direcciones de Chrome.",
      "Elige «Añadir a pantalla de inicio».",
      "Toca «Añadir» y abre la app desde su icono.",
    ],
    iosSafariSteps: [
      "Toca el botón Compartir en la parte de abajo de la pantalla.",
      "Elige «Añadir a pantalla de inicio».",
      "Toca «Añadir» y abre la app desde su icono.",
    ],
    androidButton: "Instalar la app",
    androidManual:
      "Si el botón se queda en gris: menú ⋮ de Chrome → «Instalar aplicación».",
    otherText:
      "Usa el menú de tu navegador para instalar la app, si lo permite.",
    continue: "Continuar en el navegador",
  },
  update: {
    available: "Versión nueva disponible",
    availableVersion: (version: string) => `Versión ${version} disponible`,
    action: "Actualizar",
    applying: "Actualizando…",
  },
};
