import { motion, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { holdToasts } from "@/ui/toast";
import { cn } from "@/ui/utils";

/**
 * Bulle d'aide : l'écran s'assombrit sauf l'élément visé (`target`, sélecteur CSS),
 * une bulle avec une encoche l'explique. La bulle est en or (or pâle en thème clair,
 * or plein en sombre, où l'or pâle tournerait au brun), pour ne pas se confondre avec
 * les boutons violets qu'elle montre ; pas de liseré autour de l'élément : le voile et
 * l'encoche suffisent. Sans élément visé, la bulle est au centre.
 * Un élément visé pas encore affiché (données qui se chargent, écran qui s'ouvre) est
 * attendu ; la bulle s'efface aussi tant qu'un panneau est ouvert par-dessus (courses
 * restées ouvertes). Seul le bouton de la bulle la ferme (`onAction`) ; « Passer »
 * (`onSkip`) et l'étape (`step`) servent à une visite de plusieurs bulles. Ce qui a déjà été vu
 * est géré par l'appelant (`show`). Tant que la bulle est là, les messages brefs sont
 * retenus (`holdToasts`), sauf les erreurs. `pad` : écart entre l'élément et sa découpe
 * (négatif : la découpe reste à l'intérieur, pour une ligne d'un bloc de rayon qui ne
 * doit pas déborder du bloc).
 * La bulle n'apparaît (et ne fait défiler l'écran jusqu'à l'élément) que si `show`
 * reste vrai un instant (`SETTLE_MS`) : les données de la base arrivent table par
 * table, et un état intermédiaire d'un instant (en mode courses, une ligne rangée pas
 * encore cochée) ne doit ni faire sauter l'écran ni montrer une bulle aussitôt effacée.
 */
const SETTLE_MS = 400;

export function Tip({
  title,
  text,
  target,
  show = true,
  pad = 6,
  step,
  action,
  onAction,
  skip,
  onSkip,
}: {
  title?: string;
  text: string;
  target?: string;
  show?: boolean;
  pad?: number;
  /** « 2/5 » : la place de la bulle dans une visite. */
  step?: string;
  action: string;
  onAction: () => void;
  skip?: string;
  onSkip?: () => void;
}) {
  const [measured, setRect] = useState<DOMRect | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion() ?? false;
  // Sans élément visé (dernière étape d'une visite), l'ancienne mesure ne compte plus.
  const rect = target ? measured : null;
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(() => {
      setSettled(true);
    }, SETTLE_MS);
    return () => {
      clearTimeout(timer);
      setSettled(false);
    };
  }, [show]);
  const active = show && settled;

  useLayoutEffect(() => {
    if (!active || !target) return;
    let found = false;
    const measure = () => {
      const element = document.querySelector(target);
      const covered = document.querySelector('[role="dialog"]:not([data-tip])');
      if (!element || covered) {
        found = false;
        setRect(null);
        return;
      }
      // Au centre : en bas, la barre d'ajout flottante cacherait une ligne.
      if (!found) element.scrollIntoView({ block: "center" });
      found = true;
      const next = element.getBoundingClientRect();
      setRect((previous) =>
        previous?.top === next.top &&
        previous.left === next.left &&
        previous.width === next.width &&
        previous.height === next.height
          ? previous
          : next,
      );
    };
    measure();
    // L'élément peut tarder (données qui se chargent), bouger (animation) ou être
    // recouvert un moment : on le suit tant que la bulle est là.
    const polling = setInterval(measure, 200);
    window.addEventListener("resize", measure);
    return () => {
      clearInterval(polling);
      window.removeEventListener("resize", measure);
    };
  }, [active, target]);

  const visible = active && (!target || rect !== null);
  useEffect(() => {
    if (visible) button.current?.focus();
  }, [visible, text]);
  // Pas de message bref pendant l'aide : il passerait au-dessus du voile, hors sujet.
  useEffect(() => (visible ? holdToasts() : undefined), [visible]);

  if (!visible) return null;

  const below = rect ? rect.bottom + 220 < window.innerHeight : false;
  // Écart entre la découpe (ou l'élément, si la découpe reste à l'intérieur) et la
  // bulle : la pointe de l'encoche s'arrête 3 px avant.
  const gap = Math.max(pad, 0) + 13;
  // La bulle : 16 px de marge, 384 px au plus, centrée ; la flèche vise l'élément.
  const width = Math.min(window.innerWidth - 32, 384);
  const left = (window.innerWidth - width) / 2;
  const arrowX = rect
    ? Math.min(Math.max(rect.left + rect.width / 2 - left, 24), width - 24)
    : 0;

  return createPortal(
    <motion.div
      role="dialog"
      data-tip
      aria-modal
      aria-label={title ?? text}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onKeyDown={(event) => {
        if (event.key === "Escape") (onSkip ?? onAction)();
      }}
      className="fixed inset-0 z-50"
    >
      {/* L'élément visé reste éclairé : une découpe dans le voile sombre. D'une étape à
          l'autre, elle glisse vers l'élément suivant ; sans élément, elle se referme au
          centre de l'écran. */}
      <motion.div
        aria-hidden
        initial={false}
        animate={
          rect
            ? {
                top: rect.top - pad,
                left: rect.left - pad,
                width: rect.width + pad * 2,
                height: rect.height + pad * 2,
              }
            : {
                top: window.innerHeight / 2,
                left: window.innerWidth / 2,
                width: 0,
                height: 0,
              }
        }
        transition={
          reduce
            ? { duration: 0 }
            : { type: "spring", stiffness: 260, damping: 32 }
        }
        className={cn(
          "pointer-events-none absolute",
          pad > 0 ? "rounded-2xl" : "rounded-lg",
        )}
        style={{ boxShadow: "0 0 0 9999px var(--overlay)" }}
      />
      <div
        className={cn(
          "absolute inset-x-4 mx-auto max-w-sm",
          !rect && "top-1/2 -translate-y-1/2",
        )}
        style={
          rect
            ? below
              ? { top: rect.bottom + gap }
              : { bottom: window.innerHeight - rect.top + gap }
            : undefined
        }
      >
        <motion.div
          key={text}
          initial={{ opacity: 0, y: below ? -8 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative isolate rounded-2xl bg-gold px-4 pt-3 pb-2 text-on-gold shadow-lg light:bg-gold-soft light:text-text"
        >
          {/* L'encoche fait partie de la bulle : au-dessus de son ombre (sinon l'ombre,
              qui tombe vers le bas, assombrit l'encoche du dessous), sous son contenu. */}
          {rect && (
            <span
              aria-hidden
              className="absolute -z-10 size-4 rotate-45 bg-gold light:bg-gold-soft"
              style={{
                left: arrowX - 8,
                ...(below ? { top: -7 } : { bottom: -7 }),
              }}
            />
          )}
          {title && <p className="text-lg font-bold">{title}</p>}
          <p className={title ? "mt-1" : "font-semibold"}>{text}</p>
          <div className="mt-2 flex items-center gap-2">
            {step && (
              <span className="text-sm font-semibold opacity-70">{step}</span>
            )}
            {skip && onSkip && (
              <button
                type="button"
                onClick={onSkip}
                className="ml-auto h-11 rounded-lg px-3 font-semibold opacity-80 hover:opacity-100 active:opacity-60"
              >
                {skip}
              </button>
            )}
            <button
              ref={button}
              type="button"
              onClick={onAction}
              className={cn(
                "h-11 rounded-lg bg-on-gold px-5 font-bold text-gold transition-[transform,filter] hover:brightness-95 active:scale-95 light:bg-gold light:text-on-gold",
                !(skip && onSkip) && "ml-auto",
              )}
            >
              {action}
            </button>
          </div>
        </motion.div>
      </div>
    </motion.div>,
    document.body,
  );
}
