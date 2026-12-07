import "fake-indexeddb/auto";
import { afterEach, describe, expect, it } from "vitest";

import { ShoppingDatabase } from "@/db/database";
import { addListItem } from "@/db/items";
import { seedDatabase } from "@/db/seed";
import { addTestStore } from "./fixtures";
import { purchaseStats } from "@/domain/history";
import {
  checkItem,
  closeSession,
  markUnavailable,
  moveArticle,
  moveArticleToUnplaced,
  openNextAisle,
  placeAndCheck,
  closedPurchases,
  reopenSession,
  startSession,
  uncheckItem,
} from "@/db/sessions";
import {
  applyListMerge,
  createList,
  deleteItems,
  deleteList,
  mergeIntoTwin,
  restoreItems,
  stepItem,
  updateItem,
} from "@/db/lists";
import {
  addAisle,
  createEmptyStore,
  deleteAisle,
  deleteStore,
  mergeAisleInto,
  updateAisle,
} from "@/db/stores";
import { getSettings } from "@/db/settings";
import { groupListForStore } from "@/domain/aisles";
import type { ID } from "@/domain/model";
import { learnAislePositions } from "@/domain/shopping";
import { DEFAULT_AISLE_STYLE } from "@/domain/stores";

let database: ShoppingDatabase | undefined;

afterEach(async () => {
  await database?.delete();
  database = undefined;
});

async function setup() {
  database = new ShoppingDatabase(`test-${crypto.randomUUID()}`);
  const db = database;
  await seedDatabase(db, 0);
  await addTestStore(db);
  const list = await db.lists.toCollection().first();
  const store = await db.stores.toCollection().first();
  if (!list || !store) throw new Error("données de départ absentes");
  const article = async (key: string) => {
    const found = await db.articles.where("catalogKey").equals(key).first();
    if (!found) throw new Error(key);
    return found;
  };
  const aisleOf = async (name: string) => {
    const found = (
      await db.aisles.where("storeId").equals(store.id).toArray()
    ).find((a) => a.name === name);
    if (!found) throw new Error(name);
    return found;
  };
  /** Ajoute ces articles à la liste et les coche dans cet ordre, dans leur rayon. */
  const shop = async (
    keys: string[],
    aisleNames: string[],
    at: number,
    storeId: ID = store.id,
  ) => {
    for (const key of keys) {
      const a = await article(key);
      await addListItem(db, {
        listId: list.id,
        articleId: a.id,
        quantity: 1,
        unitId: a.defaultUnitId,
      });
    }
    const session = await startSession(db, list.id, storeId, at);
    for (const [index, key] of keys.entries()) {
      const a = await article(key);
      const item = await db.items
        .where("articleId")
        .equals(a.id)
        .filter((i) => !i.closedInSessionId)
        .first();
      const aisle = await aisleOf(aisleNames[index] ?? "");
      if (item) await checkItem(db, session, item, aisle.id, at + index * 1000);
    }
    return session;
  };
  return { db, list, store, article, aisleOf, shop };
}

async function displayedAisles(db: ShoppingDatabase, storeId: ID) {
  const aisles = await db.aisles.where("storeId").equals(storeId).toArray();
  return aisles
    .filter((a) => !a.isUnsorted)
    .sort((a, b) => a.position - b.position)
    .map((a) => a.name);
}

