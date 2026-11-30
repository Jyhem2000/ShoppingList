import type { ByLanguage } from "@/domain/language";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import type { Texts } from "./index";

/**
 * Les textes de toutes les langues, pour les noms donnés par l'app (liste de départ,
 * changement de langue). Importé seulement par des modules chargés à la demande :
 * l'interface ne lit que `texts`.
 */
export const textsByLanguage: ByLanguage<Texts> = { fr, en, es };
