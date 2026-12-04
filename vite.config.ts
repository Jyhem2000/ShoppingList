import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { iconSvg } from "./scripts/iconSvg.ts";

/** Informations de version injectées dans l'app. */
const pkg = JSON.parse(
  readFileSync(new URL("./package.json", import.meta.url), "utf8"),
) as {
  version: string;
};

function gitCommit(): string {
  // Cloudflare Pages fournit le commit construit ; en local, on le lit dans git.
  const sha = process.env.CF_PAGES_COMMIT_SHA;
  if (sha) return sha.slice(0, 7);
  try {
    return execSync("git rev-parse --short HEAD", {
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
  } catch {
    return "local";
  }
}

/**
 * Canal de déploiement, déduit de la branche construite par Cloudflare :
 * `main` → production, `dev` → préproduction, autre branche → aperçu ; en local → dev.
 */
function channel(): string {
  if (process.env.APP_CHANNEL) return process.env.APP_CHANNEL;
  const branch = process.env.CF_PAGES_BRANCH;
  if (!branch) return "dev";
  if (branch === "main") return "production";
  if (branch === "dev") return "preprod";
  return "preview";
}

const buildInfo = {
  version: pkg.version,
  commit: gitCommit(),
  channel: channel(),
  buildDate: new Date().toISOString(),
};

/**
 * Nom de l'app installée : « ShoppingList DEV » hors production, pour distinguer
 * les deux apps installées côte à côte sur le téléphone.
 */
const appName =
  buildInfo.channel === "production" ? "ShoppingList" : "ShoppingList DEV";

function appNameInHtml(): Plugin {
  return {
    name: "shoppinglist-app-name",
    transformIndexHtml: (html) => html.replaceAll("%APP_NAME%", appName),
  };
}

/** Publie `version.json` (non mis en cache) pour annoncer le numéro d'une nouvelle version. */
function versionFile(): Plugin {
  return {
    name: "shoppinglist-version-file",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "version.json",
        source: JSON.stringify(buildInfo, null, 2),
      });
    },
  };
}

/**
 * `src/main.tsx` lit la langue dans la base avant de charger le reste de l'app
 * (`src/app/start.tsx`) : ses fichiers sont annoncés dans la page (`modulepreload`), pour
 * que le navigateur les lise pendant l'ouverture de la base plutôt qu'après.
 */
function preloadStart(): Plugin {
  return {
    name: "shoppinglist-preload-start",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(_html, { bundle }) {
        if (!bundle) return;
        const chunks = Object.values(bundle).filter(
          (output) => output.type === "chunk",
        );
        const start = chunks.find((chunk) =>
          chunk.facadeModuleId
            ?.replaceAll("\\", "/")
            .endsWith("/app/start.tsx"),
        );
        if (!start) throw new Error("Fichier de démarrage introuvable");
        const files = new Set<string>();
        const visit = (fileName: string) => {
          if (files.has(fileName)) return;
          files.add(fileName);
          for (const imported of chunks.find((c) => c.fileName === fileName)
            ?.imports ?? [])
            visit(imported);
        };
        visit(start.fileName);
        // Déjà dans la page : le point d'entrée et ce qu'il importe.
        for (const entry of chunks.filter((chunk) => chunk.isEntry)) {
          files.delete(entry.fileName);
          for (const imported of entry.imports) files.delete(imported);
        }
        return [...files].map((file) => ({
          tag: "link",
          attrs: { rel: "modulepreload", crossorigin: true, href: `/${file}` },
          injectTo: "head" as const,
        }));
      },
    },
  };
}

/**
 * Publie `licences.json` (écran Réglages → À propos → Licences) : chaque bibliothèque réellement
 * incluse dans l'app, avec sa version, sa licence et son texte (exigence des licences MIT, ISC,
 * OFL…). Les paquets au texte identique (les 18 de Radix…) forment un seul groupe, texte écrit
 * une fois ; un paquet sans fichier de licence rejoint le groupe de son auteur.
 * Généré à chaque build : aucune liste à tenir à jour à la main.
 */
interface LicenceGroup {
  title: string;
  license?: string;
  authors: string[];
  packages: { name: string; version: string }[];
  text: string;
}

/**
 * Titre d'un groupe de licences : le paquet seul, la portée commune (« @radix-ui »), le
 * début commun (« prosemirror », « motion »), sinon le premier paquet et le nombre des
 * autres (« react +3 »).
 */
function groupTitle(names: readonly string[]): string {
  const [first = ""] = names;
  if (names.length === 1) return first;
  const scope = first.startsWith("@") ? first.split("/")[0] : undefined;
  if (scope && names.every((name) => name.startsWith(`${scope}/`)))
    return scope;
  const base = first.split("-")[0] ?? first;
  if (names.every((name) => name === base || name.startsWith(`${base}-`)))
    return base;
  return `${first} +${names.length - 1}`;
}

