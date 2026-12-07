import { Check, ChevronDown, Trash2, GitMerge } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { texts } from "@/i18n";
import { Button } from "@/ui/button";
import { rowClass } from "@/ui/rowClass";
import { cn } from "@/ui/utils";

/** Champs de formulaire des panneaux : 16 px (pas de zoom sur iPhone), 48 px de haut. */
export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <FieldLabel as="span">{label}</FieldLabel>
      {children}
    </label>
  );
}

/**
 * Intitulé d'un champ ou d'un groupe de choix (`legend` d'un `fieldset`, ou `p`
 * au-dessus d'un sélecteur).
 */
export function FieldLabel({
  as: Tag = "p",
  hint,
  children,
}: {
  as?: "p" | "span" | "legend";
  /** Explication sous le libellé. */
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <Tag className="mb-1.5 block text-sm font-semibold text-muted-foreground">
        {children}
      </Tag>
      {hint && (
        <p className="-mt-1 mb-2 text-sm text-muted-foreground">{hint}</p>
      )}
    </>
  );
}

// Même dessin que la barre d'ajout : fond de l'app et contour de champ (`field-frame`).
export const control =
  "field-frame h-12 w-full rounded-lg bg-bg px-3 text-base outline-none";

export function TextInput({ className, ...props }: ComponentProps<"input">) {
  return <input {...props} className={cn(control, className)} />;
}

/**
 * Texte sur plusieurs lignes (coller une sauvegarde…). En 16 px comme les autres champs :
 * plus petit, l'iPhone zoome en le touchant et l'app déborde de l'écran.
 */
export function TextArea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      {...props}
      className={cn(control, "h-32 py-2 font-mono", className)}
    />
  );
}

/** Ligne avec une case à cocher : toute la ligne la coche. */
export function CheckRow({
  checked,
  onCheckedChange,
  className,
  children,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={cn("flex min-h-12 items-center gap-3", className)}>
      <input
        type="checkbox"
        className="size-5 shrink-0 accent-primary"
        checked={checked}
        onChange={(event) => {
          onCheckedChange(event.target.checked);
        }}
      />
      {children}
    </label>
  );
}

/**
 * Option à cocher suivie de son explication entre parenthèses, sur la même ligne
 * (« Facultatif (décoché au moment…) ») : si le texte passe à la ligne, la case reste en face de la
 * première ligne. Toute la ligne la coche.
 */
export function CheckOption({
  checked,
  onCheckedChange,
  title,
  hint,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  title: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <label className="flex items-start gap-3 py-3">
      <input
        type="checkbox"
        className="mt-0.5 size-5 shrink-0 accent-primary"
        checked={checked}
        onChange={(event) => {
          onCheckedChange(event.target.checked);
        }}
      />
      <span className="min-w-0 flex-1">
        <span className="font-semibold">{title}</span>
        {hint ? (
          <span className="ml-2 text-sm text-muted-foreground">({hint})</span>
        ) : null}
      </span>
    </label>
  );
}

/**
 * Repère d'un choix dans une liste : une coche s'il est choisi, en or en sombre (seul
 * repère en or hors des aplats) et en violet en clair (l'or est trop pâle au trait sur
 * blanc) ; sinon son icône (violette : elle s'actionne).
 */
export function ChoiceMark({
  selected,
  icon,
}: {
  selected: boolean;
  icon?: ReactNode;
}) {
  return (
    <span
      className={cn(
        "flex size-5 shrink-0 items-center justify-center [&_svg]:size-5",
        selected ? "text-gold light:text-primary" : "text-primary",
      )}
    >
      {selected ? <Check aria-hidden /> : icon}
    </span>
  );
}

/**
 * Boutons d'une action destructrice à confirmer (supprimer, vider, remplacer) : l'action
 * en rouge, puis « Annuler » s'il y a de quoi revenir en arrière.
 */
export function ConfirmActions({
  label,
  onConfirm,
  onCancel,
  disabled,
  variant = "destructive",
  cancelLabel = texts.manage.confirmCancel,
}: {
  label: ReactNode;
  onConfirm: () => void;
  onCancel?: () => void;
  disabled?: boolean;
  /** `default` : confirmation qui n’efface rien (« Terminer les courses »), en violet. */
  variant?: "destructive" | "default";
  cancelLabel?: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <Button variant={variant} disabled={disabled} onClick={onConfirm}>
        {label}
      </Button>
      {onCancel && (
        <Button variant="outline" onClick={onCancel}>
          {cancelLabel}
        </Button>
      )}
    </div>
  );
}

