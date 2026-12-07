import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/ui/utils";

/**
 * Chevron d'un groupe repliable : vers le bas déplié, vers la droite replié. Gris
 * (mode courses, aide) ; `className` pour une autre couleur (violet en clair dans la liste).
 */
export function FoldChevron({
  expanded,
  className,
}: {
  expanded: boolean;
  className?: string;
}) {
  return (
    <ChevronDown
      aria-hidden
      className={cn(
        "size-5 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
        className,
        !expanded && "-rotate-90",
      )}
    />
  );
}

/** Contenu d'un groupe repliable : dépliage animé, sauf si le téléphone demande de réduire les animations. */
export function Fold({
  expanded,
  children,
}: {
  expanded: boolean;
  children: ReactNode;
}) {
  return (
    <AnimatePresence initial={false}>
      {expanded && (
        <motion.div
          key="lines"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.2, 0.9, 0.3, 1] }}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