describe("clôture et apprentissage", () => {
  it("après 3 courses Crèmerie → Fruits & Légumes → Épicerie, la liste suit cet ordre dans ce magasin seulement", async () => {
    const { db, list, store, article, shop } = await setup();
    const other = await addTestStore(db, "Autre");
    const otherBefore = await displayedAisles(db, other.id);

    for (let n = 0; n < 3; n++) {
      const session = await shop(
        ["lait", "pommes", "pates"],
        ["Crèmerie", "Fruits & Légumes", "Épicerie salée"],
        n * 86_400_000,
      );
      await closeSession(db, session.id, n * 86_400_000 + 60_000);
    }

    // La liste du prochain passage, avec les mêmes articles.
    for (const key of ["pates", "pommes", "lait"]) {
      const a = await article(key);
      await addListItem(db, {
        listId: list.id,
        articleId: a.id,
        quantity: 1,
        unitId: a.defaultUnitId,
      });
    }
    const items = await db.items.where("listId").equals(list.id).toArray();
    const groups = groupListForStore(
      items,
      new Map((await db.articles.toArray()).map((a) => [a.id, a])),
      store.id,
      await db.aisles.where("storeId").equals(store.id).toArray(),
      [],
    );
    expect(groups.map((g) => g.aisle.name)).toEqual([
      "Crèmerie",
      "Fruits & Légumes",
      "Épicerie salée",
    ]);
    expect(await displayedAisles(db, other.id)).toEqual(otherBefore);
  });

  it("les lignes cochées quittent la liste, les introuvables et les autres restent", async () => {
    const { db, list, article, shop } = await setup();
    const beurre = await article("beurre");
    await addListItem(db, {
      listId: list.id,
      articleId: beurre.id,
      quantity: 1,
      unitId: beurre.defaultUnitId,
    });
    const session = await shop(["lait"], ["Crèmerie"], 0);
    const riz = await article("riz");
    const added = await addListItem(db, {
      listId: list.id,
      articleId: riz.id,
      quantity: 1,
      unitId: riz.defaultUnitId,
    });
    await markUnavailable(db, session.id, added.item);
    await closeSession(db, session.id, 10_000);

    const visible = (await db.items.where("listId").equals(list.id).toArray())
      .filter((i) => !i.closedInSessionId)
      .map((i) => i.articleId);
    expect(visible.sort()).toEqual([beurre.id, riz.id].sort());
  });

  it("ne touche pas à l'ordre d'un magasin verrouillé", async () => {
    const { db, store, shop } = await setup();
    await db.stores.update(store.id, { orderLocked: true });
    const before = await displayedAisles(db, store.id);
    const session = await shop(
      ["pates", "pommes"],
      ["Épicerie salée", "Fruits & Légumes"],
      0,
    );
    await closeSession(db, session.id, 10_000);
    expect(await displayedAisles(db, store.id)).toEqual(before);
  });
});

describe("réouverture", () => {
  it("clôturer, rouvrir, cocher un article de plus, clôturer : chaque article une fois, apprentissage appliqué une fois", async () => {
    const { db, list, article, aisleOf, shop } = await setup();
    const session = await shop(
      ["pates", "pommes"],
      ["Épicerie salée", "Fruits & Légumes"],
      0,
    );
    const positionsBefore = Object.fromEntries(
      (await db.aisles.toArray()).map((a) => [a.id, a.position]),
    );
    await closeSession(db, session.id, 10_000);

    expect(await reopenSession(db, session.id, 20_000)).toBe(true);
    // L'ordre d'avant la clôture est rétabli, les achats réapparaissent cochés.
    expect(
      Object.fromEntries(
        (await db.aisles.toArray()).map((a) => [a.id, a.position]),
      ),
    ).toEqual(positionsBefore);
    const back = await db.items.where("listId").equals(list.id).toArray();
    expect(
      back.filter((i) => i.status === "checked" && !i.closedInSessionId),
    ).toHaveLength(2);

    const lait = await article("lait");
    const added = await addListItem(db, {
      listId: list.id,
      articleId: lait.id,
      quantity: 1,
      unitId: lait.defaultUnitId,
    });
    const reopened = await db.sessions.get(session.id);
    if (!reopened) throw new Error("session");
    await checkItem(
      db,
      reopened,
      added.item,
      (await aisleOf("Crèmerie")).id,
      20_000,
    );
    await closeSession(db, session.id, 30_000);

    const purchases = await db.purchases
      .where("sessionId")
      .equals(session.id)
      .toArray();
    const articleIds = purchases.map((p) => p.articleId);
    expect(articleIds).toHaveLength(3);
    expect(new Set(articleIds).size).toBe(3);
    // Même résultat qu'une seule clôture avec tous les achats, depuis l'ordre de départ.
    const expected = {
      ...positionsBefore,
      ...learnAislePositions(
        (await db.aisles.toArray()).map((a) => ({
          ...a,
          position: positionsBefore[a.id] ?? a.position,
        })),
        purchases,
      ),
    };
    expect(
      Object.fromEntries(
        (await db.aisles.toArray()).map((a) => [a.id, a.position]),
      ),
    ).toEqual(expected);
  });

  it("un article remis dans la liste depuis n'est pas doublé", async () => {
    const { db, list, article, shop } = await setup();
    const session = await shop(["pates"], ["Épicerie salée"], 0);
    await closeSession(db, session.id, 1000);
    const pates = await article("pates");
    await addListItem(db, {
      listId: list.id,
      articleId: pates.id,
      quantity: 2,
      unitId: pates.defaultUnitId,
    });
    expect(await reopenSession(db, session.id, 2000)).toBe(true);
    const active = (
      await db.items.where("listId").equals(list.id).toArray()
    ).filter((i) => !i.closedInSessionId && i.articleId === pates.id);
    expect(active).toHaveLength(1);
    expect(active[0]?.quantity).toBe(2);
  });

  it("supprimer la liste clôt ses courses ouvertes : le magasin reste supprimable", async () => {
    const { db, store } = await setup();
    const other = await createList(db, "Liste 2");
    const session = await startSession(db, other.id, store.id, 0);
    await deleteList(db, other.id);
    expect((await db.sessions.get(session.id))?.status).toBe("closed");
    expect(await deleteStore(db, store.id)).toBe("deleted");
    // Pas terminées pour autant : « Pas cette fois » n'est pas levé.
    expect((await closedPurchases(db)).lastClosedAt).toBeUndefined();
  });

  it("n'est plus possible une fois de nouvelles courses commencées", async () => {
    const { db, list, store, shop } = await setup();
    const first = await shop(["pates"], ["Épicerie salée"], 0);
    await closeSession(db, first.id, 1000);
    await startSession(db, list.id, store.id, 2000);
    expect(await reopenSession(db, first.id, 3000)).toBe(false);
    // Les lignes archivées des courses précédentes sont supprimées, l'état gardé pour
    // les rouvrir aussi.
    const items = await db.items.where("listId").equals(list.id).toArray();
    expect(items.filter((i) => i.closedInSessionId)).toEqual([]);
    expect((await db.sessions.get(first.id))?.learningSnapshot).toBeUndefined();
  });
});

