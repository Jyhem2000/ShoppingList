import { type ComponentProps, use } from "react";
import { createPortal } from "react-dom";
import { BottomBarSlot } from "@/ui/bottomBarSlot";
import { cn } from "@/ui/utils";

/**
 * Barre posée en bas de l'écran, sous le pouce (barre d'ajout, boutons du bilan) : le
 * contenu glisse dessous en s'effaçant dans le fond de l'app. Le contenu de la barre
 * reçoit les autres attributs (`className`, `data-tip`…). L'écran garde en bas une
 * place vide de sa hauteur, pour que rien ne reste caché dessous.
 *
 * La barre est rendue hors de la zone qui défile (`BottomBarSlot`) : dans un élément
 * qui défile, iOS se trompe sur une barre posée par-dessus quand le clavier est ouvert
 * (un toucher sur une suggestion atteint la ligne dessous, le curseur s'affiche décalé
 * dans le champ).
 */
export function BottomBar({ className, ...props }: ComponentProps<"div">) {
  const slot = use(BottomBarSlot);
  const bar = (
    <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-bg via-bg/90 to-transparent px-3 pt-6 pb-3">
      <div {...props} className={cn("mx-auto max-w-xl", className)} />
    </div>
  );
  return slot ? createPortal(bar, slot) : bar;
}
