import { useState } from "react";
import type { Article } from "@/domain/model";
import { useAddToList } from "@/common/useAddToList";
import type { ListData } from "@/common/useListData";
import { QuantitySheet } from "@/common/QuantitySheet";
import { revealIfHidden } from "@/common/revealArticle";

/**
 * Choisir un article du catalogue : absent de la liste, il est ajouté avec
 * sa quantité par défaut ; déjà présent, le réglage de toutes ses lignes s'ouvre au
 * lieu d'ajouter. Un article caché (trouvé par la recherche) est ré-affiché.
 * `sheet` : le panneau de réglage, à afficher par l'appelant.
 */
export function useCatalogPick(data: ListData) {
  const adding = useAddToList(data);
  const [open, setOpen] = useState<string | null>(null);
  const openArticle = open ? data.articleById.get(open) : undefined;
  const inList = (article: Article) =>
    data.items.some((item) => item.articleId === article.id);

  const pick = (article: Article): "added" | "opened" => {
    // Caché, trouvé par la recherche : choisi, il est ré-affiché.
    revealIfHidden(article);
    if (inList(article)) {
      setOpen(article.id);
      return "opened";
    }
    void adding.pick(article);
    return "added";
  };

  const sheet = openArticle && inList(openArticle) && (
    <QuantitySheet
      key={openArticle.id}
      article={openArticle}
      data={data}
      onClose={() => {
        setOpen(null);
      }}
      onAddType={(type) => {
        void adding.pick(openArticle, undefined, [type]);
      }}
    />
  );

  return { pick, sheet };
}
