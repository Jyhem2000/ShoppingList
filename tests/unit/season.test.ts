import "fake-indexeddb/auto";
import { afterEach, describe, expect, it } from "vitest";
import { catalogData } from "@/data/catalog";
import { ShoppingDatabase } from "@/db/database";
import { changeRegion } from "@/db/region";
import { buildInitialData, seedDatabase } from "@/db/seed";
import {
  MONTHS,
  SEASON_CATEGORIES,
  hasSeason,
  inSeason,
  monthOf,
  regionOf,
  regionOfPhone,
  seasonChanges,
  shiftMonths,
  showsSeason,
  toggleMonth,
  zoneOf,
  type Region,
} from "@/domain/season";

const season = (key: string) => catalogData.find((a) => a.key === key)?.season;

describe("saisonnalité (docs/03 D3)", () => {
  it("de saison seulement pendant ses mois, y compris à cheval sur l'année", () => {
    const poireaux = { seasonMonths: [9, 10, 11, 12, 1, 2, 3, 4] };
    expect(inSeason(poireaux, 11)).toBe(true);
    expect(inSeason(poireaux, 1)).toBe(true);
    expect(inSeason(poireaux, 7)).toBe(false);
  });

  it("pas de pastille sans mois ni pour un article de toute l'année", () => {
    expect(hasSeason({})).toBe(false);
    expect(hasSeason({ seasonMonths: [] })).toBe(false);
    expect(hasSeason({ seasonMonths: [...MONTHS] })).toBe(false);
    expect(inSeason({ seasonMonths: [...MONTHS] }, 5)).toBe(false);
  });

  it("le calendrier ajoute ou retire un mois, mois triés", () => {
    expect(toggleMonth(undefined, 5)).toEqual([5]);
    expect(toggleMonth([9, 10, 1], 12)).toEqual([1, 9, 10, 12]);
    expect(toggleMonth([1, 9, 10], 9)).toEqual([1, 10]);
  });

  it("calendrier proposé dans la fiche pour les fruits, légumes et herbes", () => {
    expect(showsSeason({}, "legumes")).toBe(true);
    expect(showsSeason({}, "fromages")).toBe(false);
    expect(showsSeason({ seasonMonths: [11, 12] }, "fromages")).toBe(true);
  });

  it("mois de la date, à l'heure du téléphone", () => {
    expect(monthOf(new Date(2026, 10, 19).getTime())).toBe(11);
    expect(monthOf(new Date(2027, 0, 1).getTime())).toBe(1);
  });
});

describe("mois de saison du catalogue (docs/06 § 4)", () => {
  it("des mois valides, sans doublon, seulement pour les fruits, légumes et herbes", () => {
    for (const article of catalogData) {
      if (!article.season) continue;
      expect(SEASON_CATEGORIES, article.key).toContain(article.category);
      for (const months of Object.values(article.season)) {
        expect(new Set(months).size, article.key).toBe(months.length);
        for (const month of months)
          expect(MONTHS, article.key).toContain(month);
      }
    }
  });

  it("la plupart des fruits, légumes et herbes ont une saison", () => {
    const seasonal = catalogData.filter((a) =>
      SEASON_CATEGORIES.includes(a.category),
    );
    const withMonths = seasonal.filter((a) => a.season?.temperate);
    expect(withMonths.length).toBeGreaterThan(seasonal.length * 0.75);
  });

  it("les mois méditerranéens écrits pour chaque article qui a des mois tempérés", () => {
    for (const article of catalogData)
      expect(article.season?.mediterranean !== undefined, article.key).toBe(
        article.season?.temperate !== undefined,
      );
  });

  it("copiés dans l'article au premier lancement, pour la zone de la région", () => {
    const fraises = (region?: Region) =>
      buildInitialData(0, { language: "fr", region }).articles.find(
        (a) => a.catalogKey === "fraises",
      )?.seasonMonths;
    expect(fraises()).toEqual(season("fraises")?.temperate);
    expect(fraises("be")).toEqual(season("fraises")?.temperate);
    expect(fraises("fr-se")).toEqual(season("fraises")?.mediterranean);
    expect(fraises("south")).toEqual([10, 11, 12, 1, 2, 3]);
    const { articles, settings } = buildInitialData(0, {
      language: "fr",
      region: "ch",
    });
    expect(settings.region).toBe("ch");
    expect(
      articles.find((a) => a.catalogKey === "bananes")?.seasonMonths,
    ).toBeUndefined();
  });
});

