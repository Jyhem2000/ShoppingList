import { ProductIcon } from "@/ui/ProductIcon";
import { SeasonLabel } from "@/ui/SeasonBadge";
import { useLongPress } from "@/ui/useLongPress";
import { cn } from "@/ui/utils";

/**
 * Ligne d'article, dans la carte de son rayon : icône ·
 * libellé · détails (une ligne par élément : types acceptés, notes) · quantité en gras à droite. Toute la ligne
 * est cliquable. Texte en 16 px, plus petit que l'en-tête du rayon (18 px).
 * `checked` : dans le caddie (icône grisée, libellé barré ; pas de coche, l'état est dit
 * par `aria-pressed` en mode courses). `shopping` : mode courses (cible de 48 px, texte
 * de 18 px).
 * `unavailable` : pas pris (grisée). `onLongPress` : appui long (changer de rayon).
 * `onQuantityClick` : la quantité devient un bouton à part (la changer en magasin).
 * `inSeason` : pastille « de saison » après le libellé. `--row-indent` : retrait à gauche
 * (articles d'une catégorie de la liste).
 */
export function ItemRow({
  label,
  icon,
  details,
  quantity,
  checked = false,
  unavailable = false,
  shopping = false,
  onClick,
  onLongPress,
  onQuantityClick,
  quantityLabel,
  inSeason = false,
}: {
  label: string;
  icon?: string;
  details?: string | string[];
  quantity?: string;
  checked?: boolean;
  unavailable?: boolean;
  shopping?: boolean;
  onClick?: () => void;
  onLongPress?: () => void;
  onQuantityClick?: () => void;
  /**
   * Nom accessible du bouton de quantité : commence par la quantité affichée
   * (« 2 L, changer la quantité de Lait »).
   */
  quantityLabel?: string;
  inSeason?: boolean;
}) {
  const { handlers, wrapClick } = useLongPress(onLongPress);
  const muted = checked || unavailable;
  const detailLines = typeof details === "string" ? [details] : (details ?? []);

  // Un cran sous le nom de l'article, en poids moyen : elle se lit sans crier.
  const quantityClass = cn(
    "shrink-0 font-medium tabular-nums",
    shopping ? "text-base" : "text-sm",
    muted && "text-muted-foreground",
  );
  const separate = quantity !== undefined && onQuantityClick !== undefined;

  const row = (
    <button
      type="button"
      onClick={wrapClick(onClick)}
      {...handlers}
      aria-pressed={shopping ? checked : undefined}
      className={cn(
        "flex w-full min-w-0 items-center gap-3 py-2 pl-[var(--row-indent,0.75rem)] text-left transition-colors select-none [-webkit-touch-callout:none] hover:bg-raised active:bg-raised",
        separate ? "pr-1" : "pr-3",
        shopping ? "min-h-12" : "min-h-11",
      )}
    >
      <ProductIcon
        icon={icon}
        label={label}
        size={shopping ? 32 : 28}
        className={cn(muted && "opacity-40 grayscale")}
      />
      <span className="min-w-0 flex-1">
        <SeasonLabel
          inSeason={inSeason && !muted}
          className={cn(
            // Sur fond sombre, un texte clair paraît plus gras : poids moyen.
            "font-medium light:font-semibold",
            shopping && "text-lg",
            muted && "text-muted-foreground",
          )}
        >
          {/* Trait barré qui se trace de gauche à droite en cochant. */}
          <span
            className={cn(
              "truncate bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-[position:0_55%] bg-no-repeat transition-[background-size] duration-300 ease-out motion-reduce:transition-none",
              checked && "bg-[length:100%_2px]",
            )}
          >
            {label}
          </span>
        </SeasonLabel>
        {detailLines.map((line, index) => (
          // En mode courses, une note peut tenir sur deux lignes : elle sert en magasin.
          <span
            key={index}
            className={cn(
              "block text-sm text-muted-foreground",
              shopping ? "line-clamp-2 break-words" : "truncate",
            )}
          >
            {line}
          </span>
        ))}
      </span>
      {quantity && !separate && (
        <span className={quantityClass}>{quantity}</span>
      )}
    </button>
  );
  if (!separate) return row;
  return (
    <div className="flex items-stretch">
      {row}
      <button
        type="button"
        aria-label={quantityLabel}
        onClick={onQuantityClick}
        className={cn(
          "flex min-w-14 shrink-0 items-center justify-end pr-3 pl-2 hover:bg-raised active:bg-raised",
          quantityClass,
        )}
      >
        {quantity}
      </button>
    </div>
  );
}
