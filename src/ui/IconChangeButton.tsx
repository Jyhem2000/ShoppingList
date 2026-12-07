import type { ReactNode } from "react";
import { texts } from "@/i18n";
import type { PaletteColor } from "@/ui/palette";
import { ProductIcon } from "@/ui/ProductIcon";

/**
 * Grande icône en tête d'une fiche (article, recette, catégorie), le dessin posé nu,
 * touchable pour la changer, avec « Changer l'icône » dessous. `preview` : ce qui
 * s'affiche à la place du dessin (catégorie sans icône du catalogue : son icône des
 * courses).
 */
export function IconChangeButton({
  icon,
  label,
  color,
  preview,
  actionLabel = texts.manage.icon.change,
  onClick,
}: {
  icon: string | undefined;
  label: string;
  /** Couleur du monogramme ; absente : gris. */
  color?: PaletteColor;
  preview?: ReactNode;
  /** Le lien sous l'icône (« Changer l'icône catalogue » d'une catégorie). */
  actionLabel?: string;
  onClick: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={onClick}
        aria-label={actionLabel}
        className="rounded-2xl p-1 transition-transform [--row-bg:var(--bg)] hover:scale-105 active:scale-95 motion-reduce:transition-none"
      >
        {preview ?? (
          <ProductIcon icon={icon} label={label} color={color} size={72} />
        )}
      </button>
      <span className="text-sm font-semibold text-primary">{actionLabel}</span>
    </div>
  );
}
