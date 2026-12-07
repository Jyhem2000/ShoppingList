import { describe, expect, it } from "vitest";
import { aisleText, categoryShortName, exceptionNames } from "@/common/format";
import { aisleResolver, groupListForStore } from "@/domain/aisles";
import { placingAisle } from "@/domain/shopping";
import {
  type CategoryLabel,
  aisleTitle,
  insertAisleAfter,
  placementScope,
} from "@/domain/stores";
import type {
  Aisle,
  Article,
  ArticleAisleOverride,
  ItemStatus,
  ListItem,
} from "@/domain/model";
import { aisles, article, articles, categories, list, store } from "./fixtures";

function aisle(name: string) {
  const found = aisles.find((a) => a.name === name);
  if (!found) throw new Error(name);
  return found;
}

function item(
  name: string,
  status: ItemStatus = "todo",
  extra: Partial<ListItem> = {},
): ListItem {
  const a = article(name);
  return {
    id: `item-${name}`,
    createdAt: 0,
    updatedAt: 0,
    listId: list.id,
    articleId: a.id,
    quantity: 1,
    unitId: a.defaultUnitId,
    acceptedTypes: [],
    status,
    fromRecipes: [],
    ...extra,
  };
}

const articleMap = new Map(articles.map((a) => [a.id, a]));

/** Rayon effectif d'un seul article. */
const effectiveAisle = (
  item: Pick<Article, "id" | "categoryId">,
  storeId: string,
  all: readonly Aisle[],
  overrides: readonly ArticleAisleOverride[],
) => aisleResolver(storeId, all, overrides)(item);

describe("aisleResolver", () => {
  it("va dans le rayon principal de la catégorie", () => {
    expect(effectiveAisle(article("Bœuf"), store.id, aisles, [])?.name).toBe(
      "Boucherie",
    );
    expect(effectiveAisle(article("Œufs"), store.id, aisles, [])?.name).toBe(
      "Crèmerie",
    );
  });

  it("l'exception de l'article pour ce magasin l'emporte", () => {
    const override: ArticleAisleOverride = {
      id: "o1",
      storeId: store.id,
      articleId: article("Steaks hachés").id,
      aisleId: aisle("Charcuterie & Traiteur").id,
    };
    expect(
      effectiveAisle(article("Steaks hachés"), store.id, aisles, [override])
        ?.name,
    ).toBe("Charcuterie & Traiteur");
    // Une exception d'un autre magasin est ignorée.
    expect(
      effectiveAisle(article("Steaks hachés"), store.id, aisles, [
        { ...override, storeId: "autre" },
      ])?.name,
    ).toBe("Boucherie");
  });

  it("sans rayon principal : « À placer »", () => {
    const others = categories.find((c) => c.isSystem);
    expect(
      effectiveAisle(
        { id: "x", categoryId: others?.id ?? "" },
        store.id,
        aisles,
        [],
      )?.isUnsorted,
    ).toBe(true);
    expect(
      effectiveAisle({ id: "x", categoryId: "inconnue" }, store.id, aisles, [])
        ?.isUnsorted,
    ).toBe(true);
  });

  it("un rayon secondaire n'attire pas la catégorie", () => {
    // Viande : principale en Boucherie, secondaire en Charcuterie & Traiteur.
    const viande = article("Porc");
    expect(effectiveAisle(viande, store.id, aisles, [])?.name).toBe(
      "Boucherie",
    );
  });

  it("chaque catégorie a au plus un rayon principal par magasin", () => {
    const primaries = aisles.flatMap((a) =>
      a.categories.filter((c) => c.primary).map((c) => c.categoryId),
    );
    expect(new Set(primaries).size).toBe(primaries.length);
  });
});

