/**
 * Types des données. Partagés par la logique métier (`src/domain/`)
 * et la base de données (`src/db/`) ; aucune dépendance à React ni à Dexie.
 */
import type { Language } from "./language";
import type { Region } from "./season";

export type ID = string;

export interface Base {
  id: ID;
  createdAt: number;
  updatedAt: number;
}

export type Dimension = "mass" | "volume" | "other";

/** Groupe d'affichage du sélecteur d'unité ; `kitchen` (cuillère, pincée) : recettes seulement. */
export type UnitGroup = "mass" | "volume" | "container" | "count" | "kitchen";

export interface Unit extends Base {
  /** Unique. */
  slug: string;
  singular: string;
  plural: string;
  /** Absente : affichage « × n ». */
  abbr?: string;
  dimension: Dimension;
  /** Absent (unités créées avant les groupes) : déduit de la dimension. */
  group?: UnitGroup;
  /** Vers l'unité de base de la dimension (g, ml). */
  factor?: number;
  /** Pas des boutons +/− et de l'arrondi. */
  step: number;
  /** Pour l'analyse de saisie : ["kilo", "kilos"]. */
  aliases: string[];
  catalogKey?: string;
}

export interface Category extends Base {
  /** Unique. */
  slug: string;
  name: string;
  /**
   * Nom court choisi par l'utilisateur, pour le titre d'un rayon ; absent :
   * celui du catalogue (`catalogKey`) si la catégorie a gardé son nom, sinon le nom.
   */
  shortName?: string;
  /**
   * Icône des courses : nom d'icône Lucide, en gris, partout où la catégorie est
   * repérée en petit (liste, courses, rayons, réglages, recherche).
   */
  icon?: string;
  /**
   * Icône du catalogue : dessin du pack qui illustre la catégorie dans la grille du
   * catalogue. Reprise du catalogue de départ à la création, modifiable ; absente :
   * l'icône des courses la remplace.
   */
  cover?: string;
  useIconAsFallback: boolean;
  /** « Autres » : ne peut pas être supprimée. */
  isSystem: boolean;
  catalogKey?: string;
}

export interface Article extends Base {
  /** Unique, recalculé au renommage. */
  slug: string;
  name: string;
  categoryId: ID;
  defaultUnitId: ID;
  /**
   * Unité par défaut choisie à la main dans la fiche article : elle l'emporte sur
   * l'unité la plus achetée (unité selon l'usage).
   */
  defaultUnitChosen?: boolean;
  /** Ex. 6 pour les œufs ; sinon 1 (ou le pas de l'unité). */
  defaultQuantity?: number;
  /**
   * Article vendu au poids qui se compte (pommes, blancs de poulet) : un nombre tapé
   * seul compte des pièces (« 3 pommes » → × 3).
   */
  countable?: boolean;
  /** Article générique (« Fruits au choix ») : en tête de sa catégorie et de son rayon. */
  generic?: boolean;
  types: string[];
  /** Slugifiés pour la comparaison. */
  aliases: string[];
  icon?: string;
  favorite: boolean;
  /**
   * Caché par l'utilisateur : absent du catalogue et de la recherche, mais gardé dans
   * les listes et les recettes qui l'ont déjà. Absent : visible.
   */
  hidden?: boolean;
  /**
   * Mois de saison (1 à 12) là où l'on fait ses courses : copiés du
   * catalogue, modifiables dans la fiche article ; absents ou vides : pas de saison.
   */
  seasonMonths?: number[];
  /**
   * Pense-bête de l'article (« 20 L pour la cuisine ») : affiché, sans être modifiable,
   * sur ses lignes de liste, avant la note propre à chaque ligne.
   */
  note?: string;
  /** Paires écartées de la détection de doublons. */
  notDuplicateOf: ID[];
  catalogKey?: string;
}

export interface Store extends Base {
  name: string;
  orderLocked: boolean;
  lastUsedAt?: number;
  /**
   * Ordre appris des articles dans ce magasin : score par article,
   * plus petit d'abord, comparé seulement entre articles d'un même rayon.
   */
  articleOrder?: Record<ID, number>;
}

export interface AisleCategory {
  categoryId: ID;
  primary: boolean;
}

