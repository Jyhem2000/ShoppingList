/**
 * Noms des couleurs de la palette des rayons, dans l'ordre où un rayon neuf les
 * reçoit. « gris » est la couleur d'un rayon neuf et de « À placer ».
 */
export const paletteColors = [
  "sauge",
  "ble",
  "corail",
  "canard",
  "rose",
  "creme",
  "ambre",
  "terre",
  "prune",
  "ciel",
  "glacier",
  "lilas",
  "ardoise",
  "gris",
] as const;

export type PaletteColor = (typeof paletteColors)[number];