describe("groupListForStore", () => {
  const items = [
    item("Lessive"),
    item("Pommes"),
    item("Carottes", "checked"),
    item("Bananes"),
    item("Tomates", "unavailable"),
    item("Œufs"),
    item("Baguette", "todo", { closedInSessionId: "s1" }),
  ];

  it("groupe par rayon, dans l'ordre du parcours, rayons vides omis", () => {
    const groups = groupListForStore(items, articleMap, store.id, aisles, []);
    expect(groups.map((g) => g.aisle.name)).toEqual([
      "Fruits & Légumes",
      "Crèmerie",
      "Entretien & Maison",
    ]);
  });

  it("à acheter, puis cochées, puis introuvables ; alphabétique à défaut d'ordre appris", () => {
    const [fruits] = groupListForStore(items, articleMap, store.id, aisles, []);
    expect(fruits?.items.map((i) => articleMap.get(i.articleId)?.name)).toEqual(
      ["Bananes", "Pommes", "Carottes", "Tomates"],
    );
  });

  it("place les articles génériques en tête de leur rayon", () => {
    const [fruits] = groupListForStore(
      [...items, item("Fruits au choix")],
      articleMap,
      store.id,
      aisles,
      [],
    );
    expect(articleMap.get(fruits?.items[0]?.articleId ?? "")?.name).toBe(
      "Fruits au choix",
    );
  });

  it("suit l'ordre appris des articles quand il existe", () => {
    const order = {
      [article("Pommes").id]: 0.1,
      [article("Bananes").id]: 0.9,
    };
    const [fruits] = groupListForStore(
      items,
      articleMap,
      store.id,
      aisles,
      [],
      order,
    );
    expect(
      fruits?.items
        .filter((i) => i.status === "todo")
        .map((i) => articleMap.get(i.articleId)?.name),
    ).toEqual(["Pommes", "Bananes"]);
  });

  it("exclut les lignes archivées (clôturées)", () => {
    const groups = groupListForStore(items, articleMap, store.id, aisles, []);
    expect(groups.some((g) => g.aisle.name === "Boulangerie")).toBe(false);
  });

  it("place « À placer » en dernier, quelle que soit sa position", () => {
    const unsorted = aisles.map((a) =>
      a.isUnsorted ? { ...a, position: -1 } : a,
    );
    const otherCategory = categories.find((c) => c.isSystem)?.id ?? "";
    const custom = new Map(articleMap);
    custom.set("custom", {
      ...article("Lessive"),
      id: "custom",
      name: "Truc",
      categoryId: otherCategory,
    });
    const groups = groupListForStore(
      [...items, { ...item("Lessive"), id: "c", articleId: "custom" }],
      custom,
      store.id,
      unsorted,
      [],
    );
    expect(groups.at(-1)?.aisle.isUnsorted).toBe(true);
  });
});

