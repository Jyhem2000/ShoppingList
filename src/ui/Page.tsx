import { ChevronLeft, ExternalLink } from "lucide-react";
import { motion } from "motion/react";
import { type ReactNode, useLayoutEffect, useRef } from "react";
import { texts } from "@/i18n";
import { buttonVariants } from "@/ui/buttonVariants";
import { NavButton } from "@/ui/NavButton";
import { NavChevron } from "@/ui/NavChevron";
import { BigStation } from "@/ui/Route";
import { useGoBack } from "@/ui/navigation";
import { cn } from "@/ui/utils";

/**
 * En-tête d'écran, avec retour optionnel. Il reste en haut quand le contenu défile,
 * avec sa marge haute : le titre ne passe jamais sous le flou qu'iOS 26 pose sous la
 * barre d'état. Une bordure le sépare toujours du contenu. Sa hauteur est donnée au
 * contenu (`--page-head`) : ce qui colle en haut en défilant se met juste dessous.
 * `title` : un texte (titre d'écran) ou un élément qui le contient (nom de la liste à
 * toucher). `leading` : un bouton à gauche du titre (quitter les courses), `action`
 * un bouton à droite.
 * `backTo` : la flèche revient à l'écran précédent ; cet écran-ci seulement si
 * l'on n'en a pas. `tight` : le contenu se rapproche de l'en-tête (mode courses, où le
 * premier bloc commence par un en-tête de rayon, jamais par une carte d'articles).
 */
