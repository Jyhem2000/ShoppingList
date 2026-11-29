/**
 * Langue de l'app (docs/03 I3) : celle de l'interface, des dates, des nombres et du
 * tri alphabétique. Enregistrée dans les réglages (`Settings.language`).
 */
export const languages = ["fr", "en", "es"] as const;
export type Language = (typeof languages)[number];

/** Un texte (ou une donnée) dans chaque langue. */
export type ByLanguage<T> = Record<Language, T>;

/** Langue des installations d'avant le choix de la langue : elles restent en français. */
export const DEFAULT_LANGUAGE: Language = "fr";

/** Pour `Intl` : français de France, anglais britannique, espagnol d'Espagne. */
const locales: Record<Language, string> = {
  fr: "fr-FR",
  en: "en-GB",
  es: "es-ES",
};

export function isLanguage(value: unknown): value is Language {
  return languages.includes(value as Language);
}

/**
 * Langue du premier lancement : celle de la première langue du téléphone si l'app la
 * parle (`en-US` → anglais, `es-MX` → espagnol), sinon le français.
 */
export function languageOfPhone(tags: readonly string[]): Language {
  const tag = tags[0]?.toLowerCase() ?? "";
  return languages.find((language) => tag.startsWith(language)) ?? "fr";
}

/**
 * Langue enregistrée dans les réglages ; absente (installation d'avant le choix de la
 * langue) ou inconnue : le français.
 */
export function languageOf(settings: { language?: unknown }): Language {
  return isLanguage(settings.language) ? settings.language : DEFAULT_LANGUAGE;
}

let current: Language = DEFAULT_LANGUAGE;

/**
 * Pose la langue de l'app, une seule fois, au démarrage (`src/main.tsx`), avant de
 * charger le reste : les textes se lisent au chargement des modules. Changer de
 * langue recharge donc l'app.
 */
export function setAppLanguage(language: Language): void {
  current = language;
}

export function appLanguage(): Language {
  return current;
}

/** Étiquette `Intl` de la langue de l'app (`fr-FR`, `en-GB`, `es-ES`). */
export function appLocale(): string {
  return locales[current];
}

/**
 * Un nombre demande-t-il le pluriel ? À partir de 2 en français (« 1,5 kilo »), tout
 * sauf 1 en anglais et en espagnol (« 1.5 kilos », « 0 items », « 1,5 kilos »).
 */
const PLURAL: ByLanguage<(quantity: number) => boolean> = {
  fr: (quantity) => quantity >= 2,
  en: (quantity) => quantity !== 1,
  es: (quantity) => quantity !== 1,
};

export function isPlural(quantity: number): boolean {
  return PLURAL[current](quantity);
}
