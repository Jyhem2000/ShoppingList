import { updatePreferences } from "@/app/preferences";

/**
 * L'aide du premier usage, montrée une fois chacune : l'accueil en cartes, la visite
 * de la liste, puis les bulles du mode courses, chacun au moment où il sert.
 */
export type TipId =
  | "welcome"
  | "tour-list"
  | "shopping-place"
  | "shopping-next"
  | "shopping-move"
  | "shopping-stored";

/** Marquer une aide comme vue : elle ne revient plus. */
export function dismissTip(...ids: TipId[]) {
  updatePreferences((p) => ({
    ...p,
    seenTips: [...new Set([...p.seenTips, ...ids])],
  }));
}

/** Aide → « Revoir le tutoriel » : l'accueil, la visite et les bulles reviendront. */
export function resetTips() {
  updatePreferences((p) => ({ ...p, seenTips: [] }));
}