describe("changer un article de rayon", () => {
  it("seulement cet article : une exception pour ce magasin ; toute la catégorie : nouveau rayon principal", async () => {
    const { db, store, article, aisleOf } = await setup();
    const lait = await article("lait");
    const frais = await aisleOf("Charcuterie & Traiteur");
    await moveArticle(db, {
      storeId: store.id,
      article: lait,
      aisleId: frais.id,
      scope: "article",
    });
    const overrides = await db.overrides.toArray();
    expect(overrides.map((o) => [o.articleId, o.aisleId])).toEqual([
      [lait.id, frais.id],
    ]);

    await moveArticle(db, {
      storeId: store.id,
      article: lait,
      aisleId: frais.id,
      scope: "category",
    });
    expect(await db.overrides.count()).toBe(0);
    const aisles = await db.aisles.where("storeId").equals(store.id).toArray();
    const primaries = aisles.filter((a) =>
      a.categories.some((c) => c.categoryId === lait.categoryId && c.primary),
    );
    expect(primaries.map((a) => a.id)).toEqual([frais.id]);
    const cremerie = aisles.find((a) => a.name === "Crèmerie");
    expect(
      cremerie?.categories.find((c) => c.categoryId === lait.categoryId)
        ?.primary,
    ).toBe(false);
  });
});

describe("changer un article de rayon, retour dans « À placer »", () => {
  it("ni rayon créé, ni ordre ni rayon en cours changés ; rangé ensuite dans le rayon en cours à la coche", async () => {
    const { db, list, store, article, aisleOf } = await setup();
    const lait = await article("lait");
    const frais = await aisleOf("Charcuterie & Traiteur");
    const { item } = await addListItem(db, {
      listId: list.id,
      articleId: lait.id,
      quantity: 1,
      unitId: lait.defaultUnitId,
    });
    const session = await startSession(db, list.id, store.id, 1000);
    await openNextAisle(db, session, frais.id, 1500);
    const opened = (await db.sessions.get(session.id))?.openedAisle;
    const before = await db.aisles.where("storeId").equals(store.id).toArray();
    const placeOf = async () => {
      const aisles = await db.aisles
        .where("storeId")
        .equals(store.id)
        .toArray();
      const [group] = groupListForStore(
        [item],
        new Map([[lait.id, lait]]),
        store.id,
        aisles,
        await db.overrides.toArray(),
      );
      return group?.aisle;
    };

    // Seulement cet article : une exception vers « À placer ».
    await moveArticleToUnplaced(
      db,
      { storeId: store.id, article: lait, scope: "article" },
      2000,
    );
    expect((await placeOf())?.isUnsorted).toBe(true);
    const after = await db.aisles.where("storeId").equals(store.id).toArray();
    expect(after.map((a) => [a.id, a.position])).toEqual(
      before.map((a) => [a.id, a.position]),
    );
    expect((await db.sessions.get(session.id))?.openedAisle).toEqual(opened);

    // Toute la catégorie : elle quitte son rayon principal, l'exception disparaît.
    await moveArticleToUnplaced(
      db,
      { storeId: store.id, article: lait, scope: "category" },
      3000,
    );
    expect(await db.overrides.count()).toBe(0);
    expect((await placeOf())?.isUnsorted).toBe(true);
    const cremerie = await aisleOf("Crèmerie");
    expect(
      cremerie.categories.some((c) => c.categoryId === lait.categoryId),
    ).toBe(false);

    // Cochée, elle est rangée dans le rayon en cours, avec toute sa catégorie.
    const target = await placeAndCheck(
      db,
      session,
      item,
      lait,
      opened?.aisleId,
      4000,
    );
    expect(target).toBe(opened?.aisleId);
    expect((await placeOf())?.id).toBe(opened?.aisleId);
  });
});

