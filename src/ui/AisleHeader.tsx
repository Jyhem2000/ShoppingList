import type { ReactNode } from "react";
import { Fold, FoldChevron } from "@/ui/Fold";
import { GroupIcon } from "@/ui/GroupIcon";
import {
  RouteLeg,
  routeStop,
  Station,
  stationColumn,
  type StationState,
} from "@/ui/Route";
import { cn } from "@/ui/utils";

/**
 * Bloc d'une catégorie de la liste : une carte par catégorie, ouverte par un bandeau
 * (icône · nom en petites capitales, en gris · compteur · chevron, repliable) sur le
 * fond 3, puis ses articles. Le bandeau reste collé sous l'en-tête de l'écran tant que
 * l'on fait défiler sa catégorie (`--page-head`, mesuré par `PageHeader`), puis s'en va
 * avec elle. Pas de ligne de parcours : la liste ne suit aucun magasin.
 */
export function CategorySection({
  label,
  icon,
  count,
  expanded,
  onToggle,
  children,
}: {
  label: string;
  icon?: string;
  count: number;
  expanded: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <section aria-label={label} className="scroll-mt-28 scroll-mb-40 pb-4">
      {/* `overflow-clip` et non `hidden` : le bandeau peut rester collé. */}
      <div className="overflow-clip rounded-lg bg-surface [--row-bg:var(--surface)] [--row-indent:1.25rem] [--sticky-band:2.75rem]">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={onToggle}
          // Un pixel sous le haut de la bordure de l'en-tête : rien ne défile entre les deux.
          className="sticky top-[calc(var(--page-head,1px)-1px)] z-10 flex min-h-11 w-full items-center gap-2.5 bg-raised py-1 pr-3 pl-3 text-left text-muted-foreground transition-colors hover:bg-border active:bg-border"
        >
          <GroupIcon
            name={icon}
            strokeWidth={2.5}
            className="size-4.5 shrink-0"
          />
          <SmallCaps className="flex-1">{label}</SmallCaps>
          <Count count={count} />
          <FoldChevron
            expanded={expanded}
            className="size-5 text-muted-foreground light:text-primary"
          />
        </button>
        <Fold expanded={expanded}>
          <div className="divide-y divide-border">{children}</div>
        </Fold>
      </div>
    </section>
  );
}

