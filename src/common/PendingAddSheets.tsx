import { CreateArticleSheet } from "./CreateArticleSheet";
import { ExistsSheet } from "./ExistsSheet";
import type { AddToList } from "./useAddToList";
import type { ListData } from "./useListData";

/**
 * Panneau de l'ajout en attente d'une réponse (`useAddToList`), un à la fois :
 * « Déjà dans la liste » ou « Créer … ».
 */
export function PendingAddSheets({
  adding,
  data,
}: {
  adding: AddToList;
  data: ListData;
}) {
  const { pending } = adding;
  if (pending?.kind === "exists")
    return (
      <ExistsSheet
        key={pending.item.id}
        pending={pending}
        data={data}
        onDone={adding.next}
        onAddType={(type) => {
          adding.next();
          void adding.pick(pending.article, pending.entry, [type]);
        }}
      />
    );
  if (pending?.kind === "create")
    return (
      <CreateArticleSheet
        key={pending.entry.text}
        entry={pending.entry}
        data={data}
        onCancel={adding.next}
        onCreated={(article) => {
          const entry = pending.entry;
          adding.next();
          void adding.pick(article, entry);
        }}
      />
    );
  return null;
}
