import { updateArticle } from "@/db/articles";
import { db } from "@/db/database";
import type { Article } from "@/domain/model";
import { reportSaveError } from "@/ui/toast";

/**
 * Article caché choisi dans une recherche (barre d'ajout, recherche du catalogue) :
 * le choisir, c'est le vouloir ; il est ré-affiché.
 */
export function revealIfHidden(article: Pick<Article, "id" | "hidden">): void {
  if (!article.hidden) return;
  void updateArticle(db, article.id, { hidden: undefined }).catch(
    reportSaveError,
  );
}
