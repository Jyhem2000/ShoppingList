import { cn } from "@/ui/utils";

/**
 * Le logo de l'app, en tuile arrondie comme sur l'écran d'accueil du téléphone.
 * Son fond est blanc : en thème clair, un filet le détache du fond de l'écran.
 */
export function AppLogo({ className }: { className?: string }) {
  return (
    <img
      src="/logo.svg"
      alt=""
      className={cn(
        "size-20 rounded-3xl light:ring-1 light:ring-border",
        className,
      )}
    />
  );
}
