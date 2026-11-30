import type { Language } from "@/domain/language";
import type { Texts } from "./index";

/** Chaque langue forme un fichier à part : seule celle de l'app est chargée. */
const loaders: Record<Language, () => Promise<Texts>> = {
  fr: async () => (await import("./fr")).fr,
  en: async () => (await import("./en")).en,
  es: async () => (await import("./es")).es,
};

let loaded: Texts | undefined;

/** Charge les textes de la langue de l'app, au démarrage (`src/main.tsx`). */
export async function loadTexts(language: Language): Promise<void> {
  loaded = await loaders[language]();
}

/** Les textes chargés par `loadTexts`. */
export function loadedTexts(): Texts {
  if (!loaded) throw new Error("Textes de l'interface pas encore chargés");
  return loaded;
}
