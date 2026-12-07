import type { Article, ID } from "@/domain/model";
import { mergeTypes, slugify } from "@/domain/slug";
import type { ShoppingDatabase } from "./database";

/**
 * Articles créés par l'utilisateur. L'édition complète
 * (fiches article, catégories, rayons) arrive en phase 6.
 */
export interface NewArticle {
  name: string;
  categoryId: ID;
  defaultUnitId: ID;
  icon?: string;
}

export type CreateArticleResult =
  | { kind: "created"; article: Article }
  /** Même slug qu'un article existant (variation d'écriture) : on propose celui-ci. */
  | { kind: "exists"; article: Article };

export async function createArticle(
  database: ShoppingDatabase,
  input: NewArticle,
  now = Date.now(),
): Promise<CreateArticleResult> {
  return database.transaction("rw", database.articles, async () => {
    const slug = slugify(input.name);
    const existing = await database.articles.where("slug").equals(slug).first();
    if (existing?.hidden) {
      // Caché : le créer sous ce nom, c'est le vouloir ; il est ré-affiché.
      await database.articles.update(existing.id, {
        hidden: undefined,
        updatedAt: now,
      });
      return {
        kind: "exists",
        article: { ...existing, hidden: undefined, updatedAt: now },
      };
    }
    if (existing) return { kind: "exists", article: existing };
    const article: Article = {
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
      slug,
      name: input.name.trim(),
      categoryId: input.categoryId,
      defaultUnitId: input.defaultUnitId,
      types: [],
      aliases: [],
      icon: input.icon,
      favorite: false,
      notDuplicateOf: [],
    };
    await database.articles.add(article);
    return { kind: "created", article };
  });
}

/** Nouveau type ajouté à la volée depuis une ligne. */
export async function addArticleType(
  database: ShoppingDatabase,
  articleId: ID,
  type: string,
): Promise<void> {
  await database.transaction("rw", database.articles, async () => {
    const article = await database.articles.get(articleId);
    if (!article) return;
    const types = mergeTypes(article.types, [type]);
    if (types.length === article.types.length) return;
    await database.articles.update(articleId, {
      types,
      updatedAt: Date.now(),
    });
  });
}

/** Change la catégorie d'un article (achat ponctuel gardé dans le catalogue). */
export async function setArticleCategory(
  database: ShoppingDatabase,
  articleId: ID,
  categoryId: ID,
  now = Date.now(),
): Promise<void> {
  await database.articles.update(articleId, { categoryId, updatedAt: now });
}
