import { soundEvents, type SoundEvent } from "@/app/preferences";

/**
 * Sons d'interface, joués avec la Web Audio API : fichiers de Kenney
 * Interface Sounds (CC0) dans public/sounds/.
 * Volume volontairement bas : un son léger, jamais plus fort que le reste du téléphone.
 *
 * Sur iPhone, le moteur audio ne démarre que pendant un geste de l'utilisateur.
 * Or la plupart des sons partent après une écriture en base, donc hors du geste :
 * le moteur est démarré et les sons décodés à chaque geste (`prepareAudio`), pour
 * qu'au moment du son il n'y ait plus qu'à le lancer.
 */
type AudioContextCtor = typeof AudioContext;

/** Audio Session API (WebKit, iOS 17+) : absente des types DOM standard. */
type NavigatorWithAudioSession = Navigator & {
  audioSession?: { type: string };
};

/** Volume des sons (0 à 1). */
const RECORDED_VOLUME = 0.3;

/** Un son qui ne peut pas partir dans ce délai arriverait trop tard : on le saute. */
const MAX_DELAY_MS = 300;

let context: AudioContext | null = null;

/**
 * Sons décodés, gardés quand le moteur audio est recréé : un AudioBuffer ne
 * dépend d'aucun moteur. Ils ne sont donc téléchargés et décodés qu'une fois.
 */
const buffers = new Map<SoundEvent, AudioBuffer>();
const loading = new Map<SoundEvent, Promise<AudioBuffer | null>>();

/**
 * Vrai si le navigateur permet de suivre le mode silencieux du téléphone.
 * Sur iPhone, la session audio « ambient » coupe les sons quand le bouton
 * silencieux est activé et ne coupe pas la musique en cours. Rien d'équivalent
 * sur Android : les sons suivent le volume multimédia.
 */
export function canFollowSilentMode(): boolean {
  return typeof navigator !== "undefined" && "audioSession" in navigator;
}

export function isAudioSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    ("AudioContext" in window || "webkitAudioContext" in window)
  );
}

function createContext(): AudioContext | null {
  const session = (navigator as NavigatorWithAudioSession).audioSession;
  if (session) {
    try {
      session.type = "ambient";
    } catch {
      // Sans effet si refusé.
    }
  }
  // Les types DOM supposent AudioContext toujours présent : on vérifie quand même.
  const Ctor: AudioContextCtor | undefined =
    "AudioContext" in window
      ? window.AudioContext
      : (window as { webkitAudioContext?: AudioContextCtor })
          .webkitAudioContext;
  return Ctor ? new Ctor() : null;
}

function closeContext(): void {
  if (!context) return;
  void context.close().catch(() => undefined);
  context = null;
}

/**
 * Le moteur audio, créé si besoin. Sur iPhone, un moteur resté « interrupted »
 * (appel, Siri, arrière-plan) ne repart pas toujours : on le remplace.
 */
function currentContext(): AudioContext | null {
  if (context && (context.state as string) === "interrupted") closeContext();
  if (!context || context.state === "closed") context = createContext();
  return context;
}

/**
 * Sur iPhone, le moteur audio peut rester bloqué après un passage en arrière-plan :
 * les sons ne jouaient plus jusqu'au redémarrage de l'app. On le ferme quand l'app
 * est masquée ; il est recréé au geste suivant. Les sons décodés sont gardés.
 */
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") closeContext();
  });
}

function loadBuffer(
  ctx: AudioContext,
  event: SoundEvent,
): Promise<AudioBuffer | null> {
  const ready = buffers.get(event);
  if (ready) return Promise.resolve(ready);
  let pending = loading.get(event);
  if (!pending) {
    pending = fetch(`${import.meta.env.BASE_URL}sounds/${event}.wav`)
      .then((response) => response.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data))
      .then((decoded) => {
        buffers.set(event, decoded);
        return decoded;
      })
      .catch(() => null)
      .finally(() => {
        // Réessayé au prochain geste en cas d'échec.
        loading.delete(event);
      });
    loading.set(event, pending);
  }
  return pending;
}

/**
 * À appeler pendant un geste (toucher, clic, touche) : démarre le moteur audio,
 * ce que l'iPhone n'accepte qu'à ce moment-là, et prépare tous les sons.
 */
export function prepareAudio(): void {
  if (!isAudioSupported()) return;
  const ctx = currentContext();
  if (!ctx) return;
  if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
  for (const event of soundEvents) {
    if (!buffers.has(event)) void loadBuffer(ctx, event);
  }
}

function start(ctx: AudioContext, buffer: AudioBuffer): void {
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  gain.gain.value = RECORDED_VOLUME;
  source.buffer = buffer;
  source.connect(gain).connect(ctx.destination);
  // Sans heure de départ : aussi tôt que possible.
  source.start();
}

/** Joue le son d'une action. */
export function playSound(event: SoundEvent): void {
  if (!isAudioSupported()) return;
  const ctx = currentContext();
  if (!ctx) return;
  const buffer = buffers.get(event);
  // Cas habituel : moteur démarré et son décodé au geste, il part tout de suite.
  if (ctx.state === "running" && buffer) {
    start(ctx, buffer);
    return;
  }
  // Premier son, ou son appelé pendant le geste : on attend le moteur et le
  // décodage, mais sans jouer en retard (un moteur qui ne repart pas laisserait
  // sinon les sons s'accumuler et sortir d'un coup plus tard).
  const asked = performance.now();
  const running = ctx.state === "running" ? Promise.resolve() : ctx.resume();
  Promise.all([running, loadBuffer(ctx, event)]).then(
    ([, decoded]) => {
      if (
        decoded &&
        context === ctx &&
        ctx.state === "running" &&
        performance.now() - asked <= MAX_DELAY_MS
      ) {
        start(ctx, decoded);
      }
    },
    () => {
      // Moteur inutilisable : il sera recréé au prochain geste.
      if (context === ctx) closeContext();
    },
  );
}
