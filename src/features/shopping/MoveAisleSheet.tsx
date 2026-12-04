import { Plus } from "lucide-react";
import { useState } from "react";
import { db } from "@/db/database";
import {
  moveArticle,
  moveArticleToNewAisle,
  type MoveScope,
} from "@/db/sessions";
import type { Aisle, Article, ID, ShoppingSession } from "@/domain/model";
import {
  isFreshEmptyAisle,
  isUntitledAisle,
  sortAisles,
} from "@/domain/stores";
import { aisleText } from "@/common/format";
import type { ListData } from "@/common/useListData";
import { texts } from "@/i18n";
import { Sheet } from "@/ui/Sheet";
import { reportSaveError, showToast } from "@/ui/toast";
import { RowButton } from "@/ui/RowButton";
const t = texts.shopping.move;

/**
 * Changer un article de rayon dans ce magasin, en deux étapes :
 * le rayon (un nouveau rayon là où l'on est, puis celui où l'on est, ceux où l'on
 * trouve sa catégorie, puis les autres), puis « seulement cet article » ou « toute la
 * catégorie », avec retour possible.
 * `currentAisleId` : rayon actuel de l'article ; `hereAisleId` : rayon de la dernière
 * coche ; `placingId` : rayon en cours, après lequel s'ouvre un nouveau rayon.
 */
