import { categoriesData, familiesData } from "@/data";
import { appLanguage } from "@/domain/language";
import { formatQuantity, PIECE_UNIT } from "@/domain/quantity";
import type {
  Aisle,
  Article,
  ArticleAisleOverride,
  Category,
  ID,
  ListItem,
  Recipe,
  Unit,
} from "@/domain/model";
import { byName } from "@/domain/slug";
import { aisleContents, aisleTitle } from "@/domain/stores";
import { texts } from "@/i18n";

const t = texts.list;

/** Détails d'une ligne joints par « · », sans les vides ; `undefined` s'il n'y en a aucun. */
export function joinDetails(
  ...parts: (string | false | undefined)[]
): string | undefined {
  const kept = parts.filter(Boolean);
  return kept.length ? kept.join(" · ") : undefined;
}

/** Détail sous un article (sa catégorie…), précédé de « Caché » s'il l'est. */
export function hiddenDetail(
  article: Pick<Article, "hidden">,
  detail: string | undefined,
): string | undefined {
  return joinDetails(article.hidden && texts.manage.article.hidden, detail);
}

/**
 * Détail d'un ingrédient : `detail` (ses sortes, ou ce que l'import en
 * fera), « facultatif », « quantité fixe », puis `after` (ce que l'ajout à une liste
 * en fera). Sans ingrédient (ligne de liste importée), `detail` seul.
 */
export function ingredientDetails(
  detail: string | undefined,
  ingredient?: { optional?: boolean; fixed?: boolean },
  after?: string,
): string | undefined {
  return joinDetails(
    detail,
    ingredient?.optional && texts.recipes.optional,
    ingredient?.fixed && texts.recipes.fixed,
    after,
  );
}

/** Ordre des catégories du catalogue de départ. */
export const catalogOrder = categoriesData.map((c) => c.key);

/** Unité suggérée d'une catégorie du catalogue, « pièce » à défaut. */
export function suggestedUnitKey(catalogKey: string | undefined): string {
  return categoriesData.find((c) => c.key === catalogKey)?.unit ?? PIECE_UNIT;
}

/** « Gala uniquement », « Gala ou Golden ». */
function lineTypes(item: Pick<ListItem, "acceptedTypes">): string | undefined {
  return item.acceptedTypes.length === 1
    ? t.typesOne(item.acceptedTypes[0] ?? "")
    : item.acceptedTypes.length > 1
      ? t.typesMany(item.acceptedTypes)
      : undefined;
}

/** « Gala uniquement », « Gala ou Golden », puis la note. */
export function lineDetails(
  item: Pick<ListItem, "acceptedTypes" | "note">,
): string | undefined {
  return joinDetails(lineTypes(item), item.note?.trim());
}

/**
 * Lignes de détail d'une ligne de liste ou des courses, chacune à part : l'état, les
 * types et l'origine (`before`, `after`) ; la note de la ligne ; la note de l'article.
 * Les lignes vides sont omises.
 */
export function listLineDetails(
  item: Pick<ListItem, "acceptedTypes" | "note">,
  article: Pick<Article, "note">,
  { before, after }: { before?: string | false; after?: string } = {},
): string[] {
  return [
    joinDetails(before, lineTypes(item), after),
    item.note?.trim(),
    article.note?.trim(),
  ].filter((line): line is string => Boolean(line));
}

/**
 * Recettes d'où vient une ligne : « via Raclette », « via Raclette, Tartiflette »
 *. Une recette supprimée depuis n'apparaît plus.
 */
export function recipeOrigin(
  item: Pick<ListItem, "fromRecipes">,
  recipeById: ReadonlyMap<ID, Pick<Recipe, "name">>,
): string | undefined {
  const names = [
    ...new Set(
      item.fromRecipes
        .map((from) => recipeById.get(from.recipeId)?.name)
        .filter((name): name is string => Boolean(name)),
    ),
  ];
  return names.length ? t.via(names) : undefined;
}

export function lineQuantity(
  item: Pick<ListItem, "quantity" | "unitId">,
  unitById: ReadonlyMap<ID, Unit>,
  style: "short" | "long" = "short",
): string {
  const unit = unitById.get(item.unitId);
  return unit ? formatQuantity(item.quantity, unit, style) : "";
}

/**
 * Ce que la liste contient déjà de chaque article, pour le catalogue et les suggestions :
 * « 1 kg » ; plusieurs lignes (types différents) s'additionnent par unité (« 7 kg »,
 * « 7 kg + × 2 »).
 */
export function quantitiesInList(
  items: readonly Pick<ListItem, "articleId" | "quantity" | "unitId">[],
  unitById: ReadonlyMap<ID, Unit>,
): Map<ID, string> {
  const sums = new Map<ID, Map<ID, number>>();
  for (const item of items) {
    const byUnit = sums.get(item.articleId) ?? new Map<ID, number>();
    byUnit.set(item.unitId, (byUnit.get(item.unitId) ?? 0) + item.quantity);
    sums.set(item.articleId, byUnit);
  }
  const result = new Map<ID, string>();
  for (const [articleId, byUnit] of sums)
    result.set(
      articleId,
      [...byUnit]
        .map(([unitId, quantity]) =>
          lineQuantity({ quantity, unitId }, unitById),
        )
        .join(" + "),
    );
  return result;
}

