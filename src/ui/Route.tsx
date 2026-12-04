import { motion, useAnimate } from "motion/react";
import { type ReactNode, useEffect, useRef } from "react";
import { GroupIcon } from "@/ui/GroupIcon";
import { palette, paletteColor } from "@/ui/palette";
import { cn } from "@/ui/utils";

/**
 * Ligne de parcours : chaque rayon (ou catégorie) est une station, une ligne verticale
 * relie les stations d'une même liste. Chaque arrêt dessine son tronçon (`RouteLeg`) ;
 * le premier part de sa station, le dernier s'y arrête, un arrêt seul n'en a pas. Les
 * arrêts d'une ligne doivent donc être les seuls enfants de leur conteneur.
 *
 * Un arrêt porte la classe `routeStop` ; deux variables le règlent :
 * `--stop-x`, centre de la colonne des stations depuis le bord de l'arrêt (20 px) ;
 * `--stop-center`, hauteur du centre de la station (26 px, en-tête de 52 px).
 */
export const routeStop =
  "group/stop relative [--stop-center:26px] [--stop-x:20px]";

/**
 * Colonne de la station, au début de l'en-tête d'un arrêt : 40 px, station centrée,
 * au-dessus des tronçons (eux-mêmes au-dessus du fond de survol de l'en-tête).
 */
export const stationColumn = "relative z-[2] flex w-10 shrink-0 justify-center";

/**
 * Tronçon d'un arrêt, sous sa station : `passed`, la ligne est parcourue (violette),
 * sinon c'est la piste. Le haut, jusqu'à la station, est violet si l'on y est arrivé
 * (`reached`). Le passage à violet se remplit de haut en bas (instantané si le
 * téléphone demande de réduire les animations, réglage global de Motion).
 */
export function RouteLeg({
  passed = false,
  reached = passed,
  hidden = false,
  help = false,
}: {
  passed?: boolean;
  reached?: boolean;
  /** Arrêt en train d'être glissé : sa ligne ne suit pas. */
  hidden?: boolean;
  /** Étapes de l'aide : une piste or adoucie (pas de violet sur l'or pâle de la carte). */
  help?: boolean;
}) {
  if (hidden) return null;
  // Sans arrondi : chaque bout est sous une station ou rejoint le tronçon voisin, et
  // un remplissage arrondi laisserait voir la piste sur ses bords. Au-dessus de l'en-tête
  // de l'arrêt : son fond de survol ne la cache pas.
  const leg = cn(
    "absolute z-[1] left-[calc(var(--stop-x)-2px)] w-1 overflow-hidden group-only/stop:hidden",
    help ? "bg-gold/40" : "bg-track",
  );
  return (
    <span aria-hidden>
      <span
        className={cn(leg, "top-0 h-(--stop-center) group-first/stop:hidden")}
      >
        <Fill on={reached} />
      </span>
      <span
        className={cn(
          leg,
          "top-(--stop-center) bottom-0 group-last/stop:hidden",
        )}
      >
        <Fill on={passed} />
      </span>
    </span>
  );
}

/** Remplissage violet d'un tronçon : de haut en bas, ou de gauche à droite (`across`). */
function Fill({ on, across = false }: { on: boolean; across?: boolean }) {
  return (
    <motion.span
      className={cn(
        "absolute inset-0 bg-primary",
        across ? "origin-left" : "origin-top",
      )}
      initial={false}
      animate={across ? { scaleX: on ? 1 : 0 } : { scaleY: on ? 1 : 0 }}
      transition={{ duration: 0.45, ease: [0.2, 0.9, 0.3, 1] }}
    />
  );
}

/** État d'une station : à venir, passée (rayon fini), ou celle où l'on est. */
export type StationState = "next" | "past" | "here";

/**
 * Station de la ligne de parcours : l'icône Lucide du rayon dans un cercle. À venir :
 * cercle et icône dans la couleur du rayon (violet sans couleur). Passée : disque violet.
 * Ici : plus grand disque or, sans violet, avec un rebond quand elle le devient (pas à
 * l'ouverture de l'écran). `children` : à la place de l'icône (numéro d'une étape).
 * `help` : étape de l'aide, un disque or de la taille ordinaire, numéro foncé.
 */