describe("région des saisons (docs/03 D3)", () => {
  it("chaque région a sa zone climatique", () => {
    expect(zoneOf("fr")).toBe("temperate");
    expect(zoneOf("gb")).toBe("temperate");
    expect(zoneOf("fr-se")).toBe("mediterranean");
    expect(zoneOf("south")).toBe("southern");
    expect(zoneOf("es")).toBe("mediterranean");
    expect(zoneOf("pt")).toBe("mediterranean");
    expect(zoneOf("it")).toBe("mediterranean");
  });

  it("sans région dans les réglages : la France métropolitaine", () => {
    expect(regionOf({})).toBe("fr");
    expect(regionOf({ region: "xx" })).toBe("fr");
    expect(regionOf({ region: "be" })).toBe("be");
  });

  it("hémisphère sud : six mois de décalage, à cheval sur l'année", () => {
    expect(shiftMonths([4, 5, 6, 7, 8, 9], 6)).toEqual([10, 11, 12, 1, 2, 3]);
    expect(shiftMonths([9, 10, 11, 12, 1, 2, 3, 4], 6)).toEqual([
      3, 4, 5, 6, 7, 8, 9, 10,
    ]);
    expect(shiftMonths([...MONTHS], 6).sort((a, b) => a - b)).toEqual([
      ...MONTHS,
    ]);
  });

  it("premier lancement : le fuseau horaire, puis la langue, puis la France", () => {
    expect(regionOfPhone("Europe/Brussels", ["fr-FR"])).toBe("be");
    expect(regionOfPhone("Europe/Paris", ["en-GB"])).toBe("fr");
    expect(regionOfPhone("Europe/London", ["fr-FR"])).toBe("gb");
    expect(regionOfPhone("Australia/Sydney", ["en-GB"])).toBe("south");
    expect(regionOfPhone("America/Argentina/Buenos_Aires", [])).toBe("south");
    expect(regionOfPhone("Indian/Reunion", ["fr-FR"])).toBe("south");
    expect(regionOfPhone("America/Bahia", ["pt-BR"])).toBe("south");
    expect(regionOfPhone(undefined, ["pt-BR"])).toBe("south");
    // Fuseau inconnu ou absent : le pays d'une langue du téléphone.
    expect(regionOfPhone("America/New_York", ["en-US", "fr-CH"])).toBe("ch");
    expect(regionOfPhone(undefined, ["en-IE"])).toBe("ie");
    expect(regionOfPhone("Asia/Tokyo", ["ja-JP"])).toBe("fr");
    expect(regionOfPhone(undefined, ["fr"])).toBe("fr");
  });

  it("premier lancement en Espagne, au Portugal, en Italie, ou en espagnol ailleurs", () => {
    expect(regionOfPhone("Europe/Madrid", ["fr-FR"])).toBe("es");
    expect(regionOfPhone("Atlantic/Canary", ["es-ES"])).toBe("es");
    expect(regionOfPhone("Europe/Lisbon", ["pt-PT"])).toBe("pt");
    expect(regionOfPhone("Europe/Rome", ["it-IT"])).toBe("it");
    expect(regionOfPhone(undefined, ["it-IT"])).toBe("it");
    // Un pays sans région connue : l'Espagne pour un téléphone en espagnol.
    expect(regionOfPhone("America/Mexico_City", ["es-MX"])).toBe("es");
    expect(regionOfPhone(undefined, ["es-CO"])).toBe("es");
    expect(regionOfPhone("America/Argentina/Cordoba", ["es-AR"])).toBe("south");
    expect(regionOfPhone("America/New_York", ["en-US", "es-US"])).toBe("fr");
  });

  it("changer de zone recopie les mois du catalogue ; dans la même zone, rien", () => {
    const articles = [
      { id: "1", catalogKey: "fraises", seasonMonths: [4, 5, 11] },
      { id: "2", catalogKey: "bananes", seasonMonths: [1, 2] },
      { id: "3", seasonMonths: [6, 7] },
      { id: "4", catalogKey: "poireaux" },
    ];
    expect(seasonChanges(articles, catalogData, "fr", "be")).toEqual([]);
    expect(seasonChanges(articles, catalogData, "fr", "south")).toEqual([
      { id: "1", seasonMonths: [10, 11, 12, 1, 2, 3] },
      { id: "4", seasonMonths: [3, 4, 5, 6, 7, 8, 9, 10] },
    ]);
    expect(seasonChanges(articles, catalogData, "south", "fr-se")).toEqual([
      { id: "1", seasonMonths: season("fraises")?.mediterranean },
      { id: "4", seasonMonths: season("poireaux")?.mediterranean },
    ]);
  });
});

describe("changer de région (docs/03 D3)", () => {
  let database: ShoppingDatabase | undefined;
  afterEach(async () => {
    await database?.delete();
    database = undefined;
  });

  it("recopie les mois en une transaction, sans compter comme une modification", async () => {
    const db = new ShoppingDatabase(`region-${crypto.randomUUID()}`);
    database = db;
    await seedDatabase(db, 0, "fr");
    const byKey = async (key: string) => {
      const article = await db.articles.where("catalogKey").equals(key).first();
      if (!article) throw new Error(key);
      return article;
    };
    const strawberries = await byKey("fraises");
    await db.articles.update(strawberries.id, { seasonMonths: [11] });

    await changeRegion(db, "be");
    expect((await db.meta.get("settings"))?.value.region).toBe("be");
    expect((await byKey("fraises")).seasonMonths).toEqual([11]);

    await changeRegion(db, "south");
    expect((await db.meta.get("settings"))?.value.region).toBe("south");
    expect(await byKey("fraises")).toMatchObject({
      seasonMonths: [10, 11, 12, 1, 2, 3],
      updatedAt: strawberries.createdAt,
    });
    expect((await byKey("poireaux")).seasonMonths).toEqual([
      3, 4, 5, 6, 7, 8, 9, 10,
    ]);
  });
});
