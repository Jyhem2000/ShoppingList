import { useState } from "react";
import { db } from "@/db/database";
import {
  moveArticle,
  moveArticleToUnplaced,
  type MoveScope,
} from "@/db/sessions";
import type { Aisle, Article, ID, ShoppingSession } from "@/domain/model";
import { sortAisles } from "@/domain/stores";
import { aisleText, exceptionNames } from "@/common/format";
import type { ListData } from "@/common/useListData";
import { texts } from "@/i18n";
import { Sheet } from "@/ui/Sheet";
import { reportSaveError, showToast } from "@/ui/toast";
import { RowButton } from "@/ui/RowButton";
const t = texts.shopping.move;

/** Retour dans « À placer » : l'article sera rangé là où on le cochera. */
const UNPLACED = "unplaced";
type Target = Aisle | typeof UNPLACED;

/**
 * Changer un article de rayon dans ce magasin, en deux étapes :
 * le rayon (« À placer » si l'on ne sait pas encore où il est, puis celui où l'on
 * est, ceux où l'on trouve sa catégorie, puis les autres), puis « seulement cet
 * article » ou « toute la catégorie », avec retour possible. Un déplacement ne crée
 * jamais de rayon et ne change ni l'ordre ni le rayon en cours.
 * `currentAisleId` : rayon actuel de l'article ; `hereAisleId` : rayon de la dernière
 * coche. Un article déjà pris (`taken`) a été pris dans un rayon : pas de « À placer ».
 */
export function MoveAisleSheet({
  data,
  article,
  currentAisleId,
  hereAisleId,
  taken = false,
  session,
  onMoved,
  onClose,
}: {
  data: ListData;
  article: Article;
  currentAisleId: ID | undefined;
  hereAisleId?: ID;
  taken?: boolean;
  session: Pick<ShoppingSession, "id" | "storeId">;
  /**
   * Appelé une fois l'article rangé (pour le cocher dans ce rayon, par exemple) ;
   * `undefined` : revenu dans « À placer ».
   */
  onMoved?: (aisleId: ID | undefined) => void;
  onClose: () => void;
}) {
  const [target, setTarget] = useState<Target>();
  const storeId = data.store?.id;
  const category = data.categoryById.get(article.categoryId);
  const unsorted = data.aisles.find((aisle) => aisle.isUnsorted);
  // « À placer » n'est pas un vrai rayon : il a sa propre ligne, en tête.
  const sorted = sortAisles(data.aisles).filter((aisle) => !aisle.isUnsorted);
  const exceptions = exceptionNames(storeId, data.overrides, data.articleById);
  const textOf = (aisle: Aisle) =>
    aisleText(
      aisle,
      data.categoryById,
      data.categoryWeights,
      exceptions.get(aisle.id),
    );
  const hasCategory = (aisle: Aisle) =>
    aisle.categories.some((c) => c.categoryId === article.categoryId);
  const here =
    hereAisleId !== currentAisleId
      ? sorted.find((aisle) => aisle.id === hereAisleId)
      : undefined;
  const rest = sorted.filter((aisle) => aisle.id !== here?.id);
  const withCategory = rest.filter(hasCategory);
  const others = rest.filter((aisle) => !hasCategory(aisle));

  // Déjà dans « À placer » : rien à y remettre.
  const canUnplace =
    !taken && unsorted !== undefined && currentAisleId !== unsorted.id;
  const intoTarget = (aisle: Target) =>
    aisle === UNPLACED ? texts.aisles.intoUnplaced : textOf(aisle).into;

  const unplace = (scope: MoveScope) => {
    if (!storeId) return;
    void moveArticleToUnplaced(db, { storeId, article, scope }).then(() => {
      showToast(t.done(article.name, texts.aisles.unplaced), {
        tone: "success",
      });
      onMoved?.(undefined);
    }, reportSaveError);
    onClose();
  };

  const move = (aisle: Target, scope: MoveScope) => {
    if (aisle === UNPLACED) {
      unplace(scope);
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

  const pick = (aisle: Target) => {
    if (aisle !== UNPLACED && aisle.id === currentAisleId) {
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
      description={
        target === UNPLACED
          ? t.unplacedScopeText
          : target
            ? t.scopeText(intoTarget(target))
            : t.text
      }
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
          {canUnplace && (
            <ul className="mb-3">
              <li>
                <RowButton
                  inset="sheet"
                  group={unsorted}
                  title={texts.aisles.unplaced}
                  detail={t.unplacedHint}
                  onClick={() => {
                    pick(UNPLACED);
                  }}
                />
              </li>
            </ul>
          )}
          {here && section(t.hereSection, [here])}
          {section(t.withCategory, withCategory)}
          {section(withCategory.length || here ? t.others : t.all, others)}
        </div>
      )}
    </Sheet>
  );
}