export function Station({
  icon,
  color,
  state = "next",
  help = false,
  children,
}: {
  icon?: string;
  /** Couleur de la palette du rayon, pour le cercle et l'icône d'un rayon à venir. */
  color?: string;
  state?: StationState;
  help?: boolean;
  children?: ReactNode;
}) {
  const [scope, animate] = useAnimate<HTMLSpanElement>();
  const was = useRef(state);
  useEffect(() => {
    if (state === "here" && was.current !== "here")
      void animate(
        scope.current,
        { scale: [1, 1.15, 1] },
        { duration: 0.45, ease: "easeOut" },
      );
    was.current = state;
  }, [state, animate, scope]);

  return (
    <span
      ref={scope}
      aria-hidden
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-full border-[3px] transition-[width,height,background-color,border-color] duration-300 motion-reduce:transition-none",
        state === "here" ? "size-10 bg-gold" : "size-[30px]",
        state === "next"
          ? cn(
              "bg-bg",
              color === undefined
                ? "border-primary"
                : palette[paletteColor(color)].border,
            )
          : // Passée ou ici : un disque plein, sans contour d'une autre couleur.
            state === "here"
            ? "border-gold"
            : "border-primary",
        state === "past" && "bg-primary",
        help && "border-gold bg-gold",
      )}
    >
      {children !== undefined ? (
        <span
          className={cn(
            "text-sm font-bold",
            state === "here" || help
              ? "text-on-gold"
              : state === "past"
                ? "text-on-primary"
                : "text-primary",
          )}
        >
          {children}
        </span>
      ) : (
        <GroupIcon
          name={icon}
          palette={state === "next" ? color : undefined}
          strokeWidth={2.25}
          className={cn(
            state === "here" ? "size-5 text-on-gold" : "size-4",
            state === "past" && "text-on-primary",
          )}
        />
      )}
    </span>
  );
}

/**
 * Étapes numérotées sur la ligne de parcours (installation, conseil de l'aide) : une
 * station de 30 px en haut de chaque étape, au centre de sa colonne de 40 px. `help` :
 * stations et ligne en or, pour le conseil de l'aide.
 */
export function NumberedSteps({
  steps,
  help = false,
}: {
  steps: readonly { key: string; content: ReactNode }[];
  help?: boolean;
}) {
  return (
    <ol>
      {steps.map((step, index) => (
        <li
          key={step.key}
          className={cn(routeStop, "pb-4 [--stop-center:15px] last:pb-0")}
        >
          {/* Hors de la rangée : dans un `flex`, le tronçon prendrait sa part d'écart et
              décalerait la station de la ligne. */}
          <RouteLeg help={help} />
          <div className="flex items-start gap-3">
            <span className={stationColumn}>
              <Station help={help}>{index + 1}</Station>
            </span>
            <span className="min-w-0 pt-1">{step.content}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

/**
 * Grande station, pour illustrer un écran (accueil, écran vide) : un cercle cerclé de
 * violet sur le fond de l'app, un dessin d'article ou une icône Lucide dedans (violette).
 * `here` : là où l'on est, cerclée d'or au lieu de violet (pas d'aplat or : un dessin
 * jaune y disparaîtrait) ; `next` : pas encore atteinte, cerclée de la piste.
 */
export function BigStation({
  state = "past",
  children,
}: {
  state?: StationState;
  children: ReactNode;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-22 shrink-0 items-center justify-center rounded-full border-[5px] bg-bg text-primary transition-[border-color] duration-300 [--row-bg:var(--bg)] motion-reduce:transition-none [&>svg]:size-10",
        state === "next"
          ? "border-track"
          : state === "here"
            ? "border-gold"
            : "border-primary",
      )}
    >
      {children}
    </span>
  );
}

/**
 * Tronçon horizontal entre deux grandes stations : la piste, remplie de violet de gauche
 * à droite une fois parcourue. Sans arrondi, comme `RouteLeg` : ses bouts touchent les
 * stations.
 */
export function BigRouteLeg({ passed }: { passed: boolean }) {
  return (
    <span
      aria-hidden
      className="relative h-1.5 min-w-4 flex-1 overflow-hidden bg-track"
    >
      <Fill on={passed} across />
    </span>
  );
}