export function MoveAisleSheet({
  data,
  article,
  currentAisleId,
  hereAisleId,
  placingId,
  session,
  onMoved,
  onClose,
}: {
  data: ListData;
  article: Article;
  currentAisleId: ID | undefined;
  hereAisleId?: ID;
  placingId?: ID;
  session: Pick<ShoppingSession, "id" | "storeId" | "startedAt">;
  /** Appelé une fois l'article rangé (pour le cocher dans ce rayon, par exemple). */
  onMoved?: (aisleId: ID) => void;
  onClose: () => void;
}) {
  // Le rayon choisi, ou `"new"` : un nouveau rayon, ouvert au moment de ranger.
  const [target, setTarget] = useState<Aisle | "new">();
  const storeId = data.store?.id;
  const category = data.categoryById.get(article.categoryId);
  // « À placer » n'est pas un vrai rayon : on n'y range rien à la main.
  const sorted = sortAisles(data.aisles).filter((aisle) => !aisle.isUnsorted);
  const textOf = (aisle: Aisle) =>
    aisleText(aisle, data.categoryById, data.categoryWeights);
  const hasCategory = (aisle: Aisle) =>
    aisle.categories.some((c) => c.categoryId === article.categoryId);
  const here =
    hereAisleId !== currentAisleId
      ? sorted.find((aisle) => aisle.id === hereAisleId)
      : undefined;
  const rest = sorted.filter((aisle) => aisle.id !== here?.id);
  const withCategory = rest.filter(hasCategory);
  const others = rest.filter((aisle) => !hasCategory(aisle));

  const placing = sorted.find((aisle) => aisle.id === placingId);
  // Même règle que `openNextAisle` : le rayon en cours, vide et ouvert pendant ces
  // courses, sert tel quel ; sinon le nouveau rayon s'ouvre juste après lui.
  const reused =
    placing !== undefined &&
    isFreshEmptyAisle(
      placing,
      session,
      new Set(
        data.overrides
          .filter((o) => o.storeId === session.storeId)
          .map((o) => o.aisleId),
      ),
    );
  const newDetail = !placing
    ? t.newAisleHead
    : reused
      ? t.newAisleHere
      : isUntitledAisle(placing)
        ? t.newAisleAfterCurrent
        : t.newAisleAfter(textOf(placing).title);
  const intoTarget = (aisle: Aisle | "new") =>
    aisle === "new" ? t.newAisleInto : textOf(aisle).into;

  const moveToNew = (scope: MoveScope) => {
    void moveArticleToNewAisle(db, {
      session,
      article,
      currentId: placingId,
      scope,
    }).then((aisle) => {
      // Rangé avec toute sa catégorie, le rayon en prend déjà le titre.
      const label = isUntitledAisle(aisle)
        ? texts.aisles.newAisle
        : textOf(aisle).label;
      showToast(t.done(article.name, label), { tone: "success" });
      onMoved?.(aisle.id);
    }, reportSaveError);
    onClose();
  };

  const move = (aisle: Aisle | "new", scope: MoveScope) => {
    if (aisle === "new") {
      moveToNew(scope);
      return;
    }
    if (!storeId) return;
    void moveArticle(db, {
      storeId,
      article,
      aisleId: aisle.id,
      scope,
      sessionId: session.id,
    }).then(() => {
      showToast(t.done(article.name, textOf(aisle).label), {
        tone: "success",
      });
    }, reportSaveError);
    onMoved?.(aisle.id);
    onClose();
  };

  const pick = (aisle: Aisle | "new") => {
    if (aisle !== "new" && aisle.id === currentAisleId) {
      onMoved?.(aisle.id);
      onClose();
      return;
    }
    // Catégorie système (« Autres », « Achats ponctuels ») : l'article seul.
    if (category?.isSystem) move(aisle, "article");
    else setTarget(aisle);
  };

  const row = (aisle: Aisle) => {
    const isCurrent = aisle.id === currentAisleId;
    const text = textOf(aisle);
    return (
      <li key={aisle.id}>
        <RowButton
          inset="sheet"
          group={aisle}
          title={text.label}
          detail={text.contents ?? text.description}
          trailing={
            isCurrent && (
              <span className="shrink-0 text-sm text-muted-foreground">
                {t.current}
              </span>
            )
          }
          onClick={() => {
            pick(aisle);
          }}
        />
      </li>
    );
  };

  const option = (scope: MoveScope, label: string, hint: string) =>
    target && (
      <button
        type="button"
        onClick={() => {
          move(target, scope);
        }}
        className="flex min-h-16 w-full flex-col justify-center rounded-2xl border-[1.5px] border-primary px-4 py-3 text-left hover:bg-primary/10 active:bg-primary/20"
      >
        <span className="font-bold text-primary">{label}</span>
        <span className="text-sm text-muted-foreground">{hint}</span>
      </button>
    );
  const section = (title: string, aisles: Aisle[]) =>
    aisles.length > 0 && (
      <>
        <p className="px-2 pb-1 text-sm font-semibold text-muted-foreground">
          {title}
        </p>
        <ul className="mb-3">{aisles.map(row)}</ul>
      </>
    );

  return (
    <Sheet
      autoFocus={false}
      onClose={() => {
        onClose();
      }}
      onBack={
        target
          ? () => {
              setTarget(undefined);
            }
          : undefined
      }
      title={target ? t.scopeTitle(intoTarget(target)) : t.title(article.name)}
      description={target ? t.scopeText(intoTarget(target)) : t.text}
    >
      {target ? (
        <div className="flex flex-col gap-3">
          {option(
            "article",
            t.onlyArticle(article.name),
            t.onlyArticleHint(category?.name ?? ""),
          )}
          {option(
            "category",
            t.wholeCategory(category?.name ?? ""),
            t.wholeCategoryHint(intoTarget(target)),
          )}
        </div>
      ) : (
        <div className="-mx-2">
          <ul className="mb-3">
            <li>
              <RowButton
                inset="sheet"
                icon={
                  <Plus
                    className="size-5 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                }
                title={t.newAisle}
                detail={newDetail}
                onClick={() => {
                  pick("new");
                }}
              />
            </li>
          </ul>
          {here && section(t.hereSection, [here])}
          {section(t.withCategory, withCategory)}
          {section(withCategory.length || here ? t.others : t.all, others)}
        </div>
      )}
    </Sheet>
  );
}
