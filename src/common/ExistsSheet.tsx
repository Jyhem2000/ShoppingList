import { db } from "@/db/database";
import { updateItem } from "@/db/lists";
import { formatQuantity, mergeQuantity } from "@/domain/quantity";
import { feedback } from "@/feedback";
import { texts } from "@/i18n";
import { otherTypes } from "@/domain/lines";
import { Button } from "@/ui/button";
import { OtherTypes } from "@/ui/OtherTypes";
import { pulse } from "@/ui/pulse";
import { Sheet } from "@/ui/Sheet";
import { lineQuantity } from "./format";
import type { PendingAdd } from "./useAddToList";
import type { ListData } from "./useListData";
import { addQuantityNote } from "@/domain/listMerge";
import { warnInCart } from "./inCartToast";

const t = texts.list.exists;

/**
 * Article déjà dans la liste : rien n'est modifié d'office. « Ne rien
 * faire » est le choix par défaut (Entrée ou fermer). « Une autre sorte » ajoute une
 * ligne à part pour un type de l'article.
 */
export function ExistsSheet({
  pending,
  data,
  onDone,
  onAddType,
}: {
  pending: Extract<PendingAdd, { kind: "exists" }>;
  data: ListData;
  onDone: () => void;
  onAddType: (type: string) => void;
}) {
  const { item, article, amount } = pending;
  const existingUnit = data.unitById.get(item.unitId);
  const merged = existingUnit
    ? mergeQuantity(
        { quantity: item.quantity, unit: existingUnit },
        amount,
        data.units,
      )
    : { kind: "incompatible" as const };
  const existing = lineQuantity(item, data.unitById, "long");
  // Quel que soit le choix, la ligne existante se montre.
  const done = () => {
    pulse(item.id);
    onDone();
  };
  const added = formatQuantity(amount.quantity, amount.unit, "long");

  /** `more` : on en ajoute ; une ligne déjà dans le caddie le reste, on prévient. */
  const apply = async (
    changes: Parameters<typeof updateItem>[2],
    more = true,
  ): Promise<void> => {
    await updateItem(db, item.id, changes);
    const warned =
      more &&
      item.status === "checked" &&
      warnInCart([item], () => article.name);
    if (!warned) feedback.add();
    done();
  };

  return (
    <Sheet
      onClose={() => {
        done();
      }}
      title={article.name}
      description={
        merged.kind === "merged"
          ? t.text(existing)
          : t.incompatible(existing, added)
      }
    >
      <div className="flex flex-col gap-2">
        {merged.kind === "merged" ? (
          <Button
            variant="outline"
            onClick={() =>
              void apply({ quantity: merged.quantity, unitId: merged.unit.id })
            }
          >
            {t.add(added)}
          </Button>
        ) : (
          <>
            <Button
              variant="outline"
              onClick={() =>
                void apply(
                  { quantity: amount.quantity, unitId: amount.unit.id },
                  false,
                )
              }
            >
              {t.replace(added)}
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                void apply({
                  note: addQuantityNote(item.note, `+ ${added}`),
                })
              }
            >
              {t.asNote}
            </Button>
          </>
        )}
        <Button autoFocus onClick={done}>
          {merged.kind === "merged" ? t.nothing : t.keep}
        </Button>
        <div className="mt-2">
          <OtherTypes
            types={otherTypes(article, data.items)}
            onPick={onAddType}
            label={t.otherType(added)}
          />
        </div>
      </div>
    </Sheet>
  );
}