/** « Fusionner » et « Supprimer » d’une fiche (article, catégorie, rayon). */
export function MergeDeleteActions({
  mergeLabel,
  deleteLabel,
  onMerge,
  onDelete,
  className,
}: {
  mergeLabel: string;
  deleteLabel: string;
  onMerge: () => void;
  onDelete: () => void;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <Button variant="outline" onClick={onMerge}>
        <GitMerge />
        {mergeLabel}
      </Button>
      <Button variant="dangerOutline" onClick={onDelete}>
        <Trash2 />
        {deleteLabel}
      </Button>
    </div>
  );
}

/**
 * Bas d'une fiche en panneau (ligne de liste, ingrédient) : « Retirer » en rouge à
 * gauche, « OK » à droite.
 */
export function RemoveDoneActions({
  removeLabel,
  doneLabel,
  onRemove,
  onDone,
}: {
  removeLabel: string;
  doneLabel: string;
  onRemove: () => void;
  onDone: () => void;
}) {
  return (
    <div className="flex gap-2">
      <Button
        type="button"
        variant="dangerOutline"
        className="flex-1"
        onClick={onRemove}
      >
        <Trash2 />
        {removeLabel}
      </Button>
      <Button type="button" className="flex-1" onClick={onDone}>
        {doneLabel}
      </Button>
    </div>
  );
}

/**
 * Liste déroulante : flèche dessinée calée à droite (la flèche native de Safari ne se
 * place pas au bord du champ).
 */
export function Select({ className, ...props }: ComponentProps<"select">) {
  return (
    <span className={cn("relative block", className)}>
      <select
        {...props}
        className={cn(control, "appearance-none truncate pr-9")}
      />
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-muted-foreground"
      />
    </span>
  );
}

/** Puce sélectionnable (types acceptés, choix multiples). */
export function Chip({
  selected,
  className,
  ...props
}: ComponentProps<"button"> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      {...props}
      className={cn(
        "min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors",
        selected
          ? "selected-frame text-primary"
          : "border-border text-muted-foreground hover:bg-raised active:bg-raised",
        className,
      )}
    />
  );
}

/**
 * Un choix parmi deux ou trois, en sélecteur segmenté (Réglages → Thème, Langue) : une
 * piste sur le fond 3, le choix retenu posé dessus, en violet. Au-delà de trois choix,
 * une liste déroulante (`Select`).
 */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <span
      role="radiogroup"
      aria-label={label}
      className="mt-2.5 flex gap-0.5 rounded-lg bg-raised p-[3px]"
    >
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => {
              onChange(option.value);
            }}
            className={cn(
              "min-h-11 min-w-0 flex-auto truncate rounded-md px-2 text-sm font-semibold transition-colors",
              selected
                ? "bg-surface text-primary shadow-sm shadow-shadow/40 light:bg-bg"
                : "text-muted-foreground hover:text-text",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </span>
  );
}

/**
 * « Juste cette fois » : une puce à cocher et l'explication de ce qu'elle
 * change dessous (création d'un article, import d'une liste).
 */
export function ChipChoice({
  selected,
  onToggle,
  label,
  hint,
}: {
  selected: boolean;
  onToggle: () => void;
  label: string;
  hint: string;
}) {
  return (
    <div>
      <Chip selected={selected} onClick={onToggle}>
        {label}
      </Chip>
      <p className="mt-1.5 text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}

/**
 * Ligne d'action d'un menu en panneau : icône (violette, rouge pour une suppression)
 * et libellé.
 */
export function MenuItem({
  icon,
  danger = false,
  className,
  children,
  ...props
}: ComponentProps<"button"> & { icon: ReactNode; danger?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        rowClass("sheet"),
        "font-semibold",
        danger && "text-danger",
        className,
      )}
    >
      <span
        className={cn(
          danger ? "text-danger" : "text-primary",
          "[&_svg]:size-5",
        )}
        aria-hidden
      >
        {icon}
      </span>
      {children}
    </button>
  );
}
