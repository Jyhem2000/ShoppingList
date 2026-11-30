import type { ID, ListItem } from "@/domain/model";
import { texts } from "@/i18n";
import { showToast } from "@/ui/toast";

/**
 * Ajout dans des lignes déjà dans le caddie (courses en cours) : elles restent cochées,
 * on prévient qu'il faut en reprendre, le temps de lire. Renvoie `false` s'il n'y en a
 * pas : l'appelant affiche alors son propre message.
 */
export function warnInCart(
  items: readonly Pick<ListItem, "articleId">[],
  nameOf: (articleId: ID) => string | undefined,
): boolean {
  const names = items.flatMap((item) => nameOf(item.articleId) ?? []);
  if (names.length === 0) return false;
  showToast(texts.list.inCart(names), { tone: "warning", long: true });
  return true;
}