export function PageHeader({
  title,
  backTo,
  leading,
  action,
  tight = false,
}: {
  title: ReactNode;
  backTo?: string;
  leading?: ReactNode;
  /** À droite du titre (« Modifier » d'une recette). */
  action?: ReactNode;
  tight?: boolean;
}) {
  const goBack = useGoBack(backTo ?? "/");
  const header = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const element = header.current;
    const page = element?.parentElement;
    if (!element || !page) return;
    const measure = () => {
      page.style.setProperty("--page-head", `${element.offsetHeight}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      observer.disconnect();
      page.style.removeProperty("--page-head");
    };
  }, []);
  return (
    // La marge du bas est le seul écart entre le titre et le contenu de l'écran : le
    // premier bloc qui suit n'en ajoute pas.
    <header
      ref={header}
      className={cn(
        "sticky top-0 z-20 border-b border-border bg-bg px-4 pt-7 pb-2",
        tight ? "mb-0.5" : "mb-2",
      )}
    >
      <div className="flex items-center gap-2">
        {backTo && (
          <NavButton
            to={backTo}
            back
            aria-label={texts.sheet.back}
            onClick={(event) => {
              event.preventDefault();
              goBack();
            }}
            // Cible de 44 px, mais occupe la hauteur d'une ligne de titre (32 px) :
            // le titre reste au même niveau, avec ou sans bouton de retour.
            className={buttonVariants({
              variant: "icon",
              size: "icon",
              className: "-my-1.5 -ml-2",
            })}
          >
            <ChevronLeft className="size-6" />
          </NavButton>
        )}
        {leading && <div className="-my-1.5 -ml-2 shrink-0">{leading}</div>}
        {typeof title === "string" ? (
          <PageTitle className="min-w-0 flex-1">{title}</PageTitle>
        ) : (
          <div className="min-w-0 flex-1">{title}</div>
        )}
        {action && <div className="-my-1.5 shrink-0">{action}</div>}
      </div>
    </header>
  );
}

/** Attente du chargement des données (rarement visible : la base est locale). */
export function Loading({ children }: { children: ReactNode }) {
  return (
    <p className="px-5 pt-10 text-center text-muted-foreground">{children}</p>
  );
}

/**
 * Écran vide illustré : une grande station de la ligne de parcours avec un dessin
 * d'article ou une icône Lucide, titre, une phrase qui dit quoi faire, et au besoin le
 * bouton qui le fait. Apparaît en fondu.
 */
export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="flex flex-col items-center px-8 pt-16 text-center"
    >
      <div className="mb-5">
        <BigStation>{icon}</BigStation>
      </div>
      <h2 className="mb-2 text-xl font-bold">{title}</h2>
      {children && <p className="max-w-xs text-muted-foreground">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}

/**
 * Phrase d'introduction discrète, en tête d'un écran ou d'une section. `page` : sous
 * le titre de l'écran, alignée sur les titres de section (sinon, dans une section).
 * `className` : son espacement vertical.
 */
export function Intro({
  page = false,
  children,
  className,
}: {
  page?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "text-sm text-muted-foreground",
        page ? "px-5" : "px-4",
        className,
      )}
    >
      {children}
    </p>
  );
}

/**
 * Rien à montrer dans une partie d'écran ou un panneau (recherche sans résultat,
 * section vide) : une phrase discrète, centrée. `inset` : dans une section (marges
 * latérales) plutôt que dans un panneau (qui a les siennes). `justify` : une
 * explication de plusieurs lignes (rayon tout juste ouvert), justifiée et coupée en fin
 * de ligne (césure de la langue de l'app) plutôt que centrée.
 */
export function EmptyHint({
  children,
  inset = false,
  justify = false,
}: {
  children: ReactNode;
  inset?: boolean;
  justify?: boolean;
}) {
  return (
    <p
      className={cn(
        "py-4 text-sm text-muted-foreground",
        justify ? "text-justify hyphens-auto" : "text-center",
        inset && "px-4",
      )}
    >
      {children}
    </p>
  );
}

/**
 * Groupe de lignes de réglages. Juste sous le titre de l'écran, sans marge haute : le
 * premier contenu commence toujours à la même distance du titre (marge de l'en-tête).
 * Lignes séparées par des filets, aussi celles d'une liste (`ul`) posée dans le groupe.
 */
export function Section({
  title,
  action,
  intro,
  children,
  className,
}: {
  title?: string;
  /** Action sur toute la section, à droite du titre (« Tout décocher »). */
  action?: ReactNode;
  /** Phrase d'introduction, entre le titre et les lignes. */
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "px-4",
        title ? "pt-6" : "pt-4",
        className,
        "[header+&]:pt-0",
      )}
    >
      {title && <SectionTitle action={action}>{title}</SectionTitle>}
      {intro && (
        <p className="-mt-1 px-1 pb-3 text-sm text-muted-foreground">{intro}</p>
      )}
      <div className="divide-y divide-border overflow-hidden rounded-2xl bg-surface [&>ul]:divide-y [&>ul]:divide-border">
        {children}
      </div>
    </section>
  );
}

/**
 * Titre d'écran (Liste, Catalogue, Réglages, magasin en mode courses…) : le même partout,
 * dans la couleur du texte. Un nom long (recette, magasin…) passe sur deux lignes avant
 * d'être coupé.
 */
export function PageTitle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h1
      className={cn(
        "line-clamp-2 text-[1.625rem] leading-8 font-bold tracking-tight wrap-break-word text-text",
        className,
      )}
    >
      {children}
    </h1>
  );
}

/**
 * Sous-titre d'une partie d'écran (Mes données, Application, Favoris…) : le même partout.
 * Petit, en capitales espacées et en texte secondaire : il range sans rivaliser avec le
 * titre de l'écran.
 */
export function SectionTitle({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  const title = (
    <h2 className="text-sm font-extrabold tracking-[0.06em] text-muted-foreground uppercase">
      {children}
    </h2>
  );
  return (
    <div className="flex min-h-8 items-center justify-between gap-2 px-1 pb-1.5">
      {title}
      {action}
    </div>
  );
}

/**
 * Ligne d'information ou d'action dans une section, grisée si indisponible. Son icône
 * est violette, comme celle d'une ligne de menu (LinkRow) : la ligne porte un réglage.
 */
export function Row({
  label,
  hint,
  icon,
  disabled,
  children,
}: {
  label: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      aria-disabled={disabled ? true : undefined}
      className={cn(
        "flex min-h-14 items-center gap-3 px-4 py-3",
        disabled && "opacity-45",
      )}
    >
      {icon && (
        <span className="shrink-0 text-primary [&_svg]:size-5">{icon}</span>
      )}
      <div className="min-w-0 flex-1">
        <div className="font-semibold">{label}</div>
        {hint && <div className="text-sm text-muted-foreground">{hint}</div>}
      </div>
      {children}
    </div>
  );
}

/** Ligne qui mène à un autre écran (un bouton, voir NavButton). */
export function LinkRow({
  to,
  icon,
  label,
  hint,
}: {
  to: string;
  icon?: ReactNode;
  label: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <NavButton
      to={to}
      className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left hover:bg-raised active:bg-raised"
    >
      {icon && (
        <span className="shrink-0 text-primary [&_svg]:size-5">{icon}</span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{label}</span>
        {hint && (
          <span className="block text-sm text-muted-foreground">{hint}</span>
        )}
      </span>
      <NavChevron />
    </NavButton>
  );
}

/**
 * Ligne qui ouvre une adresse hors de l'application, dans le navigateur. Comme
 * `LinkRow`, avec une flèche sortante à la place du chevron.
 */
export function ExternalLinkRow({
  href,
  icon,
  label,
  hint,
}: {
  href: string;
  icon: ReactNode;
  label: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="flex min-h-14 items-center gap-3 px-4 py-3 hover:bg-raised active:bg-raised"
    >
      <span className="shrink-0 text-primary [&_svg]:size-5">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{label}</span>
        {hint && (
          <span className="block text-sm text-muted-foreground">{hint}</span>
        )}
      </span>
      <ExternalLink
        aria-hidden
        className="size-5 shrink-0 text-muted-foreground light:text-primary"
      />
    </a>
  );
}
