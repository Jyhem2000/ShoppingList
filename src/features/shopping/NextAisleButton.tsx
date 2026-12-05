import { Check, Footprints } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { texts } from "@/i18n";
import { Button } from "@/ui/button";

const t = texts.shopping;
/** Durée de la confirmation « Nouveau rayon ouvert », pendant laquelle le bouton attend. */
const CONFIRM_MS = 1500;

/**
 * « Changer de rayon », au-dessus de la barre d'ajout. Le changement se voit sur le
 * bouton même, sans compter sur le son (téléphone en silencieux) : il dit « Nouveau rayon
 * ouvert » un instant, et un second toucher pendant ce temps ne fait rien (ni pendant
 * l'enregistrement : deux touchers rapides n'ouvrent qu'un rayon).
 * `onNext` : vrai si un nouveau rayon s'est ouvert.
 */
export function NextAisleButton({
  onNext,
}: {
  onNext: () => Promise<boolean>;
}) {
  const [opened, setOpened] = useState(false);
  // Changement en cours d'enregistrement : un toucher de plus l'ouvrirait deux fois.
  const pending = useRef(false);
  // Pas d'entrée animée à l'apparition du bouton, seulement quand son libellé change.
  const [changed, setChanged] = useState(false);
  useEffect(() => {
    if (!opened) return;
    const timer = setTimeout(() => {
      setOpened(false);
    }, CONFIRM_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [opened]);

  return (
    <Button
      data-tip="next-aisle"
      size="lg"
      className="mb-2 w-full shadow-md shadow-shadow/40"
      aria-description={opened ? undefined : t.nextAisleHint}
      onClick={() => {
        if (opened || pending.current) return;
        pending.current = true;
        void onNext()
          .then((opensAisle) => {
            if (!opensAisle) return;
            setOpened(true);
            setChanged(true);
          })
          .finally(() => {
            pending.current = false;
          });
      }}
    >
      {/* Le libellé change d'un coup (il dit ce que fait le bouton à cet instant), puis
          entre en glissant ; aucune sortie animée à attendre. */}
      <motion.span
        key={opened ? "opened" : "next"}
        initial={changed ? { opacity: 0, y: 6 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
        className="flex items-center gap-2"
      >
        {opened ? <Check aria-hidden /> : <Footprints aria-hidden />}
        {opened ? t.nextAisleDone : t.nextAisle}
      </motion.span>
    </Button>
  );
}
