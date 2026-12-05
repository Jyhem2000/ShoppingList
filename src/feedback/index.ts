/**
 * Point d'entrée unique pour les sons : aucun autre module
 * n'appelle directement Web Audio. Respecte les préférences de l'appareil
 * (Réglages → Préférences → Sons). Les vibrations ont été retirées.
 */
import { getPreferences, type SoundEvent } from "@/app/preferences";
import { playSound, prepareAudio } from "./sounds";

/**
 * À chaque geste, si les sons sont activés : moteur audio démarré et sons prêts
 * (voir `prepareAudio`). Les événements retenus sont ceux que l'iPhone compte
 * comme un geste ; `pointerdown` et `touchstart` n'en font pas partie.
 */
if (typeof document !== "undefined") {
  const prepare = () => {
    if (getPreferences().sounds) prepareAudio();
  };
  for (const type of ["pointerup", "touchend", "click", "keydown"]) {
    document.addEventListener(type, prepare, { capture: true, passive: true });
  }
}

function emit(event: SoundEvent): void {
  const preferences = getPreferences();
  if (preferences.sounds && preferences.soundEvents[event]) playSound(event);
}

export const feedback = {
  add: () => emit("add"),
  check: () => emit("check"),
  aisleDone: () => emit("aisleDone"),
  done: () => emit("done"),
  remove: () => emit("remove"),
  error: () => emit("error"),
};

/** Fait écouter un son (réglages, maquette), même désactivé. */
export function previewSound(event: SoundEvent): void {
  playSound(event);
}

export { canFollowSilentMode, isAudioSupported } from "./sounds";
