import { useState } from "react";
import { RouterProvider } from "react-router";
import { InstallScreen } from "@/features/settings/InstallScreen";
import { WelcomeScreen } from "@/features/settings/WelcomeScreen";
import {
  currentInstallEnvironment,
  detectInstallContext,
} from "@/platform/install";
import { usePreferences } from "./preferences";
import { UpdateWatcher } from "./pwa/UpdateBanner";
import { router } from "./router";
import { routes } from "./routes";
import { dismissTip } from "./tips";

const SKIP_INSTALL_KEY = "shoppinglist.skipInstall";

function readSkip(): boolean {
  try {
    return localStorage.getItem(SKIP_INSTALL_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Racine : propose d'abord d'installer l'app quand elle est ouverte dans le
 * navigateur, puis l'accueil du premier lancement, puis affiche l'app.
 */
export function App() {
  const [context] = useState(() =>
    detectInstallContext(currentInstallEnvironment()),
  );
  const [skipped, setSkipped] = useState(readSkip);
  // Lien d'une liste partagée : son aperçu d'abord, jamais l'écran
  // d'installation (sur iPhone, il explique comment l'ouvrir dans l'app).
  const [importing] = useState(() =>
    window.location.hash.startsWith("#" + routes.import),
  );

  const { seenTips } = usePreferences();

  const showInstall = context.kind !== "installed" && !skipped && !importing;
  const showWelcome = !seenTips.includes("welcome") && !importing;

  return (
    // Cadre plein écran fixe (dans la page au lancement sur iPhone, voir platform/viewport) :
    // seul le contenu défile (voir Layout).
    <div
      data-app-frame
      className="fixed inset-x-0 top-0 flex h-(--app-height,100dvh) flex-col bg-bg"
    >
      {/* Zone de la barre d'état, opaque : rien ne passe jamais dessous. */}
      <div
        aria-hidden
        className="h-[env(safe-area-inset-top)] shrink-0 bg-bg"
      />
      {/* Toujours monté : enregistre le service worker (le bandeau est dans Layout). */}
      <UpdateWatcher />
      <div className="min-h-0 flex-1">
        {showInstall ? (
          <InstallScreen
            context={context}
            onContinue={() => {
              try {
                localStorage.setItem(SKIP_INSTALL_KEY, "1");
              } catch {
                // Navigation privée : on continue sans mémoriser.
              }
              setSkipped(true);
            }}
          />
        ) : showWelcome ? (
          <WelcomeScreen
            onStart={() => {
              // La visite commence sur la liste, même après « Revoir le tutoriel ».
              void router.navigate(routes.list);
              dismissTip("welcome");
            }}
            onSkip={() => {
              void router.navigate(routes.list);
              dismissTip("welcome", "tour-list");
            }}
          />
        ) : (
          <RouterProvider router={router} />
        )}
      </div>
    </div>
  );
}
