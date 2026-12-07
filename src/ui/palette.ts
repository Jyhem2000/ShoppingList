import { type PaletteColor, paletteColors } from "@/domain/palette";

export { type PaletteColor, paletteColors };

interface PaletteClasses {
  /** Couleur pleine (pastille). */
  solid: string;
  /** Texte de la couleur. */
  text: string;
  /** Fond atténué (~15 %), pour les monogrammes. */
  soft: string;
  /** Bordure de la couleur (station d'un rayon à venir, choix de la couleur). */
  border: string;
}

/**
 * Classes de la palette des rayons (et des monogrammes). Les classes sont écrites
 * en entier pour que Tailwind les génère.
 */
export const palette: Record<PaletteColor, PaletteClasses> = {
  sauge: {
    solid: "bg-sauge",
    text: "text-sauge",
    soft: "bg-sauge/15",
    border: "border-sauge",
  },
  ble: {
    solid: "bg-ble",
    text: "text-ble",
    soft: "bg-ble/15",
    border: "border-ble",
  },
  corail: {
    solid: "bg-corail",
    text: "text-corail",
    soft: "bg-corail/15",
    border: "border-corail",
  },
  canard: {
    solid: "bg-canard",
    text: "text-canard",
    soft: "bg-canard/15",
    border: "border-canard",
  },
  rose: {
    solid: "bg-rose",
    text: "text-rose",
    soft: "bg-rose/15",
    border: "border-rose",
  },
  creme: {
    solid: "bg-creme",
    text: "text-creme",
    soft: "bg-creme/15",
    border: "border-creme",
  },
  ambre: {
    solid: "bg-ambre",
    text: "text-ambre",
    soft: "bg-ambre/15",
    border: "border-ambre",
  },
  terre: {
    solid: "bg-terre",
    text: "text-terre",
    soft: "bg-terre/15",
    border: "border-terre",
  },
  prune: {
    solid: "bg-prune",
    text: "text-prune",
    soft: "bg-prune/15",
    border: "border-prune",
  },
  ciel: {
    solid: "bg-ciel",
    text: "text-ciel",
    soft: "bg-ciel/15",
    border: "border-ciel",
  },
  glacier: {
    solid: "bg-glacier",
    text: "text-glacier",
    soft: "bg-glacier/15",
    border: "border-glacier",
  },
  lilas: {
    solid: "bg-lilas",
    text: "text-lilas",
    soft: "bg-lilas/15",
    border: "border-lilas",
  },
  ardoise: {
    solid: "bg-ardoise",
    text: "text-ardoise",
    soft: "bg-ardoise/15",
    border: "border-ardoise",
  },
  gris: {
    solid: "bg-gris",
    text: "text-gris",
    soft: "bg-gris/15",
    border: "border-gris",
  },
};

/** Couleur de la palette d'un rayon (valeur inconnue → gris). */
export function paletteColor(color: string | undefined): PaletteColor {
  return paletteColors.find((c) => c === color) ?? "gris";
}
