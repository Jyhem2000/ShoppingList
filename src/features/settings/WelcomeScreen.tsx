import { ListChecks, ShieldCheck, Store } from "lucide-react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  type Transition,
} from "motion/react";
import { useState } from "react";
import { texts } from "@/i18n";
import { Button } from "@/ui/button";
import { PageTitle } from "@/ui/Page";
import { cn } from "@/ui/utils";

const t = texts.welcome;
const icons = [ListChecks, Store, ShieldCheck];

/** Un ressort doux, sans rebond : cartes et points glissent ensemble. */
const spring: Transition = { type: "spring", stiffness: 260, damping: 32 };

/**
 * Une carte arrive du côté où l'on va et part de l'autre ; son icône, son titre et
 * son texte la suivent l'un après l'autre.
 */
const slide = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 140 }),
  center: {
    opacity: 1,
    x: 0,
    transition: {
      x: spring,
      opacity: { duration: 0.3 },
      delayChildren: 0.05,
      staggerChildren: 0.06,
    },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction * -140,
    transition: { x: spring, opacity: { duration: 0.2 } },
  }),
};
const rise = {
  enter: { opacity: 0, y: 12 },
  center: { opacity: 1, y: 0, transition: spring },
  exit: { opacity: 0 },
};

/** Au-delà de ce glissement (px), la carte change. */
const SWIPE = 60;

/**
 * Accueil du premier lancement : quelques cartes à faire glisser (ou « Suivant »)
 * qui disent l'essentiel, puis la visite de la liste. « Passer » saute aussi la visite.
 */
export function WelcomeScreen({
  onStart,
  onSkip,
}: {
  onStart: () => void;
  onSkip: () => void;
}) {
  const [[index, direction], setPage] = useState([0, 0]);
  const cards = t.cards;
  const card = cards[index];
  const last = index === cards.length - 1;
  const go = (next: number) => {
    if (next < 0 || next >= cards.length) return;
    setPage([next, next > index ? 1 : -1]);
  };
  const Icon = icons[index] ?? ListChecks;
  const reduce = useReducedMotion() ?? false;

  return (
    // Avant la coquille de l'app : ses animations suivent aussi le réglage du téléphone.
    <MotionConfig reducedMotion="user">
      <main
        aria-label={t.label}
        className="flex h-full flex-col overflow-hidden"
      >
        <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-6 pt-4 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
          {/* « Passer » s'efface sur la dernière carte, sans décaler la page. */}
          <motion.div
            className="flex h-11 justify-end"
            animate={{ opacity: last ? 0 : 1 }}
            transition={{ duration: 0.2 }}
            inert={last}
          >
            <Button variant="link" onClick={onSkip}>
              {t.skip}
            </Button>
          </motion.div>

          <div className="relative flex flex-1 items-center">
            <AnimatePresence
              initial={false}
              mode="popLayout"
              custom={direction}
            >
              <motion.section
                key={index}
                custom={direction}
                aria-live="polite"
                aria-label={card?.title}
                variants={slide}
                initial="enter"
                animate="center"
                exit="exit"
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.4}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -SWIPE) go(index + 1);
                  else if (info.offset.x > SWIPE) go(index - 1);
                }}
                className="w-full touch-pan-y text-center"
              >
                <motion.div
                  variants={rise}
                  className="mx-auto mb-8 flex size-24 items-center justify-center rounded-3xl bg-primary/15 text-primary"
                >
                  <Icon className="size-12" aria-hidden />
                </motion.div>
                <motion.div variants={rise}>
                  <PageTitle className="mb-3 text-3xl">{card?.title}</PageTitle>
                </motion.div>
                <motion.p
                  variants={rise}
                  className="text-lg text-muted-foreground"
                >
                  {card?.text}
                </motion.p>
              </motion.section>
            </AnimatePresence>
          </div>

          <div className="mb-6 flex justify-center gap-2" aria-hidden>
            {cards.map((item, dot) => (
              // Le point de la carte affichée s'allonge pendant que l'ancien rétrécit.
              <motion.span
                key={item.title}
                initial={false}
                animate={{ width: dot === index ? 24 : 8 }}
                transition={reduce ? { duration: 0 } : spring}
                className={cn(
                  "h-2 rounded-full transition-colors duration-300",
                  dot === index ? "bg-primary" : "bg-border",
                )}
              />
            ))}
          </div>

          <Button
            size="lg"
            onClick={() => {
              if (last) onStart();
              else go(index + 1);
            }}
          >
            {last ? t.start : t.next}
          </Button>
        </div>
      </main>
    </MotionConfig>
  );
}