describe("rayon neuf qui ne reçoit qu'un article", () => {
  it("catégorie déjà rangée ailleurs : exception, et le rayon prend l'icône de la catégorie et une couleur", async () => {
    database = new ShoppingDatabase(`test-${crypto.randomUUID()}`);
    const db = database;
    await seedDatabase(db, 0);
    const list = await db.lists.toCollection().first();
    if (!list) throw new Error("liste");
    const store = await createEmptyStore(db, "Marché", 0);
    const add = async (key: string) => {
      const found = await db.articles.where("catalogKey").equals(key).first();
      if (!found) throw new Error(key);
      const { item } = await addListItem(db, {
        listId: list.id,
        articleId: found.id,
        quantity: 1,
        unitId: found.defaultUnitId,
      });
      return { article: found, item };
    };
    const lait = await add("lait");
    const beurre = await add("beurre");
    const session = await startSession(db, list.id, store.id, 1000);
    const first = await placeAndCheck(
      db,
      session,
      lait.item,
      lait.article,
      undefined,
      2000,
    );
    const next = await openNextAisle(db, session, first, 3000);
    await placeAndCheck(
      db,
      session,
      beurre.item,
      beurre.article,
      next.id,
      4000,
    );
    const stored = await db.aisles.get(next.id);
    const category = await db.categories.get(beurre.article.categoryId);
    expect(stored?.categories).toEqual([]);
    expect(stored?.icon).toBe(category?.icon);
    expect(stored?.color).not.toBe(DEFAULT_AISLE_STYLE.color);
    expect(
      (await db.overrides.toArray()).map((o) => [o.articleId, o.aisleId]),
    ).toEqual([[beurre.article.id, next.id]]);
  });
});

describe("rayon vidé par une correction", () => {
  it("il reprend le style d'un rayon neuf, et la clôture le supprime même s'il vient d'une course passée ; un rayon ajouté dans Gérer reste", async () => {
    database = new ShoppingDatabase(`test-${crypto.randomUUID()}`);
    const db = database;
    await seedDatabase(db, 0);
    const list = await db.lists.toCollection().first();
    if (!list) throw new Error("liste");
    const store = await createEmptyStore(db, "Marché", 0);
    const add = async (key: string) => {
      const found = await db.articles.where("catalogKey").equals(key).first();
      if (!found) throw new Error(key);
      const { item } = await addListItem(db, {
        listId: list.id,
        articleId: found.id,
        quantity: 1,
        unitId: found.defaultUnitId,
      });
      return { article: found, item };
    };
    const lait = await add("lait");
    const beurre = await add("beurre");
    // Course 1 : le lait range la crèmerie dans un rayon neuf.
    const first = await startSession(db, list.id, store.id, 1000);
    const cremerie = await placeAndCheck(
      db,
      first,
      lait.item,
      lait.article,
      undefined,
      2000,
    );
    await closeSession(db, first.id, 3000);
    const manual = await addAisle(db, store.id, 3500);
    // Course 2 : toute la crèmerie revient dans « À placer ».
    const second = await startSession(db, list.id, store.id, 4000);
    await moveArticleToUnplaced(
      db,
      { storeId: store.id, article: beurre.article, scope: "category" },
      5000,
    );
    const emptied = await db.aisles.get(cremerie);
    expect(emptied?.categories).toEqual([]);
    expect(emptied?.icon).toBe(DEFAULT_AISLE_STYLE.icon);
    expect(emptied?.color).toBe(DEFAULT_AISLE_STYLE.color);
    await closeSession(db, second.id, 6000);
    expect(await db.aisles.get(cremerie)).toBeUndefined();
    expect(await db.aisles.get(manual.id)).toBeDefined();
  });
});