/** Nom court d'une catégorie : le sien, sinon celui du catalogue, sinon son nom. */
export function categoryShortName(
  category: Pick<Category, "name" | "shortName" | "catalogKey">,
): string {
  const own = category.shortName?.trim();
  if (own) return own;
  return catalogCategory(category)?.short?.[appLanguage()] ?? category.name;
}

const catalogCategories = new Map(categoriesData.map((c) => [c.key, c]));

/**
 * La catégorie du catalogue dont celle-ci a gardé le nom : une catégorie renommée par
 * l'utilisateur ne prend ni le nom court ni la famille du catalogue (ils ne diraient
 * plus la même chose, ni forcément dans la même langue).
 */
function catalogCategory(category: Pick<Category, "name" | "catalogKey">) {
  const data = category.catalogKey
    ? catalogCategories.get(category.catalogKey)
    : undefined;
  return data?.name[appLanguage()] === category.name ? data : undefined;
}
const familyNames = new Map(
  familiesData.map((f) => [f.key, f.name[appLanguage()]]),
);

/**
 * Famille du catalogue d'une catégorie (« viandes-poissons »), même renommée : pour
 * rapprocher des catégories voisines, jamais pour l'afficher.
 */
export function categoryFamilyKey(
  category: Pick<Category, "catalogKey"> | undefined,
): string | undefined {
  return category?.catalogKey
    ? catalogCategories.get(category.catalogKey)?.family
    : undefined;
}

/** Nom de la famille d'une catégorie du catalogue (« Épicerie sucrée »). */
function categoryFamily(
  category: Pick<Category, "name" | "catalogKey">,
): string | undefined {
  const key = catalogCategory(category)?.family;
  return key ? familyNames.get(key) : undefined;
}

/** Poids d'une catégorie pour le titre d'un rayon : le nombre d'achats de ses articles. */
export function categoryWeights(
  articles: readonly Pick<Article, "id" | "categoryId">[],
  purchaseCounts: ReadonlyMap<ID, number>,
): Map<ID, number> {
  const weights = new Map<ID, number>();
  for (const article of articles) {
    const count = purchaseCounts.get(article.id) ?? 0;
    if (count)
      weights.set(
        article.categoryId,
        (weights.get(article.categoryId) ?? 0) + count,
      );
  }
  return weights;
}

/** Comment désigner un rayon à l'écran. */
export interface AisleText {
  /** « Rayon », au-dessus du titre ; absent pour « À placer ». */
  kicker?: string;
  /** Son nom, sinon le titre tiré de ses catégories (« Pain · Café & thé +2 »). */
  title: string;
  /** Seul, dans un message ou un titre de panneau : « Rayon Pain · Café & thé +2 ». */
  label: string;
  /** Dans une phrase : « au rayon Fruits », « dans « À placer » ». */
  into: string;
  /** Toutes ses catégories principales, quand il n'a pas de nom. */
  contents?: string;
  description?: string;
  /** Le titre qu'il aurait sans nom (indication du champ nom). */
  automatic: string;
  /** Ni nom, ni catégorie principale, ni article en exception : « Nouveau rayon ». */
  untitled: boolean;
}

/**
 * Articles en exception dans chaque rayon du magasin, par ordre alphabétique : ils
 * donnent son titre à un rayon sans nom ni catégorie principale.
 */
export function exceptionNames(
  storeId: ID | undefined,
  overrides: readonly ArticleAisleOverride[],
  articleById: ReadonlyMap<ID, Pick<Article, "name">>,
): Map<ID, string[]> {
  const byAisle = new Map<ID, Pick<Article, "name">[]>();
  for (const o of overrides) {
    const article = articleById.get(o.articleId);
    if (o.storeId !== storeId || !article) continue;
    byAisle.set(o.aisleId, [...(byAisle.get(o.aisleId) ?? []), article]);
  }
  return new Map(
    [...byAisle].map(([id, articles]) => [
      id,
      articles.sort(byName).map((a) => a.name),
    ]),
  );
}

export function aisleText(
  aisle: Pick<Aisle, "name" | "description" | "categories" | "isUnsorted">,
  categoryById: ReadonlyMap<
    ID,
    Pick<Category, "name" | "shortName" | "catalogKey">
  >,
  weights: ReadonlyMap<ID, number> = new Map(),
  /** Ses articles en exception (`exceptionNames`). */
  articles: readonly string[] = [],
): AisleText {
  const a = texts.aisles;
  // Chaînes vides = absentes.
  const name = aisle.name.trim() ? aisle.name.trim() : undefined;
  const description = aisle.description?.trim()
    ? aisle.description.trim()
    : undefined;
  if (aisle.isUnsorted) {
    const title = a.unplaced;
    return {
      title,
      label: title,
      into: a.intoUnplaced,
      description,
      automatic: title,
      untitled: false,
    };
  }
  const found = aisleTitle(
    aisle,
    (id) => {
      const category = categoryById.get(id);
      return category
        ? {
            short: categoryShortName(category),
            family: categoryFamily(category),
          }
        : undefined;
    },
    (id) => weights.get(id) ?? 0,
    articles,
  );
  const automatic = found ?? a.newAisle;
  const categories = aisleContents(aisle, (id) => categoryById.get(id)?.name);
  const title = name ?? automatic;
  return {
    kicker: a.kicker,
    title,
    label: a.label(title),
    into: a.into(title),
    contents:
      name === undefined && categories.length > 1
        ? categories.join(" · ")
        : undefined,
    description,
    automatic,
    untitled: name === undefined && found === undefined,
  };
}
