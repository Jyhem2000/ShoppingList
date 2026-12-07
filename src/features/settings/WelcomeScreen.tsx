import {
  AnimatePresence,
  MotionConfig,
  motion,
  type Transition,
} from "motion/react";
import { Fragment, useState } from "react";
import { texts } from "@/i18n";
import { Button } from "@/ui/button";
import { PageTitle } from "@/ui/Page";
import carottes from "@/icons/drawn/carottes.svg?icon";
import pizza from "@/icons/drawn/pizza.svg?icon";
import pommes from "@/icons/drawn/pommes.svg?icon";
import { DrawnIcon } from "@/ui/ProductIcon";
import { BigRouteLeg, BigStation } from "@/ui/Route";

const t = texts.welcome;
/**
 * Une station par carte : la liste de la première (« 6 pommes, des carottes et une
 * pizza »). Dessins importés seuls : le pack d'icônes n'est pas encore chargé au
 * premier lancement.
 */
const stops = [
  { name: "pommes", body: pommes },
  { name: "carottes", body: carottes },
  { name: "pizza", body: pizza },
];

/** Un ressort doux, sans rebond. */
const spring: Transition = { type: "spring", stiffness: 260, damping: 32 };

/**
 * Une carte arrive du côté où l'on va et part de l'autre ; son titre et son texte la
 * suivent l'un après l'autre.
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
 * Au-dessus des cartes, une ligne de parcours tient lieu de pagination : une station
 * par carte, celle de la carte affichée cerclée d'or, la ligne remplie jusqu'à elle.
 * Toucher une station mène à sa carte.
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
    if (next < 0 || next >= cards.length || next === index) return;
    setPage([next, next > index ? 1 : -1]);
  };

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

          <div className="flex flex-1 flex-col justify-center pb-8">
            <div className="flex items-center px-1.5">
              {stops.map((icon, stop) => (
                <Fragment key={icon.name}>
                  {stop > 0 && <BigRouteLeg passed={stop <= index} />}
                  <button
                    type="button"
                    aria-label={t.goTo(stop + 1, stops.length)}
                    aria-current={stop === index ? "step" : undefined}
                    onClick={() => {
                      go(stop);
                    }}
                    // Au-dessus des tronçons : agrandie au survol, elle passerait dessous.
                    className="relative z-10 rounded-full transition-transform hover:scale-105 active:scale-95 motion-reduce:transition-none"
                  >
                    <BigStation
                      state={
                        stop < index ? "past" : stop === index ? "here" : "next"
                      }
                    >
                      <DrawnIcon name={icon.name} body={icon.body} size={52} />
                    </BigStation>
                  </button>
                </Fragment>
              ))}
            </div>

            <div className="relative mt-10 min-h-44">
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
                  className="w-full touch-pan-y"
                >
                  <motion.div variants={rise}>
                    <PageTitle className="mb-3 text-3xl leading-9">
                      {card?.title}
                    </PageTitle>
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
