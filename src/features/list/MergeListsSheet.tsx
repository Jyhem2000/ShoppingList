import { useEffect, useState } from "react";
import { db } from "@/db/database";
import { applyListMerge, previewListMerge } from "@/db/lists";
import { lineKey } from "@/domain/lines";
import type { MergeLine } from "@/domain/listMerge";
import type { ID } from "@/domain/model";
import { feedback } from "@/feedback";
import { texts } from "@/i18n";
import { Button } from "@/ui/button";
import { CheckRow, FieldLabel } from "@/ui/form";
import { PreviewRow } from "@/ui/PreviewRow";
import { Sheet } from "@/ui/Sheet";
import { showToast } from "@/ui/toast";
import { lineDetails, lineQuantity } from "@/common/format";
import type { ListData } from "@/common/useListData";
import { warnInCart } from "@/common/inCartToast";
import { ArticleIcon } from "@/ui/ArticleIcon";
import { EmptyHint } from "@/ui/Page";
import { withMember } from "@/domain/collections";
const t = texts.list.merge;

/**
 * Compléter la liste courante avec le contenu d'autres listes :
 * choix des listes, aperçu des lignes (cases à cocher), puis fusion.
 */
export function MergeListsSheet({
  data,
  initialSources = [],
  onClose,
}: {
  data: ListData;
  initialSources?: ID[];
  onClose: () => void;
}) {
  const others = data.lists.filter((list) => list.id !== data.list.id);
  const [sources, setSources] = useState<ID[]>(
    initialSources.filter((id) => id !== data.list.id),
  );
  const [lines, setLines] = useState<MergeLine[]>([]);
  const [excluded, setExcluded] = useState<ReadonlySet<ID>>(new Set());

  useEffect(() => {
    let active = true;
    void previewListMerge(db, data.list.id, sources).then((preview) => {
      if (active) setLines(preview);
    });
    return () => {
      active = false;
    };
  }, [data.list.id, data.items, sources]);

  const chosen = lines.filter((line) => !excluded.has(lineKey(line)));

  return (
    <Sheet
      onClose={() => {
        onClose();
      }}
      title={t.title(data.list.name)}
      description={t.text}
    >
      <div className="flex flex-col gap-4 pb-1">
        <fieldset>
          <FieldLabel as="legend">{t.sources}</FieldLabel>
          {others.map((list) => (
            <CheckRow
              key={list.id}
              className="font-semibold"
              checked={sources.includes(list.id)}
              onCheckedChange={(checked) => {
                setSources((current) =>
                  checked
                    ? [...current, list.id]
                    : current.filter((id) => id !== list.id),
                );
              }}
            >
              {list.name}
            </CheckRow>
          ))}
        </fieldset>

        <fieldset>
          <FieldLabel as="legend">{t.lines}</FieldLabel>
          {sources.length === 0 ? (
            <EmptyHint>{t.nothing}</EmptyHint>
          ) : lines.length === 0 ? (
            <EmptyHint>{t.empty}</EmptyHint>
          ) : (
            lines.map((line) => {
              const article = data.articleById.get(line.articleId);
              if (!article) return null;
              const category = data.categoryById.get(article.categoryId);
              return (
                <PreviewRow
                  key={lineKey(line)}
                  checked={!excluded.has(lineKey(line))}
                  onCheckedChange={(checked) => {
                    setExcluded((current) =>
                      withMember(current, lineKey(line), !checked),
                    );
                  }}
                  icon={<ArticleIcon article={article} category={category} />}
                  title={article.name}
                  detail={
                    (line.kind === "new"
                      ? t.isNew
                      : t.merged(lineQuantity(line, data.unitById))) +
                    (lineDetails(line) ? ` · ${lineDetails(line)}` : "")
                  }
                  quantity={lineQuantity(line, data.unitById)}
                />
              );
            })
          )}
        </fieldset>

        <Button
          disabled={chosen.length === 0}
          onClick={() => {
            void applyListMerge(db, data.list.id, chosen).then((inCart) => {
              if (!warnInCart(inCart, (id) => data.articleById.get(id)?.name)) {
                feedback.add();
                showToast(t.done(chosen.length), { tone: "success" });
              }
              onClose();
            });
          }}
        >
          {t.apply(chosen.length)}
        </Button>
      </div>
    </Sheet>
  );
}