describe("magasin construit pendant les courses", () => {
  it("ranger en cochant, « Changer de rayon », rayons vides retirés à la clôture", async () => {
    database = new ShoppingDatabase(`test-${crypto.randomUUID()}`);
    const db = database;
    await seedDatabase(db, 0);
    const list = await db.lists.toCollection().first();
    if (!list) throw new Error("liste");
    const store = await createEmptyStore(db, "Marché", 0);
    const items = new Map<string, Awaited<ReturnType<typeof addListItem>>>();
    const article = async (key: string) => {
      const found = await db.articles.where("catalogKey").equals(key).first();
      if (!found) throw new Error(key);
      return found;
    };
    for (const key of ["pommes", "bananes", "lait"]) {
      const a = await article(key);
      items.set(
        key,
        await addListItem(db, {
          listId: list.id,
          articleId: a.id,
          quantity: 1,
          unitId: a.defaultUnitId,
        }),
      );
    }
    const session = await startSession(db, list.id, store.id, 1000);
    const place = async (
      key: string,
      target: string | undefined,
      at: number,
    ) => {
      const added = items.get(key);
      if (!added) throw new Error(key);
      return placeAndCheck(
        db,
        session,
        added.item,
        await article(key),
        target,
        at,
      );
    };

    // Premier article : le rayon 1 s'ouvre, toute la catégorie Fruits y va.
    const first = await place("pommes", undefined, 2000);
    const fruits = await db.categories
      .filter((c) => c.catalogKey === "fruits")
      .first();
    let aisle = await db.aisles.get(first);
    expect(aisle?.categories).toEqual([
      { categoryId: fruits?.id, primary: true },
    ]);
    expect(aisle?.icon).toBe(fruits?.icon);
    // Ses autres articles restent « À placer » pendant ces courses (vue du mode courses).
    expect((await db.sessions.get(session.id))?.placedCategories).toEqual([
      { categoryId: fruits?.id, at: 2000 },
    ]);

    // Changer de rayon (deux fois de suite : un seul rayon vide), puis le lait.
    const next = await openNextAisle(db, session, first, 3000);
    const again = await openNextAisle(db, session, next.id, 3500);
    expect(again.id).toBe(next.id);
    const second = await place("lait", next.id, 4000);
    expect(second).toBe(next.id);

    // Sa catégorie a déjà un rayon (Fruits, au rayon 1) : seul cet article est rangé ici.
    await place("bananes", second, 5000);
    expect(await db.overrides.filter((o) => o.aisleId === second).count()).toBe(
      1,
    );

    // Un rayon ouvert et laissé vide disparaît à la clôture.
    const empty = await openNextAisle(db, session, second, 6000);
    await closeSession(db, session.id, 7000);
    expect(await db.aisles.get(empty.id)).toBeUndefined();
    // Le rayon en cours disparu est oublié : une réouverture rangera la suite après
    // le rayon de la dernière coche, pas en tête du magasin.
    expect((await db.sessions.get(session.id))?.openedAisle).toBeUndefined();
    const kept = (await db.aisles.where("storeId").equals(store.id).toArray())
      .filter((a) => !a.isUnsorted)
      .sort((a, b) => a.position - b.position)
      .map((a) => a.id);
    expect(kept).toEqual([first, second]);
    aisle = await db.aisles.get(second);
    expect(aisle?.categories).toHaveLength(1);
  });
});

