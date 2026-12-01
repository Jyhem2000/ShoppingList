/**
 * Garde l'élément `id` à la même hauteur à l'écran pendant que le contenu au-dessus
 * change de taille (un bloc qui se replie en s'animant, un autre qui s'insère) : le
 * défilement compense, à chaque image, avant qu'elle ne s'affiche. L'élément peut être
 * remplacé entre-temps (il est relu par son id). S'arrête quand on appelle la fonction
 * renvoyée, quand l'utilisateur touche l'écran, ou au bout de `maxMs`.
 */
export function holdInPlace(id: string, maxMs = 2000): () => void {
  const anchor = document.getElementById(id);
  const scroller = anchor && scrollParent(anchor);
  const content = scroller?.firstElementChild;
  if (!anchor || !scroller || !content) return () => undefined;
  const top = anchor.getBoundingClientRect().top;
  // Appelé après la mise en page de chaque image où le contenu change de taille.
  const observer = new ResizeObserver(() => {
    const now = document.getElementById(id)?.getBoundingClientRect().top;
    if (now !== undefined && now !== top) scroller.scrollTop += now - top;
  });
  observer.observe(content);
  const release = () => {
    observer.disconnect();
    clearTimeout(timer);
    scroller.removeEventListener("touchstart", release);
    scroller.removeEventListener("wheel", release);
  };
  const timer = setTimeout(release, maxMs);
  scroller.addEventListener("touchstart", release, { passive: true });
  scroller.addEventListener("wheel", release, { passive: true });
  return release;
}

/** Premier parent qui défile. */
function scrollParent(element: HTMLElement): HTMLElement | null {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY === "auto" || overflowY === "scroll") return node;
  }
  return null;
}
