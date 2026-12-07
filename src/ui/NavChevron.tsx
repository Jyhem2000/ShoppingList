import { ChevronRight } from "lucide-react";

/**
 * Chevron d'une ligne qui mène à un autre écran : violet en clair, gris (couleur du
 * texte voisin) en sombre.
 */
export function NavChevron() {
  return (
    <ChevronRight
      aria-hidden
      className="size-5 shrink-0 text-muted-foreground light:text-primary"
    />
  );
}