describe("deux lignes d'un même article (types différents)", () => {
  it("chaque ligne a son achat : cocher, décocher, introuvable, quantité, suppression", async () => {
    const { db, list, store, article, aisleOf } = await setup();
    const pommes = await article("pommes");
    const line = async (types: string[]) => {
      const added = await addListItem(db, {
        listId: list.id,
        articleId: pommes.id,
        quantity: 1,
        unitId: pommes.defaultUnitId,
        acceptedTypes: types,
      });
      return added.item;
    };
    const golden = await line(["Golden"]);
    const gala = await line(["Gala"]);
    const session = await startSession(db, list.id, store.id, 1000);
    const aisle = await aisleOf("Fruits & Légumes");
    const bought = async () =>
      (await db.purchases.where("sessionId").equals(session.id).toArray())
        .map(
          (p) => `${p.itemId === golden.id ? "golden" : "gala"}:${p.quantity}`,
        )
        .sort();

    await checkItem(db, session, golden, aisle.id, 2000);
    await checkItem(db, session, gala, aisle.id, 3000);
    expect(await bought()).toEqual(["gala:1", "golden:1"]);
    await uncheckItem(db, session.id, gala, 4000);
    expect(await bought()).toEqual(["golden:1"]);
    await markUnavailable(db, session.id, gala, 5000);
    expect(await bought()).toEqual(["golden:1"]);

    // Quantité changée sur une ligne cochée : son achat suit.
    await updateItem(db, golden.id, { quantity: 3 });
    expect(await bought()).toEqual(["golden:3"]);

    // Supprimée : plus d'achat ; « Annuler » rend la ligne et son achat.
    const removed = await deleteItems(db, [golden.id]);
    expect(await bought()).toEqual([]);
    await restoreItems(db, removed);
    expect(await bought()).toEqual(["golden:3"]);
  });

  it("deux lignes cochées réunies : un seul achat, quantité réunie", async () => {
    const { db, list, store, article, aisleOf } = await setup();
    const pommes = await article("pommes");
    const line = async (types: string[], quantity: number) =>
      (
        await addListItem(db, {
          listId: list.id,
          articleId: pommes.id,
          quantity,
          unitId: pommes.defaultUnitId,
          acceptedTypes: types,
        })
      ).item;
    const golden = await line(["Golden"], 1);
    const gala = await line(["Gala"], 2);
    const session = await startSession(db, list.id, store.id, 1000);
    const aisle = await aisleOf("Fruits & Légumes");
    await checkItem(db, session, golden, aisle.id, 2000);
    await checkItem(db, session, gala, aisle.id, 3000);

    // « Gala » devient « Golden » : la ligne rejoint l'autre.
    await updateItem(db, gala.id, { acceptedTypes: ["Golden"] });
    expect(await mergeIntoTwin(db, gala.id, 4000)).toBe(golden.id);
    const purchases = await db.purchases
      .where("sessionId")
      .equals(session.id)
      .toArray();
    expect(purchases.map((p) => [p.itemId, p.quantity])).toEqual([
      [golden.id, 3],
    ]);
    expect((await db.items.get(golden.id))?.quantity).toBe(3);
  });

  it("− / + d'une ligne cochée : appuis rapprochés tous comptés, l'achat suit l'unité", async () => {
    const { db, list, store, article, aisleOf } = await setup();
    const cerises = await article("cerises");
    const { item } = await addListItem(db, {
      listId: list.id,
      articleId: cerises.id,
      quantity: 950,
      unitId: cerises.defaultUnitId,
    });
    const session = await startSession(db, list.id, store.id, 1000);
    await checkItem(
      db,
      session,
      item,
      (await aisleOf("Fruits & Légumes")).id,
      2000,
    );
    const kg = await db.units.where("slug").equals("kg").first();
    // 950 g → 1 kg → 1,5 kg → 2 kg, sans perdre un appui.
    await Promise.all([1, 2, 3].map(() => stepItem(db, item.id, 1)));
    const line = await db.items.get(item.id);
    expect([line?.quantity, line?.unitId]).toEqual([2, kg?.id]);
    const purchases = await db.purchases.toArray();
    expect(purchases.map((p) => [p.quantity, p.unitId])).toEqual([[2, kg?.id]]);
    // En descendant sous 1 kg, retour à l'unité de l'article.
    await stepItem(db, item.id, -1);
    await stepItem(db, item.id, -1);
    await stepItem(db, item.id, -1);
    const back = await db.items.get(item.id);
    expect([back?.quantity, back?.unitId]).toEqual([
      950,
      cerises.defaultUnitId,
    ]);
  });

  it("un achat d'avant la 1.0.1 (sans ligne) suit encore la sienne", async () => {
    const { db, list, store, article, aisleOf } = await setup();
    const lait = await article("lait");
    const { item } = await addListItem(db, {
      listId: list.id,
      articleId: lait.id,
      quantity: 1,
      unitId: lait.defaultUnitId,
    });
    const session = await startSession(db, list.id, store.id, 1000);
    await checkItem(db, session, item, (await aisleOf("Crèmerie")).id, 2000);
    await db.purchases.toCollection().modify((p) => {
      delete p.itemId;
    });
    await updateItem(db, item.id, { quantity: 2 });
    expect((await db.purchases.toArray()).map((p) => p.quantity)).toEqual([2]);
    await deleteItems(db, [item.id]);
    expect(await db.purchases.count()).toBe(0);
  });

  it("« Annuler » après la fin des courses : la ligne revient à acheter, sans achat", async () => {
    const { db, list, article, shop } = await setup();
    const session = await shop(["lait"], ["Crèmerie"], 1000);
    const lait = await article("lait");
    const line = await db.items.where("articleId").equals(lait.id).first();
    if (!line) throw new Error("lait");
    const removed = await deleteItems(db, [line.id]);
    expect(removed.purchases).toHaveLength(1);
    await closeSession(db, session.id, 5000);
    await restoreItems(db, removed);
    expect(
      await db.purchases.where("sessionId").equals(session.id).count(),
    ).toBe(0);
    const restored = await db.items.get(line.id);
    expect(restored?.status).toBe("todo");
    expect(restored?.closedInSessionId).toBeUndefined();
    expect(restored?.listId).toBe(list.id);
  });

  it("« Annuler » après la fin des courses et le début d'autres : à acheter", async () => {
    const { db, list, store, article, shop } = await setup();
    const session = await shop(["lait"], ["Crèmerie"], 1000);
    const lait = await article("lait");
    const line = await db.items.where("articleId").equals(lait.id).first();
    if (!line) throw new Error("lait");
    const removed = await deleteItems(db, [line.id]);
    await closeSession(db, session.id, 5000);
    await startSession(db, list.id, store.id, 6000);
    await restoreItems(db, removed);
    expect((await db.items.get(line.id))?.status).toBe("todo");
    expect(await db.purchases.where("articleId").equals(lait.id).count()).toBe(
      0,
    );
  });

  it("« Pas pris » rend le rayon où la ligne avait été prise (« Annuler »)", async () => {
    const { db, list, store, article, aisleOf } = await setup();
    const lait = await article("lait");
    const { item } = await addListItem(db, {
      listId: list.id,
      articleId: lait.id,
      quantity: 1,
      unitId: lait.defaultUnitId,
    });
    const session = await startSession(db, list.id, store.id, 1000);
    // Pris ailleurs que dans son rayon.
    const elsewhere = await aisleOf("Fruits & Légumes");
    await checkItem(db, session, item, elsewhere.id, 2000);
    expect(await markUnavailable(db, session.id, item, 3000)).toBe(
      elsewhere.id,
    );
    expect(await markUnavailable(db, session.id, item, 4000)).toBeUndefined();
  });

  it("ajouter à une ligne déjà dans le caddie : elle le reste, son achat suit", async () => {
    const { db, list, store, article, aisleOf } = await setup();
    const lait = await article("lait");
    const { item } = await addListItem(db, {
      listId: list.id,
      articleId: lait.id,
      quantity: 1,
      unitId: lait.defaultUnitId,
    });
    const session = await startSession(db, list.id, store.id, 1000);
    await checkItem(db, session, item, (await aisleOf("Crèmerie")).id, 2000);
    const inCart = await applyListMerge(db, list.id, [
      {
        articleId: lait.id,
        existingId: item.id,
        quantity: 3,
        unitId: lait.defaultUnitId,
        acceptedTypes: [],
        kind: "merged",
      },
    ]);
    expect(inCart.map((line) => line.id)).toEqual([item.id]);
    expect((await db.items.get(item.id))?.status).toBe("checked");
    expect((await db.purchases.toArray()).map((p) => p.quantity)).toEqual([3]);
  });

  it("« Annuler » après avoir remis le même article : une seule ligne", async () => {
    const { db, list, article } = await setup();
    const lait = await article("lait");
    const input = {
      listId: list.id,
      articleId: lait.id,
      quantity: 1,
      unitId: lait.defaultUnitId,
    };
    const first = await addListItem(db, input);
    const removed = await deleteItems(db, [first.item.id]);
    await addListItem(db, { ...input, quantity: 2 });
    await restoreItems(db, removed);
    const lines = await db.items.where("articleId").equals(lait.id).toArray();
    expect(lines).toHaveLength(1);
    expect(lines[0]?.quantity).toBe(3);
  });
});

