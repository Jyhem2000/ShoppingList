import { CountBadge } from "@/ui/CountBadge";
import { ProductIcon } from "@/ui/ProductIcon";
import { SeasonBadge } from "@/ui/SeasonBadge";
import { useLongPress } from "@/ui/useLongPress";

/**
 * Carte du catalogue : grande icône, libellé sur 2 lignes au plus,
 * quantité sur une pastille en haut à droite si l'article est déjà dans la liste, feuille verte en haut à
 * gauche s'il est de saison. Sans bordure ni fond,
 * dans les deux thèmes.
 */
export function CatalogCard({
  label,
  icon,
  quantity,
  inSeason = false,
  onClick,
  onLongPress,
}: {
  label: string;
  icon?: string;
  quantity?: string;
  inSeason?: boolean;
  onClick?: () => void;
  /** Appui long : la fiche de l'article. */
  onLongPress?: () => void;
}) {
  const { handlers, wrapClick } = useLongPress(onLongPress);
  return (
    <button
      type="button"
      onClick={wrapClick(onClick)}
      {...handlers}
      className="relative flex min-h-32 flex-col items-center gap-2 rounded-2xl px-2 pt-4 pb-3 text-center transition-colors select-none [--row-bg:var(--bg)] [-webkit-touch-callout:none] hover:bg-surface hover:[--row-bg:var(--surface)] active:bg-surface active:[--row-bg:var(--surface)]"
    >
      {quantity && (
        <CountBadge className="absolute top-2 right-2.5 z-10">
          {quantity}
        </CountBadge>
      )}
      {inSeason && (
        <SeasonBadge onAppBackground className="absolute top-2.5 left-2.5" />
      )}
      <ProductIcon icon={icon} label={label} size={56} />
      <span className="line-clamp-2 text-sm leading-tight font-semibold">
        {label}
      </span>
    </button>
  );
}
