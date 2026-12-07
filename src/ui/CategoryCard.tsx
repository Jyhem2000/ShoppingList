import { GroupIcon } from "@/ui/GroupIcon";
import { ProductIcon } from "@/ui/ProductIcon";

/**
 * Tuile d'une catégorie dans le catalogue : un bloc du fond 2, le dessin qui l'illustre
 * (`cover`) posé nu, sinon son icône Lucide en gris, et son nom.
 */
export function CategoryCard({
  label,
  icon,
  cover,
  onClick,
}: {
  label: string;
  icon?: string;
  /** Dessin du pack qui illustre la catégorie. */
  cover?: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-28 flex-col items-center gap-2 rounded-lg bg-surface px-2 pt-4 pb-3 text-center transition-colors [--row-bg:var(--surface)] hover:bg-raised hover:[--row-bg:var(--raised)] active:bg-raised active:[--row-bg:var(--raised)]"
    >
      {cover ? (
        <ProductIcon icon={cover} label={label} size={48} />
      ) : (
        <GroupIcon
          name={icon}
          className="size-10 text-muted-foreground"
          strokeWidth={1.75}
        />
      )}
      <span className="line-clamp-2 text-sm leading-tight font-semibold">
        {label}
      </span>
    </button>
  );
}
