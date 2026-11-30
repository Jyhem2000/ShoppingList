import { db } from "@/db/database";
import {
  languageOf,
  languageOfPhone,
  setAppLanguage,
  type Language,
} from "@/domain/language";
import { loadTexts } from "@/i18n/load";
import { phoneLanguages } from "@/platform/phone";
import "@/styles/index.css";

/**
 * La langue d'abord : les textes de l'interface se lisent au chargement
 * des modules, donc rien ici n'importe de texte, et le reste de l'app n'est chargé
 * qu'une fois la langue posée et ses textes chargés (seulement les siens). Celle des réglages ; au premier lancement (pas encore
 * de réglages), celle du téléphone ; une installation d'avant le choix de la langue
 * reste en français.
 */
const phone = () => languageOfPhone(phoneLanguages());

void db.meta
  .get("settings")
  .then(
    (entry): Language => (entry ? languageOf(entry.value) : phone()),
    // Base inaccessible : le démarrage affichera l'écran d'erreur, dans cette langue.
    phone,
  )
  .then(async (language) => {
    setAppLanguage(language);
    document.documentElement.lang = language;
    await loadTexts(language);
    return import("@/app/start");
  });