describe("rayons modifiés pendant les courses", () => {
  it("un rayon ajouté à la main prend une couleur libre du magasin", async () => {
    const { db, store } = await setup();
    const others = await db.aisles.where("storeId").equals(store.id).toArray();
    const aisle = await addAisle(db, store.id, 2000);
    expect(aisle.color).not.toBe("gris");
    expect(others.map((a) => a.color)).not.toContain(aisle.color);
  });

  it("un rayon créé et nommé dans Gérer reste à la clôture", async () => {
    const { db, list, store } = await setup();
    const session = await startSession(db, list.id, store.id, 1000);
    const aisle = await addAisle(db, store.id, 2000);
    await updateAisle(db, aisle.id, { name: "Bio" });
    await closeSession(db, session.id, 3000);
    expect(await db.aisles.get(aisle.id)).toBeDefined();
  });

  it("fusion : les achats suivent le rayon gardé ; suppression : le rayon en cours est oublié", async () => {
    const { db, list, store, article, aisleOf } = await setup();
    const lait = await article("lait");
    const { item } = await addListItem(db, {
      listId: list.id,
      articleId: lait.id,
      quantity: 1,
      unitId: lait.defaultUnitId,
    });
    const session = await startSession(db, list.id, store.id, 1000);
    const cremerie = await aisleOf("Crèmerie");
    const epicerie = await aisleOf("Épicerie salée");
    await checkItem(db, session, item, cremerie.id, 2000);
    await mergeAisleInto(db, cremerie.id, epicerie.id, 3000);
    const [purchase] = await db.purchases
      .where("sessionId")
      .equals(session.id)
      .toArray();
    expect(purchase?.aisleId).toBe(epicerie.id);

    const opened = await openNextAisle(db, session, epicerie.id, 4000);
    await deleteAisle(db, opened.id, false, 5000);
    expect((await db.sessions.get(session.id))?.openedAisle).toBeUndefined();

    // Rayon supprimé : l'achat passe au nouveau rayon de l'article (« À placer »).
    await deleteAisle(db, epicerie.id, false, 6000);
    const unsorted = (
      await db.aisles.where("storeId").equals(store.id).toArray()
    ).find((a) => a.isUnsorted);
    expect((await db.purchases.get(purchase?.id ?? ""))?.aisleId).toBe(
      unsorted?.id,
    );
  });
});

