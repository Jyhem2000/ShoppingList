import { readFile } from "node:fs/promises";
import {
  createAppleSplashScreens,
  defaultSplashScreenName,
  defineConfig,
  minimal2023Preset,
} from "@vite-pwa/assets-generator/config";

/**
 * Génère les icônes de l'app à partir de public/logo.svg (`npm run icons`).
 * Le logo a un fond plein (couleur `--bg` du thème clair) : aucune marge transparente, et la
 * marge de l'icône Android (maskable) prend la même couleur que ce fond.
 *
 * Écrans de lancement de l'iPhone (`public/splash/`) : le dessin du logo sur le fond de
 * l'app, clair ou sombre selon le réglage du téléphone (le réglage de l'app n'est pas encore
 * lu à ce moment-là) ; le sombre vient de scripts/logo-dark.svg. Leurs liens sont recopiés
 * dans index.html depuis la sortie de la commande.
 */
const background = "#ffffff";
const darkBackground = "#121214";

export default defineConfig({
  headLinkOptions: { preset: "2023" },
  preset: {
    ...minimal2023Preset,
    transparent: { ...minimal2023Preset.transparent, padding: 0 },
    maskable: {
      ...minimal2023Preset.maskable,
      padding: 0.1,
      resizeOptions: { background },
    },
    apple: {
      ...minimal2023Preset.apple,
      padding: 0,
      resizeOptions: { background },
    },
    appleSplashScreens: createAppleSplashScreens(
      {
        padding: 0.6,
        resizeOptions: { background, fit: "contain" },
        darkResizeOptions: { background: darkBackground, fit: "contain" },
        darkImageResolver: () => readFile("scripts/logo-dark.svg"),
        linkMediaOptions: { log: true, addMediaScreen: true, basePath: "/" },
        name: (landscape, size, dark) =>
          `splash/${defaultSplashScreenName(landscape, size, dark)}`,
      },
      [
        "iPhone 17 Pro Max",
        "iPhone 17 Pro",
        "iPhone Air",
        "iPhone 17",
        "iPhone 16 Pro Max",
        "iPhone 16 Pro",
        "iPhone 16 Plus",
        "iPhone 16",
        "iPhone 16e",
        "iPhone 15 Pro Max",
        "iPhone 15 Pro",
        "iPhone 15 Plus",
        "iPhone 15",
        "iPhone 14 Pro Max",
        "iPhone 14 Pro",
        "iPhone 14 Plus",
        "iPhone 14",
        "iPhone 13 Pro Max",
        "iPhone 13 Pro",
        "iPhone 13",
        "iPhone 13 mini",
        "iPhone 12 Pro Max",
        "iPhone 12 Pro",
        "iPhone 12",
        "iPhone 12 mini",
      ],
    ),
  },
  images: ["public/logo.svg"],
});
