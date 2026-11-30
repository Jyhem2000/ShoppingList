import type { Language } from "@/domain/language";
import type { fr } from "./fr";
import { loadedTexts } from "./load";

/** Les textes d'une langue : la forme de `fr`, chaque texte libre. */
type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => Widen<R>
    : T extends readonly (infer U)[]
      ? readonly Widen<U>[]
      : { readonly [K in keyof T]: Widen<T[K]> };
export type Texts = Widen<typeof fr>;

/** Nom de chaque langue, écrit dans cette langue (Réglages → Langue). */
export const languageNames: Record<Language, string> = {
  fr: "Français",
  en: "English",
  es: "Español",
};

/**
 * Tous les textes de l'interface, dans la langue de l'app. Lue au chargement de ce
 * module : `src/main.tsx` charge les textes de la langue (`loadTexts`) avant le reste
 * de l'app.
 */
export const texts: Texts = loadedTexts();