/** Nom d'un groupe en petites capitales grises (bandeau d'une catégorie, sous-groupe). */
function SmallCaps({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "min-w-0 truncate text-[0.84375rem] font-extrabold tracking-[0.08em] text-muted-foreground uppercase",
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * Bloc d'un rayon en mode courses, arrêt de la ligne de parcours : l'en-tête (station ·
 * nom · compteur · chevron, repliable) puis une carte avec ses articles, alignée après
 * la ligne. Nom sur une ligne, tronqué, repère sur deux au plus ; compteur sur un fond tant que le rayon reste à
 * faire. `done`, rayon terminé (station violette, ligne parcourue, `note` à la place du
 * compteur : « 3 pris », nom en gris) ; `current`, rayon en cours (grande station or,
 * « Vous êtes ici » à droite, carte sur or très pâle en clair) ; `reached` et `passed`, la
 * ligne arrive ou repart en violet (par défaut : rayon terminé) ; `grouped`, les enfants
 * sont des sous-groupes (`AisleSubgroup`), chacun avec sa carte. Les blocs d'une même
 * ligne sont les seuls enfants de leur conteneur ; un bloc seul dans le sien est hors
 * ligne (voir `src/ui/Route.tsx`).
 */
export function AisleSection({
  id,
  label,
  icon,
  color,
  count,
  note,
  expanded,
  done = false,
  current = false,
  reached = done,
  passed = done,
  currentLabel,
  kicker,
  description,
  grouped = false,
  onToggle,
  children,
}: {
  /** Pour y faire défiler l'écran. */
  id?: string;
  label: string;
  icon?: string;
  /** Couleur de la palette, normalisée par l'icône (inconnue → gris). */
  color?: string;
  count: number;
  /** À la place du compteur (rayon terminé : « 3 pris »). */
  note?: string;
  expanded: boolean;
  done?: boolean;
  current?: boolean;
  /** La ligne arrive en violet : l'arrêt précédent est fini, celui-ci fini ou en cours. */
  reached?: boolean;
  /** La ligne repart en violet : l'arrêt suivant est atteint (`reached`). */
  passed?: boolean;
  /** Repère du rayon en cours (« Vous êtes ici »), aussi lu par les lecteurs d'écran. */
  currentLabel?: string;
  /** Au-dessus du nom : « Rayon 3 », pour ne pas confondre avec une catégorie. */
  kicker?: string;
  /** Repère sous le nom : « au fond du magasin ». */
  description?: string;
  /** Enfants rangés en sous-groupes, chacun dans sa carte. */
  grouped?: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const state: StationState = current ? "here" : done ? "past" : "next";
  return (
    <section
      id={id}
      aria-label={[
        kicker ? `${kicker} : ${label}` : label,
        current && currentLabel,
      ]
        .filter(Boolean)
        .join(" — ")}
      aria-current={current || undefined}
      className={cn(
        routeStop,
        "pb-6",
        // Amené à l'écran : ni sous l'en-tête de l'écran, ni sous la barre d'ajout.
        "scroll-mt-28 scroll-mb-40",
      )}
    >
      <RouteLeg passed={passed} reached={reached} />
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className={cn(
          "relative flex min-h-13 w-full items-center gap-3 rounded-lg py-1.5 pr-1 text-left transition-colors hover:bg-surface active:bg-raised",
          // Rayon en cours : dans la teinte de sa carte (or pâle en clair).
          current && "light:hover:bg-gold-soft light:active:bg-gold-soft",
        )}
      >
        <StopHeading
          icon={icon}
          color={color}
          state={state}
          kicker={kicker}
          label={label}
          description={description}
          dimmed={done}
        />
        {current && currentLabel !== undefined ? (
          <span
            aria-hidden
            className="rounded-full py-0.5 text-sm font-bold text-gold light:bg-gold-soft light:px-2.5 light:text-text"
          >
            {currentLabel}
          </span>
        ) : note !== undefined ? (
          <StopNote>{note}</StopNote>
        ) : (
          <Count count={count} filled />
        )}
        <FoldChevron
          expanded={expanded}
          className="size-5 text-muted-foreground"
        />
      </button>
      <Fold expanded={expanded}>
        <div className="ml-13">
          {grouped ? (
            <div className="flex flex-col gap-5 pt-1">{children}</div>
          ) : (
            <AisleCard here={current}>{children}</AisleCard>
          )}
        </div>
      </Fold>
    </section>
  );
}

/**
 * Arrêt de la ligne de parcours qui ne se replie pas (bilan des courses) : l'en-tête
 * d'un rayon (station · nom · `note` à droite) puis la carte de ses articles, alignée
 * après la ligne. `state` : état de la station, et de la ligne jusqu'à elle.
 */
export function AisleStop({
  label,
  icon,
  color,
  state,
  note,
  children,
}: {
  label: string;
  icon?: string;
  /** Couleur de la palette, normalisée par l'icône (inconnue → gris). */
  color?: string;
  state: StationState;
  /** À droite du nom : « 3 articles ». */
  note?: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={label} className={cn(routeStop, "pb-3")}>
      <RouteLeg passed={state === "past"} reached={state !== "next"} />
      <div className="relative flex min-h-13 items-center gap-3 py-1.5 pr-1">
        <StopHeading icon={icon} color={color} state={state} label={label} />
        {note !== undefined && <StopNote>{note}</StopNote>}
      </div>
      <AisleCard inset>{children}</AisleCard>
    </section>
  );
}

/**
 * Début de l'en-tête d'un arrêt : sa station, puis le repère au-dessus du nom, le nom
 * (en gris si `dimmed`, rayon fini) et la description dessous.
 */
function StopHeading({
  icon,
  color,
  state,
  kicker,
  label,
  description,
  dimmed = false,
}: {
  icon?: string;
  color?: string;
  state: StationState;
  kicker?: string;
  label: string;
  description?: string;
  dimmed?: boolean;
}) {
  return (
    <>
      <span className={stationColumn}>
        <Station icon={icon} color={color} state={state} />
      </span>
      <span className="min-w-0 flex-1">
        {kicker && (
          <span
            aria-hidden
            className="block text-xs leading-tight font-bold tracking-widest text-muted-foreground uppercase"
          >
            {kicker}
          </span>
        )}
        <span
          className={cn(
            // Même style pour tous les rayons ; un rayon fini passe en gris.
            "block truncate text-base leading-snug font-bold",
            dimmed && "text-muted-foreground",
          )}
        >
          {label}
        </span>
        {description && (
          <span className="line-clamp-2 text-sm text-muted-foreground">
            {description}
          </span>
        )}
      </span>
    </>
  );
}

/** Texte à droite de l'en-tête d'un arrêt, à la place du compteur (« 3 pris »). */
function StopNote({ children }: { children: ReactNode }) {
  return (
    <span className="shrink-0 text-sm font-medium text-muted-foreground">
      {children}
    </span>
  );
}

/**
 * Carte des articles d'un bloc : fond des blocs, articles séparés d'un filet.
 * `inset` : alignée après la ligne de parcours (`AisleStop`) ;
 * `here` : rayon en cours, sur or très pâle en clair (fond normal en sombre).
 */
function AisleCard({
  inset = false,
  here = false,
  children,
}: {
  inset?: boolean;
  here?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "mt-1 divide-y divide-border overflow-hidden rounded-lg bg-surface [--row-bg:var(--surface)]",
        inset && "ml-13",
        here && "light:bg-gold-soft light:[--row-bg:var(--gold-soft)]",
      )}
    >
      {children}
    </div>
  );
}

/**
 * Sous-groupe d'un bloc (une catégorie dans « À placer ») : petit titre (icône · nom,
 * en petites capitales grises, comme le bandeau d'une catégorie de la liste) puis sa
 * propre carte d'articles. Ni compteur ni repli : un toucher à côté d'un article ne
 * doit rien refermer.
 */
export function AisleSubgroup({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: string;
  children: ReactNode;
}) {
  return (
    <div role="group" aria-label={label}>
      <h3 className="flex items-center gap-2 px-1 pt-1 text-muted-foreground">
        <GroupIcon name={icon} strokeWidth={2.5} className="size-5 shrink-0" />
        <SmallCaps>{label}</SmallCaps>
      </h3>
      <AisleCard>{children}</AisleCard>
    </div>
  );
}

/**
 * Nombre d'articles encore à prendre : texte secondaire ; `filled`, sur un fond (rayon
 * à faire en mode courses, pour le repérer d'un coup d'œil).
 */
function Count({ count, filled = false }: { count: number; filled?: boolean }) {
  return (
    <span
      className={cn(
        "text-sm font-medium text-muted-foreground tabular-nums",
        filled &&
          "min-w-7 rounded-full bg-raised px-2 py-0.5 text-center font-semibold text-text",
      )}
    >
      {count}
    </span>
  );
}
