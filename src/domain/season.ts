import type { Article } from "./model";

/**
 * Saisonnalité (docs/03 D3). Un article est « de saison » un mois donné s'il a des mois
 * de saison, pas tous les douze, et que ce mois en fait partie : un article de saison
 * toute l'année (carottes, thym) n'a pas de pastille, elle ne lui apprendrait rien.
 */
export type Seasonal = Pick<Article, "seasonMonths">;

export const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

/** Catégories du catalogue dont les articles ont une saison (calendrier de la fiche). */
export const SEASON_CATEGORIES: readonly string[] = [
  "fruits",
  "legumes",
  "herbes-aromatiques",
];

/**
 * Calendrier proposé dans la fiche : article d'une catégorie de saison, ou qui a déjà
 * des mois (saisis à la main dans une autre catégorie).
 */
export function showsSeason(
  article: Seasonal,
  categoryKey: string | undefined,
): boolean {
  return (
    (categoryKey !== undefined && SEASON_CATEGORIES.includes(categoryKey)) ||
    (article.seasonMonths?.length ?? 0) > 0
  );
}

/** Mois (1 à 12) d'une date, à l'heure du téléphone. */
export function monthOf(time: number): number {
  return new Date(time).getMonth() + 1;
}

/** A une saison : des mois, mais pas toute l'année. */
export function hasSeason(article: Seasonal): boolean {
  // Mois sans doublon (catalogue, `toggleMonth`).
  const count = article.seasonMonths?.length ?? 0;
  return count > 0 && count < MONTHS.length;
}

/** De saison ce mois-ci (pastille, filtre « De saison »). */
export function inSeason(article: Seasonal, month: number): boolean {
  return hasSeason(article) && (article.seasonMonths ?? []).includes(month);
}

/** Ajoute ou retire un mois (calendrier de la fiche article) : mois triés, sans doublon. */
export function toggleMonth(
  months: readonly number[] | undefined,
  month: number,
): number[] {
  const set = new Set(months);
  if (set.has(month)) set.delete(month);
  else set.add(month);
  return MONTHS.filter((m) => set.has(m));
}

/**
 * Région des saisons (docs/03 D4) : l'endroit où l'on fait ses courses, indépendant de
 * la langue. Enregistrée dans les réglages (`Settings.region`).
 */
export const regions = [
  "fr",
  "fr-se",
  "be",
  "lu",
  "ch",
  "gb",
  "ie",
  "es",
  "pt",
  "it",
  "south",
] as const;
export type Region = (typeof regions)[number];

/** Région des installations d'avant le choix de la région : la France métropolitaine. */
export const DEFAULT_REGION: Region = "fr";

/** Zones dont les mois sont écrits dans le catalogue (`season`, 06 § 4). */
export type WrittenZone = "temperate" | "mediterranean";
/** Mois de saison d'un article du catalogue, par zone écrite. */
export type CatalogSeason = Partial<Record<WrittenZone, number[]>>;

/**
 * Zone climatique : les saisons dépendent du climat, pas des frontières. Chacune lit
 * les mois d'une zone écrite, décalés ou non : l'hémisphère sud, ceux de la zone
 * tempérée décalés de six mois.
 */
const ZONE_MONTHS = {
  temperate: { from: "temperate", shift: 0 },
  mediterranean: { from: "mediterranean", shift: 0 },
  southern: { from: "temperate", shift: 6 },
} as const satisfies Record<string, { from: WrittenZone; shift: number }>;
export type SeasonZone = keyof typeof ZONE_MONTHS;

const ZONES: Record<Region, SeasonZone> = {
  fr: "temperate",
  "fr-se": "mediterranean",
  be: "temperate",
  lu: "temperate",
  ch: "temperate",
  gb: "temperate",
  ie: "temperate",
  es: "mediterranean",
  pt: "mediterranean",
  it: "mediterranean",
  south: "southern",
};

export function isRegion(value: unknown): value is Region {
  return regions.includes(value as Region);
}

/** Région enregistrée dans les réglages ; absente ou inconnue : la France métropolitaine. */
export function regionOf(settings: { region?: unknown }): Region {
  return isRegion(settings.region) ? settings.region : DEFAULT_REGION;
}

export function zoneOf(region: Region): SeasonZone {
  return ZONES[region];
}

/**
 * Passer d'une région à l'autre change-t-il les mois de saison ? Seulement en changeant
 * de zone (France → Belgique : non).
 */
export function changesSeasons(from: Region, to: Region): boolean {
  return zoneOf(from) !== zoneOf(to);
}

/** Mois décalés de `by` mois, dans le même ordre. */
export function shiftMonths(months: readonly number[], by: number): number[] {
  return months.map((month) => ((month - 1 + by) % 12) + 1);
}

/** Mois de saison d'un article du catalogue dans une zone ; absents : pas de saison connue. */
export function seasonMonthsIn(
  season: CatalogSeason | undefined,
  zone: SeasonZone,
): number[] | undefined {
  const { from, shift } = ZONE_MONTHS[zone];
  const months = season?.[from];
  return months && shift ? shiftMonths(months, shift) : months;
}

