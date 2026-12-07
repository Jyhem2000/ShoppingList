import { type ComponentProps, useRef } from "react";
import { cn } from "@/ui/utils";

/** Au-delà de ce déplacement du doigt (px), le toucher est un défilement, pas un choix. */
const TAP_SLOP = 10;

/**
 * Liste de suggestions au-dessus ou sous un champ (barre d'ajout, recherche du
 * catalogue) : carte flottante bordée. Le toucher ne retire pas le focus du champ, pour
 * que le clavier reste ouvert. Ses lignes : `RowButton inset="popover"`.
 *
 * Au doigt, la ligne touchée est choisie dès que le doigt se lève, sans attendre le clic
 * que le navigateur en déduit : sur iPhone, clavier ouvert, ce clic atteignait parfois
 * l'élément sous la liste.
 */
export function SuggestionList({ className, ...props }: ComponentProps<"ul">) {
  const touch = useRef<{ x: number; y: number; row: Element } | null>(null);
  return (
    <ul
      {...props}
      onMouseDown={(event) => {
        event.preventDefault();
      }}
      onTouchStart={(event) => {
        const point = event.touches[0];
        const row = (event.target as Element).closest("button, a");
        touch.current =
          point && row && event.touches.length === 1
            ? { x: point.clientX, y: point.clientY, row }
            : null;
      }}
      onTouchEnd={(event) => {
        const start = touch.current;
        touch.current = null;
        const point = event.changedTouches[0];
        if (!start || !point || !event.cancelable) return;
        const moved = Math.hypot(
          point.clientX - start.x,
          point.clientY - start.y,
        );
        if (moved > TAP_SLOP) return;
        event.preventDefault();
        if (start.row instanceof HTMLElement) start.row.click();
      }}
      onTouchCancel={() => {
        touch.current = null;
      }}
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-surface shadow-md shadow-shadow/40",
        className,
      )}
    />
  );
}
