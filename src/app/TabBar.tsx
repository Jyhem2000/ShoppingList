import { ChefHat, LayoutGrid, ListChecks, Settings } from "lucide-react";
import { NavLink, useLocation } from "react-router";
import { texts } from "@/i18n";
import { cn } from "@/ui/utils";
import { routes } from "./routes";

const tabs = [
  {
    to: routes.list,
    label: texts.tabs.list,
    icon: ListChecks,
    end: true,
    // « Faire le tour » part de la liste et y revient.
    also: routes.tour,
  },
  {
    to: routes.catalog,
    label: texts.tabs.catalog,
    icon: LayoutGrid,
    end: false,
  },
  { to: routes.recipes, label: texts.tabs.recipes, icon: ChefHat, end: false },
  {
    to: routes.settings,
    label: texts.tabs.settings,
    icon: Settings,
    end: false,
  },
];

/**
 * Barre d'onglets du bas : Liste, Catalogue, Recettes, Réglages. Onglet actif : icône et
 * libellé violets, icône plus épaisse, et trait or posé sur le filet du haut (l'or à
 * côté du violet, pas dessus). Même graisse pour tous les libellés : la largeur ne change
 * pas d'un onglet à l'autre.
 * Sur iPhone, les deux tiers de la zone de la barre d'accueil sont ajoutés à la
 * hauteur des onglets : icônes et libellés restent centrés sans toucher la barre.
 */
export function TabBar() {
  const { pathname } = useLocation();
  return (
    <nav
      aria-label={texts.tabs.navigation}
      className="shrink-0 border-t border-border bg-bg pb-[calc(env(safe-area-inset-bottom)_/_3)]"
    >
      <ul className="mx-auto flex max-w-xl">
        {tabs.map(({ to, label, icon: Icon, end, also }) => {
          const alsoActive = also !== undefined && pathname.startsWith(also);
          return (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    "group relative flex h-[calc(3.5rem_+_env(safe-area-inset-bottom)_*_2_/_3)] flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors duration-100",
                    isActive || alsoActive
                      ? "is-active text-primary"
                      : "text-text-faint hover:text-text",
                  )
                }
              >
                <span
                  aria-hidden
                  className="absolute -top-px left-1/2 h-[3px] w-10 -translate-x-1/2 rounded-b-full bg-transparent transition-colors duration-100 group-[.is-active]:bg-gold"
                />
                <Icon
                  className="size-6 group-[.is-active]:stroke-[2.5]"
                  aria-hidden
                />
                {label}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
