import { createContext } from "react";

/**
 * Emplacement des barres du bas (`BottomBar`), posé par la coquille de l'app à côté de
 * la zone qui défile, pas dedans. `null` : pas d'emplacement (maquette, tests), la
 * barre reste où elle est rendue.
 */
export const BottomBarSlot = createContext<HTMLElement | null>(null);
