import { categoryMasked } from "@/domain/hidden";
import type { Article, Category, ID } from "@/domain/model";
import { texts } from "@/i18n";
import { showToast } from "@/ui/toast";

/**
 * Article créé ou rangé dans une catégorie masquée (tous ses autres articles cachés) :
 * lui reste visible, on vient de l'y mettre ; un message le dit. Vrai si le message
 * est affiché (il remplace alors celui de l'appelant).
 */
export function warnIfCategoryMasked(
  categoryId: ID,
  articleId: ID,
  data: {
    articles: readonly Article[];
    categoryById: ReadonlyMap<ID, Category>;
  },
): boolean {
  if (!categoryMasked(categoryId, data.articles, articleId)) return false;
  const name = data.categoryById.get(categoryId)?.name ?? "";
  showToast(texts.manage.article.categoryMasked(name), {
    tone: "info",
    long: true,
  });
  return true;
}