/** Invariant : dans un magasin, une catégorie a au plus UN rayon où `primary` est vrai. */
export interface Aisle extends Base {
  storeId: ID;
  /**
   * Nom choisi par l'utilisateur ; vide = sans nom : le titre du rayon vient de ses
   * catégories.
   */
  name: string;
  /** Repère libre : « au fond du magasin ». */
  description?: string;
  icon?: string;
  /** Nom de la palette : couleur de la station. */
  color: string;
  /** Score 0..1, appris ou manuel ; tri croissant. */
  position: number;
  categories: AisleCategory[];
  /**
   * Rayon « À placer » d'un magasin : les articles
   * dont la catégorie n'a pas encore de rayon dans ce magasin.
   */
  isUnsorted: boolean;
}

export interface ArticleAisleOverride {
  id: ID;
  storeId: ID;
  articleId: ID;
  aisleId: ID;
}

export interface ShoppingList extends Base {
  name: string;
  position: number;
  lastStoreId?: ID;
}

export type ItemStatus = "todo" | "checked" | "unavailable";

export interface ListItem extends Base {
  listId: ID;
  /** Unique par liste (hors lignes archivées). */
  articleId: ID;
  quantity: number;
  unitId: ID;
  /** [] = peu importe. */
  acceptedTypes: string[];
  note?: string;
  status: ItemStatus;
  checkedAt?: number;
  /** Ligne achetée et clôturée : masquée, restaurée si réouverture. */
  closedInSessionId?: ID;
  fromRecipes: { recipeId: ID; amount: number }[];
}

export interface Recipe extends Base {
  name: string;
  icon?: string;
  /** { 4, "personnes" } ou { 1, "cake" }. */
  yield: { quantity: number; unit: string };
  ingredients: {
    articleId: ID;
    quantity: number;
    unitId: ID;
    acceptedTypes: string[];
    optional: boolean;
    /** Quantité fixe : non recalculée selon le rendement. */
    fixed: boolean;
  }[];
  steps?: string;
}

export interface ShoppingSession {
  id: ID;
  listId: ID;
  storeId: ID;
  startedAt: number;
  status: "open" | "closed";
  closedAt?: number;
  /** Dernière réouverture : elle compte comme une activité (session oubliée). */
  reopenedAt?: number;
  /**
   * Rayon ouvert par « Changer de rayon » et quand : il devient le rayon en
   * cours tant qu'aucune coche plus récente n'en désigne un autre.
   */
  openedAisle?: { aisleId: ID; at: number };
  /**
   * Catégories rangées dans un rayon pendant ces courses, et quand : leurs
   * articles déjà dans la liste à ce moment, encore à prendre, restent affichés dans
   * « À placer » jusqu'à ce qu'on les coche.
   */
  placedCategories?: {
    categoryId: ID;
    at: number;
    /** Elle était secondaire dans ce rayon : elle garde sa place dans « À placer ». */
    secondary?: boolean;
  }[];
  /** État avant application de l'apprentissage, pour la réouverture. */
  learningSnapshot?: {
    aislePositions: Record<ID, number>;
    articleOrder: Record<ID, number>;
  };
}

/** Une ligne cochée lors d'une session. */
export interface Purchase {
  id: ID;
  sessionId: ID;
  storeId: ID;
  articleId: ID;
  /**
   * Ligne cochée : deux lignes d'un même article (types différents) ont chacune leur
   * achat. Absent des achats enregistrés avant la 1.0.1 (non indexé).
   */
  itemId?: ID;
  aisleId: ID;
  quantity: number;
  unitId: ID;
  at: number;
}

export interface Settings {
  /**
   * Langue de l'app, choisie au premier lancement d'après le téléphone.
   * Absente des réglages d'avant la 1.3.0 : le français.
   */
  language?: Language;
  /**
   * Région des saisons : l'endroit où l'on fait ses courses, choisie au
   * premier lancement d'après le fuseau horaire du téléphone. Absente des réglages
   * d'avant la 1.4.0 : la France métropolitaine.
   */
  region?: Region;
  lastBackupAt?: number;
  /** Pour afficher « Quoi de neuf ». */
  lastSeenVersion?: string;
  catalogVersion: number;
  currentListId?: ID;
  /**
   * « Pas cette fois » (anti-oubli) : article écarté à `at`, masqué tant
   * qu'aucunes courses n'ont été terminées depuis.
   */
  dismissedSuggestions: { articleId: ID; at: number }[];
}
