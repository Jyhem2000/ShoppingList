import { cn } from "@/ui/utils";

/**
 * Le logo de l'app, en tuile arrondie comme sur l'écran d'accueil du téléphone.
 * Il suit le thème de l'app : fond blanc en clair, fond sombre en sombre (le même dessin
 * que l'écran de lancement de l'iPhone en sombre). Dans les deux thèmes, la tuile a le
 * fond de l'écran : un filet l'en détache.
 */
export function AppLogo({ className }: { className?: string }) {
  const tile = "size-20 rounded-3xl ring-1 ring-border";
  return (
    <>
      <img
        src="/logo-dark.svg"
        alt=""
        className={cn(tile, "light:hidden", className)}
      />
      <img
        src="/logo.svg"
        alt=""
        className={cn(tile, "hidden light:block", className)}
      />
    </>
  );
}