describe("titre d'un rayon sans nom", () => {
  const labels: Record<string, CategoryLabel> = {
    pain: { short: "Pain", family: "Boulangerie" },
    cafe: { short: "Café & thé", family: "Épicerie sucrée" },
    petitDej: { short: "Petit-déj", family: "Épicerie sucrée" },
    biscuits: { short: "Biscuits", family: "Épicerie sucrée" },
    perso: { short: "Bio" },
  };
  const label = (id: string) => labels[id];
  const aisleWith = (...ids: string[]) => ({
    categories: [
      ...ids.map((categoryId) => ({ categoryId, primary: true })),
      // Une catégorie secondaire ne compte pas.
      { categoryId: "pain", primary: false },
    ],
  });

  it("une seule catégorie : son nom court", () => {
    expect(aisleTitle(aisleWith("cafe"), label)).toBe("Café & thé");
  });

  it("toutes de la même famille : le nom de la famille", () => {
    expect(aisleTitle(aisleWith("cafe", "petitDej", "biscuits"), label)).toBe(
      "Épicerie sucrée",
    );
  });

  it("sinon les deux plus achetées, puis le nombre des autres", () => {
    const aisle = aisleWith("pain", "petitDej", "cafe", "biscuits");
    expect(aisleTitle(aisle, label)).toBe("Pain · Petit-déj +2");
    const weights: Record<string, number> = { cafe: 9, biscuits: 3 };
    expect(aisleTitle(aisle, label, (id) => weights[id] ?? 0)).toBe(
      "Café & thé · Biscuits +2",
    );
    expect(aisleTitle(aisleWith("pain", "perso"), label)).toBe("Pain · Bio");
  });

  it("sans catégorie principale : ses articles en exception, sinon pas de titre", () => {
    const empty = { categories: [{ categoryId: "pain", primary: false }] };
    expect(aisleTitle(empty, label, undefined, ["Piles"])).toBe("Piles");
    expect(
      aisleTitle(empty, label, undefined, ["Ampoules", "Piles", "Colle"]),
    ).toBe("Ampoules · Piles +1");
    // Une catégorie principale l'emporte sur les articles.
    expect(aisleTitle(aisleWith("cafe"), label, undefined, ["Piles"])).toBe(
      "Café & thé",
    );
    expect(aisleTitle(empty, label)).toBeUndefined();
  });

  it("les articles en exception d'un rayon, triés, de ce magasin seulement ; sans eux, pas de titre", () => {
    const names = new Map([
      ["piles", { name: "Piles" }],
      ["colle", { name: "Colle" }],
      ["sel", { name: "Sel" }],
    ]);
    const exceptions = exceptionNames(
      "magasin",
      [
        { id: "1", storeId: "magasin", articleId: "piles", aisleId: "bazar" },
        { id: "2", storeId: "magasin", articleId: "colle", aisleId: "bazar" },
        { id: "3", storeId: "autre", articleId: "sel", aisleId: "bazar" },
      ],
      names,
    );
    expect(exceptions.get("bazar")).toEqual(["Colle", "Piles"]);
    const bare = { name: "", categories: [], isUnsorted: false };
    const named = aisleText(
      bare,
      new Map(),
      undefined,
      exceptions.get("bazar"),
    );
    expect(named.title).toBe("Colle · Piles");
    expect(named.untitled).toBe(false);
    expect(aisleText(bare, new Map()).untitled).toBe(true);
    expect(aisleText({ ...bare, name: "Bazar" }, new Map()).untitled).toBe(
      false,
    );
  });

  it("une catégorie renommée perd le nom court du catalogue, pas celui qu'on lui donne", () => {
    const bread = {
      name: "Pain & Viennoiseries",
      catalogKey: "pain-viennoiseries",
    };
    expect(categoryShortName(bread)).toBe("Pain");
    expect(categoryShortName({ ...bread, name: "Boulangerie" })).toBe(
      "Boulangerie",
    );
    expect(
      categoryShortName({ ...bread, name: "Boulangerie", shortName: "Boul." }),
    ).toBe("Boul.");
  });
});

describe("ranger en cochant", () => {
  const fruits = categories.find((c) => c.catalogKey === "fruits");
  const autres = categories.find((c) => c.catalogKey === "autres");
  const bio = { id: "bio", isSystem: false };

  it("une catégorie sans rayon y va entière ; sinon, ou si c'est « Autres », l'article seul", () => {
    expect(placementScope(bio, aisles)).toBe("category");
    expect(placementScope(fruits, aisles)).toBe("article");
    expect(placementScope(autres, aisles)).toBe("article");
    expect(placementScope(fruits, [])).toBe("category");
  });

  it("« Changer de rayon » s'insère juste après le rayon en cours", () => {
    const positions = insertAisleAfter(aisles, aisle("Crèmerie").id, "new");
    const order = [...aisles.filter((a) => !a.isUnsorted), { id: "new" }]
      .sort((a, b) => (positions[a.id] ?? 0) - (positions[b.id] ?? 0))
      .map((a) => ("name" in a ? a.name : a.id));
    expect(order.slice(4, 8)).toEqual([
      "Charcuterie & Traiteur",
      "Crèmerie",
      "new",
      "Fromages",
    ]);
    const first = insertAisleAfter(aisles, undefined, "new");
    expect(Math.min(...Object.values(first))).toBe(first.new);
  });

  it("le rayon en cours : celui de « Changer de rayon » s'il est plus récent que la dernière coche", () => {
    const opened = { aisleId: "b", at: 20 };
    expect(placingAisle(opened, { aisleId: "a", at: 10 })).toBe("b");
    expect(placingAisle(opened, { aisleId: "a", at: 30 })).toBe("a");
    expect(placingAisle(undefined, undefined)).toBeUndefined();
  });
});
