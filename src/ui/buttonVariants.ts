import { cva } from "class-variance-authority";

/**
 * Bouton shadcn/ui adapté au mobile (cibles ≥ 44 px). Deux styles :
 * principal (violet plein) et secondaire (`outline` : bord violet de 1,5 px et texte
 * violet, aussi pour une icône seule dans un formulaire : + et −, et pour une suggestion
 * comme « Faire le tour »). `destructive` est le style principal en rouge,
 * `dangerOutline` le secondaire en rouge ; `icon` un bouton fait d'une icône
 * seule (en violet : ⋯, retour, ▶), `iconMuted` (fermer, retirer) et `iconDanger`
 * (supprimer une ligne) ses variantes ; `link` un lien. `help`, or plein : une action de
 * l'aide (« Revoir le tutoriel »), comme le bouton des bulles d'aide.
 * Une icône dans un bouton avec texte prend la couleur du texte.
 * Appui bien visible : le bouton rétrécit et fonce pendant le toucher. Désactivé : gris
 * (`--disabled`, texte secondaire), pas la couleur pâlie.
 */
export const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold outline-none transition-[transform,background-color,filter] duration-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-95 active:brightness-90 disabled:pointer-events-none [&_svg:not([class*='size-'])]:size-5 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary-fill text-on-primary-fill hover:bg-primary-fill-strong active:bg-primary-fill-strong disabled:bg-disabled disabled:text-muted-foreground",
        outline:
          "border-[1.5px] border-primary bg-transparent text-primary hover:bg-primary/10 active:bg-primary/20 disabled:border-border disabled:text-muted-foreground",
        destructive:
          "bg-danger text-bg hover:bg-danger-strong active:bg-danger-strong disabled:bg-disabled disabled:text-muted-foreground",
        // Action destructrice qui ouvre sa confirmation (Supprimer, Retirer) : rouge en contour.
        dangerOutline:
          "border-[1.5px] border-danger bg-transparent text-danger hover:bg-danger/10 active:bg-danger/20 disabled:border-border disabled:text-muted-foreground",
        help: "bg-gold text-on-gold hover:brightness-95 disabled:bg-disabled disabled:text-muted-foreground",
        link: "text-primary underline-offset-4 hover:underline disabled:text-muted-foreground",
        icon: "text-primary hover:bg-primary/10 active:bg-primary/20 disabled:text-muted-foreground",
        iconMuted:
          "text-muted-foreground hover:bg-raised active:bg-raised disabled:opacity-50",
        iconDanger:
          "text-danger hover:bg-danger/10 active:bg-danger/20 disabled:text-muted-foreground",
      },
      size: {
        default: "h-11 px-5 text-base",
        sm: "h-9 px-3 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);
