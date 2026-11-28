/**
 * Réglages du téléphone lus au premier lancement (docs/03 I3, D4) : ses langues, de la
 * préférée à la dernière, et son fuseau horaire.
 */
export function phoneLanguages(): readonly string[] {
  return navigator.languages.length > 0
    ? navigator.languages
    : [navigator.language];
}

export function phoneTimeZone(): string | undefined {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
