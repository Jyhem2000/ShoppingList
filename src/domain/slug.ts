/**
 * Slug et clé de recherche (docs/02 § 1, docs/07 § 7.1).
 *
 * Le slug sert à l'unicité et à reconnaître un objet ; il ne traduit rien. La clé
 * de recherche, plus tolérante (singulier approximatif), ne sert qu'à la recherche.
 */
import { appLanguage, appLocale, type ByLanguage } from "./language";

/** Le même dans toutes les langues : minuscules sans règle de langue, accents retirés. */
export function slugify(label: string): string {
  return label
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

const LATIN_WORD = /^[a-z0-9]+$/;

/** Mots de liaison espagnols, des types comme des monogrammes. */
export const SPANISH_LINK_WORDS = [
  "de",
  "del",
  "el",
  "la",
  "los",
  "las",
  "y",
  "e",
  "o",
  "u",
  "con",
  "en",
  "a",
  "al",
  "para",
] as const;

/**
 * Mots de liaison de la langue de l'app (slugs), ignorés quand on compare des types
 * (« jus d'orange » → type « orange », « champignons de Paris » → type « de Paris »,
 * « gala ou golden », « gala or golden »).
 */
const LINK_WORDS: ByLanguage<ReadonlySet<string>> = {
  fr: new Set([
    "a",
    "au",
    "aux",
    "d",
    "de",
    "des",
    "du",
    "en",
    "l",
    "la",
    "le",
    "ou",
  ]),
  en: new Set(["a", "an", "of", "or", "the"]),
  es: new Set(SPANISH_LINK_WORDS),
};

/** Mots d'une clé de recherche, sans les mots de liaison. */
export function coreWords(key: string): string[] {
  const links = LINK_WORDS[appLanguage()];
  return key.split("-").filter((word) => word && !links.has(word));
}

/**
 * Racine anglaise d'un mot : sans `s` final (sauf `ss`), sans `e` final, `y` final
 * après une consonne → `i`. Le singulier et le pluriel tombent sur la même :
 * `cherries`, `cherry` → `cherri` ; `glasses`, `glass` → `glass` ;
 * `tomatoes`, `tomato` → `tomato`.
 */
function englishStem(word: string): string {
  let stem = word.endsWith("ss") ? word : word.replace(/s$/, "");
  if (stem.length > 3) stem = stem.replace(/e$/, "");
  if (stem.length > 3) stem = stem.replace(/([^aeiou])y$/, "$1i");
  return stem;
}

/**
 * Racine espagnole d'un mot : sans `s` final, puis sans `e` final, `z` final → `c`.
 * Le singulier et le pluriel tombent sur la même : `tomates`, `tomate` → `tomat` ;
 * `limones`, `limon` → `limon` ; `nueces`, `nuez` → `nuec`.
 */
function spanishStem(word: string): string {
  let stem = word.replace(/s$/, "");
  if (stem.length > 3) stem = stem.replace(/e$/, "");
  return stem.replace(/z$/, "c");
}

/** Singulier approximatif d'un mot de plus de 3 lettres, selon la langue. */
const SINGULAR: ByLanguage<(word: string) => string> = {
  fr: (word) => word.replace(/[sx]$/, ""),
  en: englishStem,
  es: spanishStem,
};

/**
 * Singulier d'un mot de 3 lettres : seulement en espagnol, où le pluriel d'un mot très
 * court compte plus de lettres (`pez` ↔ `peces` → `pec`, `té` ↔ `tés` → `te`).
 */
const SHORT_SINGULAR: ByLanguage<(word: string) => string> = {
  fr: (word) => word,
  en: (word) => word,
  es: (word) => word.replace(/z$/, "c").replace(/^([^aeiouáéíóú][eé])s$/, "$1"),
};

/** Singulier approximatif d'un mot selon sa longueur et la langue de l'app. */
function singularOf(word: string): string {
  const language = appLanguage();
  if (word.length > 3) return SINGULAR[language](word);
  return word.length === 3 ? SHORT_SINGULAR[language](word) : word;
}

/**
 * Slug puis singulier approximatif de chaque mot de plus de 3 lettres (de 3 lettres en
 * espagnol), mots en alphabet latin seulement, selon la langue de l'app : en français,
 * retrait d'un `s` ou `x` final (`oeufs` → `oeuf`) ; en anglais et en espagnol,
 * la racine de `englishStem` ou de `spanishStem`.
 */
export function searchKey(label: string): string {
  return slugify(label)
    .split("-")
    .map((word) => (LATIN_WORD.test(word) ? singularOf(word) : word))
    .join("-");
}

/**
 * Clé de recherche qui garde les accents (`Pâté` → `pâté`, `Pâtes` → `pâte`) :
 * départage deux libellés qui ne diffèrent que par leurs accents, quand on les tape.
 */
export function accentKey(label: string): string {
  return label
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .split("-")
    .map(singularOf)
    .join("-");
}

/** « pommes » → « Pommes » : première lettre en majuscule, espaces autour retirés. */
export function capitalize(text: string): string {
  const clean = text.trim();
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

/** Clé d'un type : son slug, ou son texte s'il n'en a pas (« 🌶️ »). */
function typeKey(type: string): string {
  return slugify(type) || type.trim();
}

/**
 * Types réunis sans doublon (même slug) : ceux de `added` qui manquent à `types`,
 * dans l'ordre, après eux (docs/02 § 6). Un type vide est ignoré.
 */
export function mergeTypes(
  types: readonly string[],
  added: readonly string[],
): string[] {
  const keys = new Set(types.map(typeKey));
  const result = [...types];
  for (const type of added) {
    const key = typeKey(type);
    if (!key || keys.has(key)) continue;
    keys.add(key);
    result.push(type.trim());
  }
  return result;
}

/**
 * Alias d'un article après l'ajout de `text` (son slug) : inchangés s'il est vide,
 * égal au slug de l'article ou déjà connu.
 */
export function addAlias(
  article: { slug: string; aliases: readonly string[] },
  text: string,
): string[] {
  const alias = slugify(text);
  return alias && alias !== article.slug && !article.aliases.includes(alias)
    ? [...article.aliases, alias]
    : [...article.aliases];
}

const collators = new Map<string, Intl.Collator>();

/**
 * Un seul `Intl.Collator` par langue pour toute l'app : `localeCompare(…, langue)` en
 * recrée un à chaque appel, lent sous WebKit.
 */
function collator(): Intl.Collator {
  const locale = appLocale();
  let found = collators.get(locale);
  if (!found) {
    found = new Intl.Collator(locale);
    collators.set(locale, found);
  }
  return found;
}

/** Comparaison de deux textes dans l'ordre alphabétique de la langue de l'app. */
export function compareText(a: string, b: string): number {
  return collator().compare(a, b);
}

/** Tri par nom, dans l'ordre alphabétique de la langue de l'app. */
export function byName(a: { name: string }, b: { name: string }): number {
  return collator().compare(a.name, b.name);
}

/** La saisie contient-elle des accents ? (sinon, on ne départage pas par eux) */
export function hasAccents(text: string): boolean {
  return /[̀-ͯ]/.test(text.normalize("NFD"));
}
