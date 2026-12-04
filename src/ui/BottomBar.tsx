import type { ComponentProps } from "react";
import { cn } from "@/ui/utils";

/**
 * Barre posée en bas de l'écran, sous le pouce (barre d'ajout, boutons du bilan) : le
 * contenu glisse dessous en s'effaçant dans le fond de l'app. Le contenu de la barre
 * reçoit les autres attributs (`className`, `data-tip`…). L'écran garde en bas une
 * place vide de sa hauteur, pour que rien ne reste caché dessous.
 */
export function BottomBar({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-bg via-bg/90 to-transparent px-3 pt-6 pb-3">
      <div {...props} className={cn("mx-auto max-w-xl", className)} />
    </div>
  );
}