/** Fuseaux horaires dont le pays a sa région (une capitale par pays, et ses alias). */
const TIME_ZONES: Record<string, Region> = {
  "Europe/Paris": "fr",
  "Europe/Brussels": "be",
  "Europe/Luxembourg": "lu",
  "Europe/Zurich": "ch",
  "Europe/Busingen": "ch",
  "Europe/London": "gb",
  "Europe/Belfast": "gb",
  "Europe/Guernsey": "gb",
  "Europe/Jersey": "gb",
  "Europe/Isle_of_Man": "gb",
  "Europe/Dublin": "ie",
  "Europe/Madrid": "es",
  "Atlantic/Canary": "es",
  "Africa/Ceuta": "es",
  "Europe/Lisbon": "pt",
  "Atlantic/Madeira": "pt",
  "Atlantic/Azores": "pt",
  "Europe/Rome": "it",
  "Europe/Vatican": "it",
  "Europe/San_Marino": "it",
};

/** Fuseaux de l'hémisphère sud (préfixes de continent, puis fuseaux un à un). */
const SOUTHERN_PREFIXES = ["Australia/", "Antarctica/", "America/Argentina/"];
const SOUTHERN_TIME_ZONES = new Set([
  "Pacific/Auckland",
  "Pacific/Chatham",
  "Pacific/Noumea",
  "Pacific/Tahiti",
  "Pacific/Fiji",
  "America/Santiago",
  "America/Punta_Arenas",
  "America/Montevideo",
  "America/Asuncion",
  "America/Sao_Paulo",
  "America/Bahia",
  "America/Recife",
  "America/Fortaleza",
  "America/Maceio",
  "America/Belem",
  "America/Araguaina",
  "America/Campo_Grande",
  "America/Cuiaba",
  "America/Porto_Velho",
  "America/Rio_Branco",
  "America/Lima",
  "America/La_Paz",
  "America/Buenos_Aires",
  "Africa/Johannesburg",
  "Africa/Maseru",
  "Africa/Mbabane",
  "Africa/Windhoek",
  "Africa/Gaborone",
  "Africa/Maputo",
  "Africa/Harare",
  "Indian/Reunion",
  "Indian/Mauritius",
  "Indian/Mayotte",
  "Indian/Antananarivo",
]);

/** Pays d'une étiquette de langue (`fr-CH`, `en-IE`) qui ont leur région. */
const COUNTRIES: Record<string, Region> = {
  FR: "fr",
  BE: "be",
  LU: "lu",
  CH: "ch",
  GB: "gb",
  UK: "gb",
  IE: "ie",
  ES: "es",
  PT: "pt",
  IT: "it",
  AU: "south",
  NZ: "south",
  ZA: "south",
  AR: "south",
  CL: "south",
  UY: "south",
  PY: "south",
  BR: "south",
  PE: "south",
  BO: "south",
  RE: "south",
  NC: "south",
};

/**
 * Région du premier lancement : d'après le fuseau horaire du téléphone, plus fiable que
 * la langue (sa région suit souvent la langue choisie plutôt que le pays) ; à défaut, le
 * pays d'une de ses langues (`fr-CH`) ; sinon l'Espagne pour un téléphone en espagnol
 * (Mexique, Colombie…), la France métropolitaine pour les autres. Le Sud-Est de la
 * France ne se devine pas (même fuseau) : il se choisit.
 */
export function regionOfPhone(
  timeZone: string | undefined,
  tags: readonly string[],
): Region {
  if (timeZone) {
    const known = TIME_ZONES[timeZone];
    if (known) return known;
    if (
      SOUTHERN_TIME_ZONES.has(timeZone) ||
      SOUTHERN_PREFIXES.some((prefix) => timeZone.startsWith(prefix))
    )
      return "south";
  }
  for (const tag of tags) {
    const country = /-([a-z]{2})(?:-|$)/i.exec(tag)?.[1]?.toUpperCase();
    const region = country && COUNTRIES[country];
    if (region) return region;
  }
  if (tags[0]?.toLowerCase().startsWith("es")) return "es";
  return DEFAULT_REGION;
}

/** Ce qu'un changement de région écrit dans un article : ses nouveaux mois. */
export interface SeasonChange {
  id: string;
  seasonMonths: number[] | undefined;
}

/**
 * Changer de région (docs/03 D4) : dans une autre zone, les mois de la nouvelle zone
 * remplacent ceux des articles du catalogue qui ont une saison connue, même changés à
 * la main dans la fiche ; un article sans mois dans la nouvelle zone n'en a plus. Les
 * articles créés à la main et ceux du catalogue sans saison (bananes) gardent les leurs.
 * Dans la même zone, rien ne change.
 */
export function seasonChanges(
  articles: readonly (Seasonal & { id: string; catalogKey?: string })[],
  catalog: readonly { key: string; season?: CatalogSeason }[],
  from: Region,
  to: Region,
): SeasonChange[] {
  if (!changesSeasons(from, to)) return [];
  const zone = zoneOf(to);
  const seasons = new Map(
    catalog.flatMap((data) => (data.season ? [[data.key, data.season]] : [])),
  );
  return articles.flatMap((article) => {
    const season =
      article.catalogKey === undefined
        ? undefined
        : seasons.get(article.catalogKey);
    return season
      ? [{ id: article.id, seasonMonths: seasonMonthsIn(season, zone) }]
      : [];
  });
}
