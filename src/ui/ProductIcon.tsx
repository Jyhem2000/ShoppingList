import { monogram } from "@/domain/monogram";
import { ICON_VIEWBOX, useIconPack } from "@/icons/pack";
import { palette, paletteColor } from "@/ui/palette";
import { cn } from "@/ui/utils";

/**
 * Dessin du dépôt (src/icons/drawn), préparé au build (`?icon`) : réuni dans le pack
 * par src/icons/packData.ts, ou importé seul par un écran qui n'attend pas le pack.
 */
export function DrawnIcon({
  name,
  body,
  size = 40,
  className,
}: {
  name: string;
  body: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      data-icon={name}
      viewBox={ICON_VIEWBOX}
      style={{ width: size, height: size }}
      className={cn("shrink-0", className)}
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}

/**
 * Icône d'un article, d'une catégorie ou d'un rayon : l'icône du pack
 * si elle existe, sinon le monogramme coloré. Taille en pixels (40 par défaut).
 */
export function ProductIcon({
  icon,
  label,
  color: rawColor,
  size = 40,
  className,
}: {
  icon?: string;
  label: string;
  /** Couleur de la palette, normalisée ici (inconnue → gris). */
  color?: string;
  size?: number;
  className?: string;
}) {
  const color = paletteColor(rawColor);
  const pack = useIconPack();
  const style = { width: size, height: size };

  if (icon && !pack) {
    // Pack en cours de chargement : emplacement réservé, sans saut de mise en page.
    return (
      <span
        aria-hidden
        style={style}
        className={cn("shrink-0 rounded-xl bg-raised", className)}
      />
    );
  }

  const found = icon ? pack?.[icon] : undefined;
  if (icon && found) {
    return (
      <DrawnIcon name={icon} body={found.b} size={size} className={className} />
    );
  }

  return (
    <span
      aria-hidden
      data-monogram
      style={{ ...style, fontSize: size * 0.4 }}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-xl font-extrabold tracking-tight",
        palette[color].soft,
        palette[color].text,
        className,
      )}
    >
      {monogram(label)}
    </span>
  );
}
