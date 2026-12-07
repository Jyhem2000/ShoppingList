import type { Article } from "@/domain/model";
import { ProductIcon } from "@/ui/ProductIcon";

/**
 * Icône d'un article dans une ligne (recherche, suggestions, listes de gestion, bilan) :
 * son dessin, sinon son monogramme gris. 28 px par défaut.
 */
export function ArticleIcon({
  article,
  size = 28,
}: {
  article: Pick<Article, "icon" | "name">;
  size?: number;
}) {
  return <ProductIcon icon={article.icon} label={article.name} size={size} />;
}
