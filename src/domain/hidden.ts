import type { Article, ID } from "./model";

/**
 * Articles cachés : seuls les articles se cachent. Une catégorie est dite masquée quand
 * elle a des articles et qu'ils sont tous cachés ; rien n'est stocké sur la catégorie.
 */

/** Les articles visibles (catalogue, recherche). */
export function visibleArticles<A extends Pick<Article, "hidden">>(
  articles: readonly A[],
): A[] {
  return articles.filter((article) => article.hidden !== true);
}

/**
 * La catégorie est masquée : elle a des articles, tous cachés. `except` : un article à
 * ne pas compter (celui qu'on vient de créer ou d'y ranger).
 */
export function categoryMasked(
  categoryId: ID,
  articles: readonly Pick<Article, "id" | "categoryId" | "hidden">[],
  except?: ID,
): boolean {
  const inCategory = articles.filter(
    (article) => article.categoryId === categoryId && article.id !== except,
  );
  return inCategory.length > 0 && inCategory.every((article) => article.hidden);
}
