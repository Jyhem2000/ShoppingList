/// <reference types="vite/client" />

/** Constantes injectées au build par vite.config.ts. */
declare const __APP_VERSION__: string;
declare const __APP_COMMIT__: string;
declare const __APP_CHANNEL__: string;
declare const __APP_BUILD_DATE__: string;

/** Dessin du pack prêt à afficher, sans sa balise `<svg>` (scripts/iconSvg.ts). */
declare module "*.svg?icon" {
  const body: string;
  export default body;
}
