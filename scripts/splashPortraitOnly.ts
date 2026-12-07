import { readdir, rm } from "node:fs/promises";

/**
 * Après `pwa-assets-generator` (`npm run icons`) : retire les écrans de lancement en
 * paysage, que le générateur produit toujours ; l'app ne tourne qu'en portrait.
 */
const dir = "public/splash";

for (const name of await readdir(dir)) {
  if (name.includes("-landscape-")) await rm(`${dir}/${name}`);
}
