import { useSyncExternalStore } from "react";
import { feedback } from "@/feedback";
import { texts } from "@/i18n";

/**
 * Message bref en haut de l'écran, avec une action facultative (« Annuler »).
 * Un seul à la fois : un nouveau message remplace le précédent.
 * Ton : neutre (retrait annulable), réussite, information,
 * attention, erreur.
 */
export type ToastTone = "neutral" | "success" | "info" | "warning" | "error";

export interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
  action?: { label: string; run: () => void };
}

export interface ToastOptions {
  tone?: ToastTone;
  action?: Toast["action"];
  /** Message long, à lire en entier : affiché aussi longtemps qu'avec une action. */
  long?: boolean;
  duration?: number;
}

/**
 * Un message bref : 2,5 s ; un message long (`long`), ou avec une action (« Annuler »),
 * le temps de le lire ou de la toucher : 4 s.
 */
const DURATION_MS = 2500;
const LONG_DURATION_MS = 4000;

let current: Toast | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let nextId = 1;
const listeners = new Set<() => void>();
/** Bulles d'aide affichées : tant qu'il y en a, les messages brefs sont ignorés. */
let holds = 0;

function emit() {
  for (const listener of listeners) listener();
}

export function dismissToast(): void {
  clearTimeout(timer);
  current = null;
  emit();
}

export function showToast(message: string, options: ToastOptions = {}): void {
  const {
    tone = "neutral",
    action,
    long = false,
    duration = action || long ? LONG_DURATION_MS : DURATION_MS,
  } = options;
  // Pendant une bulle d'aide, seul un échec s'affiche : le reste passerait sous le voile.
  if (holds > 0 && tone !== "error") return;
  clearTimeout(timer);
  current = { id: nextId++, message, tone, action };
  // Un refus ou un échec s'entend : son « Action impossible ».
  if (tone === "warning" || tone === "error") feedback.error();
  emit();
  timer = setTimeout(dismissToast, duration);
}

/**
 * Retient les messages brefs tant qu'une bulle d'aide est affichée (et ferme celui qui
 * était là) ; la fonction rendue les libère.
 */
export function holdToasts(): () => void {
  holds += 1;
  if (current && current.tone !== "error") dismissToast();
  return () => {
    holds -= 1;
  };
}

export function useToast(): Toast | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
  );
}

/** Échec d'enregistrement (rare : stockage plein ou refusé) : on le dit. */
export function reportSaveError(): void {
  showToast(texts.list.saveError, { tone: "error" });
}
