import { useState } from "react";
import { texts } from "@/i18n";
import { Tip } from "@/ui/Tip";

export interface TourStep {
  title: string;
  text: string;
  /** Élément à éclairer (sélecteur CSS) ; sans lui, la bulle est au centre. */
  target?: string;
}

const t = texts.guide;

/**
 * Visite guidée : une bulle par étape, « Suivant » jusqu'à la dernière, « Passer »
 * à tout moment. `onDone` est appelé à la fin comme si l'on passe. La même bulle sert
 * à toutes les étapes : le voile reste, la découpe glisse d'un élément à l'autre.
 */
export function Tour({
  steps,
  onDone,
}: {
  steps: readonly TourStep[];
  onDone: () => void;
}) {
  const [index, setIndex] = useState(0);
  const step = steps[index];
  if (!step) return null;
  const last = index === steps.length - 1;
  return (
    <Tip
      title={step.title}
      text={step.text}
      target={step.target}
      step={t.progress(index + 1, steps.length)}
      action={last ? t.finish : t.next}
      onAction={() => {
        if (last) onDone();
        else setIndex(index + 1);
      }}
      skip={last ? undefined : t.skip}
      onSkip={onDone}
    />
  );
}