function licencesFile(): Plugin {
  /** Inclus via le CSS ou le service worker, donc absents des modules JavaScript. */
  const extraPackages = ["@fontsource-variable/figtree", "workbox-window"];

  const packageRoot = (id: string): string | null => {
    const file = id.replaceAll("\\", "/");
    const index = file.lastIndexOf("/node_modules/");
    if (index === -1) return null;
    const rest = file.slice(index + "/node_modules/".length).split("/");
    const [scope, pkg] = rest;
    const name = scope?.startsWith("@") && pkg ? `${scope}/${pkg}` : scope;
    return name ? join(file.slice(0, index), "node_modules", name) : null;
  };

  return {
    name: "shoppinglist-licences-file",
    apply: "build",
    generateBundle(_options, bundle) {
      const roots = new Set<string>();
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== "chunk") continue;
        for (const id of chunk.moduleIds) {
          const root = packageRoot(id.replace(/^\0/, ""));
          if (root) roots.add(root);
        }
      }
      for (const name of extraPackages)
        roots.add(join(process.cwd(), "node_modules", name));

      const entries = [...roots]
        .filter((root) => existsSync(join(root, "package.json")))
        .map((root) => {
          const meta = JSON.parse(
            readFileSync(join(root, "package.json"), "utf8"),
          ) as {
            name: string;
            version: string;
            license?: string;
            author?: string | { name?: string };
          };
          const licenceFile = readdirSync(root).find((file) =>
            /^(licen[cs]e|copying)/i.test(file),
          );
          const text = licenceFile
            ? readFileSync(join(root, licenceFile), "utf8").trim()
            : "";
          const author =
            typeof meta.author === "string" ? meta.author : meta.author?.name;
          return {
            name: meta.name,
            version: meta.version,
            license: meta.license,
            author: author?.replace(/s*[<(].*$/, "").trim(),
            text,
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name));

      const unique = entries.filter(
        (entry, i) => entries.findIndex((e) => e.name === entry.name) === i,
      );
      const groups: LicenceGroup[] = [];
      for (const entry of unique.filter((e) => e.text)) {
        const package_ = { name: entry.name, version: entry.version };
        const same = groups.find((g) => g.text === entry.text);
        if (same) same.packages.push(package_);
        else
          groups.push({
            title: "",
            license: entry.license,
            authors: [],
            packages: [package_],
            text: entry.text,
          });
        const group = same ?? groups.at(-1);
        if (entry.author && !group?.authors.includes(entry.author))
          group?.authors.push(entry.author);
      }
      for (const entry of unique.filter((e) => !e.text)) {
        const package_ = { name: entry.name, version: entry.version };
        const group = groups.find(
          (g) =>
            g.license === entry.license &&
            entry.author !== undefined &&
            g.authors.includes(entry.author),
        );
        if (group) group.packages.push(package_);
        else
          groups.push({
            title: "",
            license: entry.license,
            authors: [],
            packages: [package_],
            text: "",
          });
      }
      for (const group of groups) {
        group.packages.sort((a, b) => a.name.localeCompare(b.name));
        group.title = groupTitle(group.packages.map((p) => p.name));
      }
      groups.sort((a, b) => a.title.localeCompare(b.title));
      // Ressources hors npm : les sons (Kenney Interface Sounds, CC0).
      groups.push({
        title: "Kenney Interface Sounds (sons)",
        license: "CC0-1.0",
        authors: [],
        packages: [{ name: "Kenney Interface Sounds", version: "1.0" }],
        text: readFileSync("public/sounds/LICENSE-kenney.txt", "utf8").trim(),
      });
      this.emitFile({
        type: "asset",
        fileName: "licences.json",
        source: JSON.stringify(
          groups.map(({ title, license, packages, text }) => ({
            title,
            license,
            packages,
            text,
          })),
        ),
      });
    },
  };
}

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  define: {
    __APP_VERSION__: JSON.stringify(buildInfo.version),
    __APP_COMMIT__: JSON.stringify(buildInfo.commit),
    __APP_CHANNEL__: JSON.stringify(buildInfo.channel),
    __APP_BUILD_DATE__: JSON.stringify(buildInfo.buildDate),
  },
  plugins: [
    react(),
    tailwindcss(),
    iconSvg(),
    appNameInHtml(),
    preloadStart(),
    versionFile(),
    licencesFile(),
    VitePWA({
      registerType: "prompt",
      injectRegister: false,
      includeAssets: ["favicon.ico", "apple-touch-icon-180x180.png"],
      manifest: {
        id: "/",
        name: appName,
        short_name: appName,
        description:
          "Liste de courses triée par rayon, dans l'ordre de votre magasin.",
        lang: "fr",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        // Écran de lancement Android : le manifeste n'a qu'un jeu de couleurs, celui du
        // thème clair (le logo a le même fond blanc). La barre d'état suit ensuite le thème.
        background_color: "#ffffff",
        theme_color: "#ffffff",
        icons: [
          { src: "pwa-64x64.png", sizes: "64x64", type: "image/png" },
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
          {
            src: "maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // version.json reste hors du cache : il sert à détecter les nouvelles versions.
        globPatterns: [
          "**/*.{js,css,html,svg,png,ico,woff2,mp3,m4a,wav}",
          "licences.json",
        ],
        // Écrans de lancement de l'iPhone : lus par le téléphone à l'installation, pas par l'app.
        globIgnores: ["splash/**"],
        navigateFallback: "index.html",
        cleanupOutdatedCaches: true,
      },
      devOptions: { enabled: false },
    }),
  ],
});
