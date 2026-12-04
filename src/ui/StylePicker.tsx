import { Check } from "lucide-react";
import { texts } from "@/i18n";
import { choosableGroupIcons } from "@/icons/lucide";
import { GroupIcon } from "@/ui/GroupIcon";
import { palette, type PaletteColor, paletteColors } from "@/ui/palette";
import { cn } from "@/ui/utils";
import { FieldLabel } from "@/ui/form";
const t = texts.manage.style;

/**
 * Icône Lucide d'une catégorie, ou icône et couleur d'un rayon : les couleurs de la
 * palette (rayon seulement, `color` et `onColorChange`), puis une grille d'icônes dans
 * la couleur choisie, grises pour une catégorie. L'icône retenue se marque comme la
 * couleur : un fond plein de cette couleur, gris pour une catégorie (pas de bord violet).
 * `iconLabel`, `iconHint` : intitulé et explication de la grille (« Icône des courses »
 * d'une catégorie).
 */
export function StylePicker({
  icon,
  color,
  iconLabel = t.icon,
  iconHint,
  onIconChange,
  onColorChange,
}: {
  icon: string | undefined;
  color?: PaletteColor;
  iconLabel?: string;
  iconHint?: string;
  onIconChange: (icon: string) => void;
  onColorChange?: (color: PaletteColor) => void;
}) {
  const selected = palette[color ?? "gris"].solid;
  const idle = color ? palette[color].text : "text-muted-foreground";
  return (
    <div className="flex flex-col gap-8">
      {color && onColorChange && (
        <div>
          <FieldLabel>{t.color}</FieldLabel>
          <div
            role="radiogroup"
            aria-label={t.color}
            className="flex flex-wrap gap-2"
          >
            {paletteColors.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={c === color}
                aria-label={c}
                onClick={() => {
                  onColorChange(c);
                }}
                className={cn(
                  "flex size-10 items-center justify-center rounded-full transition-transform hover:scale-110 motion-reduce:transition-none",
                  palette[c].solid,
                  c === color &&
                    "ring-2 ring-primary ring-offset-2 ring-offset-surface",
                )}
              >
                {c === color && (
                  <Check className="size-5 text-bg" aria-hidden />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
      <div>
        <FieldLabel>{iconLabel}</FieldLabel>
        {iconHint && (
          <p className="-mt-1 mb-2 text-sm text-muted-foreground">{iconHint}</p>
        )}
        <div
          role="radiogroup"
          aria-label={iconLabel}
          className="grid grid-cols-6 gap-2"
        >
          {choosableGroupIcons.map((name) => (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={name === icon}
              aria-label={name}
              onClick={() => {
                onIconChange(name);
              }}
              className={cn(
                "flex aspect-square items-center justify-center rounded-xl",
                name === icon ? selected : "hover:bg-raised active:bg-raised",
              )}
            >
              <GroupIcon
                name={name}
                className={cn("size-6", name === icon ? "text-bg" : idle)}
                strokeWidth={1.75}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