describe("rouvrir depuis le bilan", () => {
  it("la liste des courses rouvertes devient la liste courante", async () => {
    const { db, list, shop } = await setup();
    const session = await shop(["lait"], ["Crèmerie"], 1000);
    await closeSession(db, session.id, 2000);
    const other = await createList(db, "Autre");
    expect((await getSettings(db))?.currentListId).toBe(other.id);
    expect(await reopenSession(db, session.id, 3000)).toBe(true);
    expect((await getSettings(db))?.currentListId).toBe(list.id);
    expect((await db.sessions.get(session.id))?.reopenedAt).toBe(3000);
  });
});

describe("unité selon l'usage", () => {
  const statsOf = async (db: ShoppingDatabase) =>
    purchaseStats(await closedPurchases(db), await db.units.toArray());
  it("apprise des courses terminées seulement, à partir de 3 achats", async () => {
    const { db, list, store, article, aisleOf } = await setup();
    const lait = await article("lait");
    const pack = await db.units.where("slug").equals("pack").first();
    if (!pack) throw new Error("pack");
    const aisle = await aisleOf("Crèmerie");
    const buy = async (day: number, close: boolean) => {
      const { item } = await addListItem(db, {
        listId: list.id,
        articleId: lait.id,
        quantity: 1,
        unitId: pack.id,
      });
      const session = await startSession(
        db,
        list.id,
        store.id,
        day * 86_400_000,
      );
      await checkItem(db, session, item, aisle.id, day * 86_400_000 + 1000);
      if (close) await closeSession(db, session.id, day * 86_400_000 + 60_000);
    };
    await buy(1, true);
    await buy(2, true);
    await buy(3, false);
    // Deux courses terminées, la troisième encore ouverte : pas encore d'habitude.
    expect((await statsOf(db)).usual.has(lait.id)).toBe(false);
    const open = await db.sessions.where("status").equals("open").first();
    if (open) await closeSession(db, open.id, 3 * 86_400_000 + 60_000);
    const stats = await statsOf(db);
    expect(stats.purchaseCounts.get(lait.id)).toBe(3);
    expect(stats.usual.get(lait.id)).toEqual({ unitId: pack.id, quantity: 1 });
    // Anti-oubli : un achat par jour, fin des dernières courses terminées.
    expect(stats.rhythms.get(lait.id)?.interval).toBe(86_400_000);
    expect(stats.lastClosedAt).toBe(3 * 86_400_000 + 60_000);
  });
});
