import { Switch as SwitchPrimitive } from "radix-ui";
import type * as React from "react";
import { cn } from "@/ui/utils";

/**
 * Interrupteur shadcn/ui, agrandi pour le tactile. Non : contour gris et petit rond
 * gris, creux ; oui : violet plein, rond de même taille, de la couleur du texte sur violet.
 */
function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border-2 transition-colors outline-none after:absolute after:-inset-x-1 after:-inset-y-3 after:content-[''] focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary-fill data-[state=checked]:bg-primary-fill data-[state=checked]:hover:border-primary-fill-strong data-[state=checked]:hover:bg-primary-fill-strong data-[state=unchecked]:border-muted-foreground data-[state=unchecked]:bg-transparent data-[state=unchecked]:hover:bg-raised",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-3.5 rounded-full transition-[translate,background-color] duration-150 data-[state=checked]:translate-x-[25px] data-[state=checked]:bg-on-primary-fill data-[state=unchecked]:translate-x-[5px] data-[state=unchecked]:bg-muted-foreground motion-reduce:transition-none"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
