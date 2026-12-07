import { Check, Footprints } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { ID } from "@/domain/model";
import { texts } from "@/i18n";
import { Button } from "@/ui/button";

const t = texts.shopping;

/**
 * « Changer de rayon », au-dessus de la barre d'ajout. Tant que le rayon en cours est
 * un rayon neuf encore vide (`empty`), le bouton est grisé et dit « Nouveau rayon
 * ouvert » : le changement se voit sans compter sur le son (téléphone en silencieux),
 * et il n'y a rien à ouvrir de plus. Il se réactive dès qu'un article y est rangé.
 * `aisleId` : rayon en cours ; `onNext` : vrai si un nouveau rayon s'est ouvert.
 */
export function NextAisleButton({
  aisleId,
  empty,
  onNext,
}: {
  aisleId: ID | undefined;
  empty: boolean;
  onNext: () => Promise<boolean>;
}) {
  // Rayon quitté au toucher, jusqu'à ce que le nouveau soit affiché : un second
  // toucher entre-temps ouvrirait un rayon de plus.
  const [leaving, setLeaving] = useState<{ from: ID | undefined } | null>(null);
  if (leaving && leaving.from !== aisleId) setLeaving(null);
  // Pas d'entrée animée à l'apparition du bouton, seulement quand son libellé change.
  const [shown, setShown] = useState(empty);
  const [changed, setChanged] = useState(false);
  if (shown !== empty) {
    setShown(empty);
    setChanged(true);
  }

  return (
    <Button
      data-tip="next-aisle"
      size="lg"
      className="mb-2 w-full shadow-md shadow-shadow/40"
      disabled={empty || leaving !== null}
      aria-description={empty ? undefined : t.nextAisleHint}
      onClick={() => {
        setLeaving({ from: aisleId });
        void onNext().then((opensAisle) => {
          if (!opensAisle) setLeaving(null);
        });
      }}
    >
      {/* Le libellé change d'un coup (il dit ce que fait le bouton à cet instant), puis
          entre en glissant ; aucune sortie animée à attendre. */}
      <motion.span
        key={empty ? "opened" : "next"}
        initial={changed ? { opacity: 0, y: 6 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
        className="flex items-center gap-2"
      >
        {empty ? <Check aria-hidden /> : <Footprints aria-hidden />}
        {empty ? t.nextAisleDone : t.nextAisle}
      </motion.span>
    </Button>
  );
}
