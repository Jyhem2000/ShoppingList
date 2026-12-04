import "fake-indexeddb/auto";
import { afterEach, describe, expect, it } from "vitest";
import {
  categoriesData,
  familiesData,
  keywordRules,
  keywordsData,
  unitsData,
} from "@/data";
import { catalogData } from "@/data/catalog";
import { ShoppingDatabase } from "@/db/database";
import { addListItem } from "@/db/items";
import { mergeIntoTwin, updateItem } from "@/db/lists";
import { buildInitialData, seedDatabase } from "@/db/seed";
import { buildEmptyStore } from "@/db/stores";
import { languages } from "@/domain/language";
import { accentKey } from "@/domain/slug";
import pack from "@/icons/packData";
import { DISH_PREFIX } from "@/icons/pack";
import { groupIcons } from "@/icons/lucide";

let database: ShoppingDatabase | undefined;

function open(): ShoppingDatabase {
  database = new ShoppingDatabase(`test-${crypto.randomUUID()}`);
  return database;
}

afterEach(async () => {
  await database?.delete();
  database = undefined;
});

describe("données initiales", () => {
  const data = buildInitialData(0);

  it("contient au moins ~150 articles, chacun avec une clé catalogue unique", () => {
    expect(data.articles.length).toBeGreaterThanOrEqual(150);
    const keys = catalogData.map((a) => a.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it.each(languages)(
    "n'a ni slug en double, ni alias qui désigne deux articles (accents compris) (%s)",
    (language) => {
      const data = buildInitialData(0, { language });
      for (const items of [data.articles, data.categories, data.units]) {
        const slugs = items.map((i) => i.slug);
        expect(new Set(slugs).size).toBe(slugs.length);
      }
      const owner = new Map<string, string>();
      for (const article of data.articles) {
        for (const name of [article.name, ...article.aliases]) {
          // « Pâté » et « Pâtes » ne diffèrent que par les accents : permis, la saisie
          // les départage.
          const key = accentKey(name);
          const previous = owner.get(key);
          expect(
            previous === undefined || previous === article.name,
            `« ${name} » désigne ${previous ?? ""} et ${article.name}`,
          ).toBe(true);
          owner.set(key, article.name);
        }
      }
    },
  );

  it("donne chaque texte du catalogue dans toutes les langues", () => {
    const missing: string[] = [];
    const has = (what: string, text: Record<string, unknown> | undefined) => {
      if (!text) return;
      for (const language of languages) {
        const value = text[language];
        if (
          value === undefined ||
          value === "" ||
          (Array.isArray(value) && value.length === 0 && what !== "alias")
        )
          missing.push(`${what} ${language}`);
      }
    };
    for (const a of catalogData) {
      has(`nom ${a.key}`, a.name);
      has("alias", a.aliases);
      has(`types ${a.key}`, a.types);
    }
    for (const c of categoriesData) {
      has(`catégorie ${c.key}`, c.name);
      has(`nom court ${c.key}`, c.short);
    }
    for (const f of familiesData) has(`famille ${f.key}`, f.name);
    for (const u of unitsData) has(`unité ${u.key}`, u.name);
    keywordsData.forEach((r, i) => has(`mots-clés ${i}`, r.match));
    expect(missing).toEqual([]);
  });

  it("donne les types d'un article dans le même nombre et le même ordre dans chaque langue", () => {
    // Le changement de langue et l'import traduisent un type par sa place.
    const uneven = catalogData
      .filter(
        (a) =>
          a.types &&
          new Set(languages.map((language) => a.types?.[language].length))
            .size > 1,
      )
      .map((a) => a.key);
    expect(uneven).toEqual([]);
  });

  it("n'utilise que des icônes connues : pack pour les articles et la grille du catalogue, Lucide pour les catégories", () => {
    const articleIcons = [
      ...data.articles.map((a) => a.icon),
      ...keywordRules.map((r) => r.icon),
      ...categoriesData.map((c) => c.cover),
    ].filter((icon) => icon !== undefined);
    expect(articleIcons.filter((icon) => !(icon in pack))).toEqual([]);
    const groupIconNames = data.categories.map((c) => c.icon);
    expect(
      groupIconNames.filter(
        (icon) => icon === undefined || !(icon in groupIcons),
      ),
    ).toEqual([]);
  });

  it("donne à chaque article du catalogue un dessin : le sien, ou celui d'un article proche", () => {
    // Le sien quand il existe ; sinon il reprend un dessin existant (Cannelle → Épices).
    expect(
      catalogData
        .filter((a) => (a.key in pack ? a.icon !== a.key : !(a.icon ?? "")))
        .map((a) => a.key),
    ).toEqual([]);
    expect(
      catalogData.filter((a) => !((a.icon ?? "") in pack)).map((a) => a.key),
    ).toEqual([]);
  });

  it("n'a aucun dessin sans article de même clé, hors icônes de plats", () => {
    const keys = new Set(catalogData.map((a) => a.key));
    expect(
      Object.keys(pack).filter(
        (name) => !keys.has(name) && !name.startsWith(DISH_PREFIX),
      ),
    ).toEqual([]);
  });

  it("donne un nom court et une famille connue à chaque catégorie, sauf les catégories système", () => {
    const families = new Set(familiesData.map((f) => f.key));
    const missing = categoriesData
      .filter(
        (c) =>
          !c.system &&
          (!c.short?.fr || c.family === undefined || !families.has(c.family)),
      )
      .map((c) => c.key);
    expect(missing).toEqual([]);
  });

  it("ne référence que des catégories et unités existantes", () => {
    const categoryKeys = new Set(data.categories.map((c) => c.catalogKey));
    const unitKeys = new Set(data.units.map((u) => u.slug));
    for (const rule of keywordRules) {
      expect(categoryKeys.has(rule.category), rule.category).toBe(true);
      expect(unitKeys.has(rule.unit), rule.unit).toBe(true);
    }
  });
});

describe("premier lancement", () => {
  it("copie les données initiales une seule fois", async () => {
    const db = open();
    expect(await seedDatabase(db)).toBe(true);
    expect(await seedDatabase(db)).toBe(false);

    expect(await db.articles.count()).toBe(catalogData.length);
    // Aucun magasin : le premier se crée au premier « Commencer les courses ».
    expect(await db.stores.count()).toBe(0);
    expect(await db.aisles.count()).toBe(0);
    const lists = await db.lists.toArray();
    expect(lists.map((l) => l.name)).toEqual(["Liste 1"]);
    const settings = (await db.meta.get("settings"))?.value;
    expect(settings?.currentListId).toBe(lists[0]?.id);
  });

  it("ne touche à rien si l'utilisateur a déjà des données", async () => {
    const db = open();
    await seedDatabase(db);
    const eggs = await db.articles.where("slug").equals("oeufs").first();
    await db.articles.update(eggs?.id ?? "", { name: "Œufs frais" });
    await seedDatabase(db);
    const renamed = await db.articles.get(eggs?.id ?? "");
    expect(renamed?.name).toBe("Œufs frais");
  });
});

describe("une seule ligne par article et par choix de types dans une liste", () => {
  it("n'ajoute pas un article déjà présent et renvoie la ligne existante", async () => {
    const db = open();
    await seedDatabase(db);
    const list = await db.lists.toCollection().first();
    const apples = await db.articles.where("slug").equals("pommes").first();
    const input = {
      listId: list?.id ?? "",
      articleId: apples?.id ?? "",
      quantity: 2,
      unitId: apples?.defaultUnitId ?? "",
    };
    const first = await addListItem(db, input);
    expect(first.kind).toBe("added");
    const second = await addListItem(db, { ...input, quantity: 1 });
    expect(second.kind).toBe("exists");
    expect(second.item.quantity).toBe(2);
    expect(await db.items.count()).toBe(1);
  });

  it("ignore les lignes archivées (clôturées)", async () => {
    const db = open();
    await seedDatabase(db);
    const list = await db.lists.toCollection().first();
    const apples = await db.articles.where("slug").equals("pommes").first();
    const input = {
      listId: list?.id ?? "",
      articleId: apples?.id ?? "",
      quantity: 1,
      unitId: apples?.defaultUnitId ?? "",
    };
    const first = await addListItem(db, input);
    await db.items.update(first.item.id, { closedInSessionId: "session" });
    expect((await addListItem(db, input)).kind).toBe("added");
  });

  it("types différents : une ligne à part ; mêmes types : « déjà dans la liste »", async () => {
    const db = open();
    await seedDatabase(db);
    const list = await db.lists.toCollection().first();
    const sugar = await db.articles.where("slug").equals("sucre").first();
    const input = {
      listId: list?.id ?? "",
      articleId: sugar?.id ?? "",
      quantity: 1,
      unitId: sugar?.defaultUnitId ?? "",
    };
    const powder = { ...input, acceptedTypes: ["en poudre"] };
    expect((await addListItem(db, powder)).kind).toBe("added");
    expect(
      (await addListItem(db, { ...input, acceptedTypes: ["glace"] })).kind,
    ).toBe("added");
    expect((await addListItem(db, input)).kind).toBe("added");
    expect(
      (await addListItem(db, { ...input, acceptedTypes: ["En poudre"] })).kind,
    ).toBe("exists");
    expect(await db.items.count()).toBe(3);
  });

  it("une ligne dont les types rejoignent ceux d'une autre fusionne avec elle", async () => {
    const db = open();
    await seedDatabase(db);
    const list = await db.lists.toCollection().first();
    const apples = await db.articles.where("slug").equals("pommes").first();
    const piece = await db.units.where("slug").equals("piece").first();
    const input = {
      listId: list?.id ?? "",
      articleId: apples?.id ?? "",
      unitId: piece?.id ?? "",
    };
    const golden = await addListItem(db, {
      ...input,
      quantity: 2,
      acceptedTypes: ["Golden"],
    });
    const granny = await addListItem(db, {
      ...input,
      quantity: 3,
      acceptedTypes: ["Granny Smith"],
      note: "pour la tarte",
    });
    expect(await mergeIntoTwin(db, granny.item.id)).toBeUndefined();
    await updateItem(db, granny.item.id, { acceptedTypes: ["Golden"] });
    expect(await mergeIntoTwin(db, granny.item.id)).toBe(golden.item.id);
    const kept = await db.items.get(golden.item.id);
    expect(kept?.quantity).toBe(5);
    expect(kept?.note).toBe("pour la tarte");
    expect(await db.items.count()).toBe(1);
  });

  it("autorise le même article dans deux listes différentes", async () => {
    const db = open();
    await seedDatabase(db);
    const apples = await db.articles.where("slug").equals("pommes").first();
    const input = {
      articleId: apples?.id ?? "",
      quantity: 1,
      unitId: apples?.defaultUnitId ?? "",
    };
    expect((await addListItem(db, { ...input, listId: "a" })).kind).toBe(
      "added",
    );
    expect((await addListItem(db, { ...input, listId: "b" })).kind).toBe(
      "added",
    );
  });
});

describe("catégories système", () => {
  it("rangent « Autres » et « Achats ponctuels » dans « À placer » d'un nouveau magasin", () => {
    const data = buildInitialData(0);
    const { aisles } = buildEmptyStore("Marché", data.categories, 0);
    const system = data.categories.filter((c) => c.isSystem).map((c) => c.id);
    expect(system).toHaveLength(2);
    expect(aisles).toHaveLength(1);
    expect(aisles[0]?.isUnsorted).toBe(true);
    expect(aisles[0]?.categories.map((c) => c.categoryId)).toEqual(system);
  });
});
