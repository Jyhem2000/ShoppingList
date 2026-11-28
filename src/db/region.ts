import {
  changesSeasons,
  regionOf,
  seasonChanges,
  type Region,
} from "@/domain/season";
import type { ShoppingDatabase } from "./database";
import { getSettings, updateSettings } from "./settings";

/**
 * Change la région des saisons (docs/03 D4). Dans la même zone, enregistre seulement la
 * région. Dans une autre zone, en une seule transaction, recopie les mois de la
 * nouvelle zone dans les articles du catalogue, puis enregistre la région ; comme le
 * changement de langue, cela ne compte pas comme une modification de l'article (date de
 * mise à jour inchangée). Le catalogue, un fichier à part, n'est chargé que dans ce cas,
 * avant la transaction (une transaction IndexedDB ne survit pas à un chargement).
 */
export async function changeRegion(
  database: ShoppingDatabase,
  region: Region,
): Promise<void> {
  const settings = await getSettings(database);
  if (!settings) return;
  if (!changesSeasons(regionOf(settings), region)) {
    await updateSettings(database, { region });
    return;
  }
  const { catalogData } = await import("@/data/catalog");
  await database.transaction(
    "rw",
    [database.articles, database.meta],
    async () => {
      const current = await getSettings(database);
      if (!current) return;
      const changes = seasonChanges(
        await database.articles.toArray(),
        catalogData,
        regionOf(current),
        region,
      );
      await database.articles.bulkUpdate(
        changes.map(({ id, seasonMonths }) => ({
          key: id,
          changes: { seasonMonths },
        })),
      );
      await updateSettings(database, { region });
    },
  );
}
