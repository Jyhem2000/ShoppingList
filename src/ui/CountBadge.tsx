import type { ComponentProps } from "react";
import { cn } from "@/ui/utils";

/**
 * Nombre ou quantité mis en avant, sur une pastille or pour se détacher du dessin ou du
 * libellé voisin : quantité d'un article du catalogue déjà dans la liste, nombre d'une
 * suggestion (« Faire le tour »), compteur des courses (agrandi par `className`).
 */
export function CountBadge({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      {...props}
      className={cn(
        "min-w-6 rounded-full bg-gold px-2 py-0.5 text-center text-sm font-extrabold text-on-gold tabular-nums",
        className,
      )}
    />
  );
}
