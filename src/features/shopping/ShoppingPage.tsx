import { ArrowRightLeft, Ban, Check, X } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { routes, shoppingRecapPath } from "@/app/routes";
import { db } from "@/db/database";
import {
  useCurrentList,
  useLatestSession,
  useSessionPurchases,
} from "@/db/hooks";
import {
  checkItem,
  closeSession,
  markUnavailable,
  moveArticle,
  openNextAisle,
  placeAndCheck,
  uncheckItem,
} from "@/db/sessions";
import { groupListByCategory } from "@/domain/categories";
import { DEFAULT_AISLE_STYLE, isFreshEmptyAisle } from "@/domain/stores";
import {
  buildShoppingView,
  checkAction,
  countTodo,
  type ShoppingView,
  sortUnplaced,
} from "@/domain/shopping";
import type {
  Aisle,
  Article,
  ID,
  ListItem,
  ShoppingSession,
} from "@/domain/model";
import { feedback } from "@/feedback";
import { QuantitySheet } from "@/common/QuantitySheet";
import { AddArticleBar } from "@/common/AddArticleBar";
import {
  aisleText,
  catalogOrder,
  categoryFamilyKey,
  exceptionNames,
  joinDetails,
  lineQuantity,
  listLineDetails,
} from "@/common/format";
import { PendingAddSheets } from "@/common/PendingAddSheets";
import { useAddToList } from "@/common/useAddToList";
import { type ListData, useListDataOf } from "@/common/useListData";
import { texts } from "@/i18n";
import { AisleSection, AisleSubgroup } from "@/ui/AisleHeader";
import { Button } from "@/ui/button";
import { CountBadge } from "@/ui/CountBadge";
import { ConfirmActions } from "@/ui/form";
import { ItemRow } from "@/ui/ItemRow";
import { EmptyHint, Loading, PageHeader } from "@/ui/Page";
import { useOnPulse } from "@/ui/pulse";
import { PulseLine } from "@/ui/PulseLine";
import { Sheet } from "@/ui/Sheet";
import { SwipeAction } from "@/ui/SwipeToDelete";
import { HelpTip } from "./HelpTip";
import { NextAisleButton } from "./NextAisleButton";
import { showToast, reportSaveError } from "@/ui/toast";
import { cn } from "@/ui/utils";
import { AddedInStoreSheet } from "./AddedInStoreSheet";
import { MoveAisleSheet } from "./MoveAisleSheet";
import { StaleSessionPrompt } from "@/common/StaleSessionPrompt";
import { useWakeLock } from "@/app/useWakeLock";

const t = texts.shopping;
/** Identifiant du bloc d'un rayon dans la page, pour y faire défiler l'écran. */
const aisleElementId = (id: ID) => `aisle-${id}`;

type Panel =
  | { kind: "added"; itemId: ID; articleId: ID }
  | {
      kind: "move";
      articleId: ID;
      aisleId: ID | undefined;
      /** Ligne à cocher dans le rayon choisi (déjà dans le caddie). */
      checkItemId?: ID;
    }
  | { kind: "finish" }
  | { kind: "quantity"; itemId: ID };

/**
 * Mode courses : grandes lignes par rayon, tap =
 * dans le caddie, glisser = pas pris, appui long = changer de rayon, tap sur la
 * quantité = la changer. Les rayons sont les stations de la ligne de parcours, dans
 * l'ordre du magasin : le rayon terminé se replie et la ligne passée devient violette,
 * le rayon en cours a la grande station or. « À récupérer » puis « À placer » sont en
 * tête, hors de la ligne : ils ne bougent pas quand on coche. ✕ quitte sans clôturer.
 */
export function ShoppingPage() {
  const current = useCurrentList();
  const { lists, list } = current;
  const listId = list?.id;
  const session = useLatestSession(listId);
  const data = useListDataOf(current, session?.storeId);
  const purchases = useSessionPurchases(session?.id);
  const store = data?.store;
  const view = useMemo(
    () =>
      data && store && session && purchases
        ? buildShoppingView({ ...data, store }, session, purchases)
        : undefined,
    [data, store, session, purchases],
  );

  if (lists && !listId) return <Navigate to={routes.list} replace />;
  if (listId && session === null) return <Navigate to={routes.list} replace />;
  // Courses terminées (ici ou depuis la question « Avez-vous terminé… ? ») : le bilan.
  if (session?.status === "closed")
    return <Navigate to={shoppingRecapPath(session.id)} replace />;
  if (!session || !data || !view)
    return <Loading>{texts.list.loading}</Loading>;
  return <Shopping session={session} data={data} view={view} />;
}

/** Clés des blocs repliables qui ne sont pas des rayons. */
const UNPLACED = "unplaced";
const PICK_UP = "pick-up";
const UNPLACED_ELEMENT = aisleElementId(UNPLACED);

function Shopping({
  session,
  data,
  view,
}: {
  session: ShoppingSession;
  data: ListData;
  view: ShoppingView;
}) {
  useWakeLock();
  const navigate = useNavigate();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [expanded, setExpanded] = useState<ReadonlyMap<ID, boolean>>(new Map());
  /** Déplie (ou replie) un bloc : rayon, « À récupérer » ou « À placer ». */
  const setOpen = (key: string, open: boolean) => {
    setExpanded((current) => new Map(current).set(key, open));
  };

  // Une ligne qui doit se montrer (article déjà dans la liste) : son bloc se déplie.
  useOnPulse((id) => {
    if (view.unplaced.some((i) => i.id === id)) setOpen(UNPLACED, true);
    else if (view.pickUp.some((i) => i.id === id)) setOpen(PICK_UP, true);
    else {
      const aisle = view.aisleOf.get(id);
      if (aisle) setOpen(aisle.id, true);
    }
  });
  /**
   * « Changer de rayon » : le rayon fini se replie et le nouveau s'insère après lui,
   * sous « À placer », dont l'en-tête dit où iront les articles suivants. L'écran ne
   * défile pas : rien ne bouge au-dessus de « À placer ».
   */
  const nextAisle = async (): Promise<boolean> => {
    const before = view.placing?.id;
    try {
      const aisle = await openNextAisle(db, session, before);
      if (aisle.id !== before) feedback.add();
      // Ouvert tant qu'il est en cours, replié une fois fini (même replié à la main).
      setExpanded((current) => {
        const next = new Map(current);
        next.delete(aisle.id);
        return next;
      });
      return aisle.id !== before;
    } catch {
      reportSaveError();
    }
    return false;
  };
  // Rayon en cours neuf et encore vide : « Changer de rayon » n'a rien à ouvrir.
  const placingEmpty = useMemo(
    () =>
      view.placing !== undefined &&
      isFreshEmptyAisle(
        view.placing,
        session,
        new Set(data.overrides.map((o) => o.aisleId)),
      ),
    [view.placing, session, data.overrides],
  );
  const exceptions = useMemo(
    () => exceptionNames(data.store?.id, data.overrides, data.articleById),
    [data.store?.id, data.overrides, data.articleById],
  );
  const textOf = (aisle: Aisle) =>
    aisleText(
      aisle,
      data.categoryById,
      data.categoryWeights,
      exceptions.get(aisle.id),
    );
  const close = () => {
    setPanel(null);
  };
  const onAdded = useCallback((item: ListItem, article: Article) => {
    setPanel({ kind: "added", itemId: item.id, articleId: article.id });
  }, []);
  const adding = useAddToList(data, onAdded);

  /** Cocher un article de « À placer » : il est rangé dans le rayon en cours. */
  const place = (item: ListItem) => {
    const article = data.articleById.get(item.articleId);
    if (!article) return;
    void placeAndCheck(db, session, item, article, view.placing?.id).then(
      () => {
        feedback.check();
      },
      reportSaveError,
    );
  };

  /** Cocher, dans son rayon ou dans celui où l'article a été pris (`aisleId`). */
  const check = (item: ListItem, aisleId?: ID) => {
    const action = checkAction(view, item, aisleId);
    if (action?.kind === "place") place(item);
    if (action?.kind !== "check") return;
    void checkItem(db, session, item, action.aisleId).then(() => {
      if (action.lastOfAisle) feedback.aisleDone();
      else feedback.check();
    }, reportSaveError);
  };

  const tap = (item: ListItem) => {
    if (item.status === "todo") check(item);
    else void uncheckItem(db, session.id, item).catch(reportSaveError);
  };

  const unavailable = (item: ListItem) => {
    const previous = item.status;
    const name = data.articleById.get(item.articleId)?.name ?? "";
    void markUnavailable(db, session.id, item).then((takenIn) => {
      showToast(t.unavailableToast(name), {
        action: {
          label: texts.list.undo,
          run: () => {
            // Recochée dans le rayon où elle avait été prise.
            if (previous === "checked") check(item, takenIn);
            else void uncheckItem(db, session.id, item);
          },
        },
      });
    }, reportSaveError);
  };

  /** Ligne d'un article ; `tip` : cible d'une bulle d'aide. */
  const row = (item: ListItem, tip?: string) => {
    const article = data.articleById.get(item.articleId);
    if (!article) return null;
    const isUnavailable = item.status === "unavailable";
    const quantity = lineQuantity(item, data.unitById);
    const line = (
      <ItemRow
        shopping
        label={article.name}
        icon={article.icon}
        details={joinDetails(
          isUnavailable && t.unavailable,
          listLineDetails(item, article),
        )}
        quantity={quantity}
        checked={item.status === "checked"}
        unavailable={isUnavailable}
        onClick={() => {
          tap(item);
        }}
        onLongPress={() => {
          setPanel({
            kind: "move",
            articleId: article.id,
            aisleId: view.aisleOf.get(item.id)?.id,
          });
        }}
        quantityLabel={quantity && t.changeQuantity(article.name, quantity)}
        onQuantityClick={() => {
          setPanel({ kind: "quantity", itemId: item.id });
        }}
      />
    );
    return (
      <motion.div
        key={item.id}
        data-tip={tip}
        layout="position"
        transition={{ duration: 0.25 }}
      >
        <PulseLine id={item.id}>
          {isUnavailable ? (
            line
          ) : (
            <SwipeAction
              label={`${article.name} — ${t.swipeHint}`}
              icon={<Ban />}
              className="bg-warning/15 text-warning"
              onSwipe={() => {
                unavailable(item);
              }}
            >
              {line}
            </SwipeAction>
          )}
        </PulseLine>
      </motion.div>
    );
  };

  // « À placer » : rangé par catégorie, un intertitre par catégorie pour s'y
  // retrouver, les voisines du rayon en cours d'abord ; dans une catégorie, l'ordre
  // habituel des lignes.
  const unplacedGroups = sortUnplaced(
    groupListByCategory(
      view.unplaced,
      data.articleById,
      data.categories,
      catalogOrder,
    ),
    view.placing,
    session,
    (id) => categoryFamilyKey(data.categoryById.get(id)),
  );
  // Où va ce qu'on coche : le rayon en cours ; sans lui, un rayon qui s'ouvrira en tête
  // du magasin (le premier, s'il n'en a pas encore).
  const placingText = view.placing && textOf(view.placing);
  const placingInto = placingText
    ? placingText.untitled
      ? t.placeIntoNew
      : t.placeInto(placingText.into)
    : data.aisles.some((aisle) => !aisle.isUnsorted)
      ? t.placeIntoHead
      : t.placeIntoFirst;
  const toPlace = countTodo(view.unplaced);
  const firstUnplaced = unplacedGroups[0]?.items[0]?.id;
  // Premier article encore à prendre d'un rayon enregistré (dès la 2ᵉ course), même
  // après un rayon en cours où tout est coché : la bulle qui apprend à corriger un
  // article mal rangé le montre.
  const firstPlaced = view.groups
    .flatMap(({ done, items }) => (done ? [] : items))
    .find((item) => item.status === "todo")?.id;
  const unplacedOpen = expanded.get(UNPLACED) ?? true;
  const pickUpOpen = expanded.get(PICK_UP) ?? true;
  const unplacedBlock = unplacedGroups.length > 0 && (
    <AisleSection
      id={UNPLACED_ELEMENT}
      label={texts.aisles.unplaced}
      description={placingInto}
      icon={DEFAULT_AISLE_STYLE.icon}
      color={DEFAULT_AISLE_STYLE.color}
      count={toPlace}
      expanded={unplacedOpen}
      grouped
      onToggle={() => {
        setOpen(UNPLACED, !unplacedOpen);
      }}
    >
      {unplacedGroups.map(({ category, items }) => (
        <AisleSubgroup
          key={category.id}
          label={category.name}
          icon={category.icon}
        >
          {items.map((item) =>
            row(item, item.id === firstUnplaced ? "first-unplaced" : undefined),
          )}
        </AisleSubgroup>
      ))}
    </AisleSection>
  );

  const remaining = countTodo(data.items);
  const { checked, total } = view.progress;
  // Tout est dans le caddie : « Terminer » devient le bouton principal et termine sans
  // demander (plus rien à prendre).
  const allTaken = remaining === 0 && total > 0;
  const finish = () => {
    void closeSession(db, session.id).then(() => {
      feedback.done();
      void navigate(shoppingRecapPath(session.id), { replace: true });
    }, reportSaveError);
  };
  const added =
    panel?.kind === "added"
      ? {
          item: data.items.find((item) => item.id === panel.itemId),
          article: data.articleById.get(panel.articleId),
        }
      : undefined;
  const moving =
    panel?.kind === "move" ? data.articleById.get(panel.articleId) : undefined;
  const quantityItem =
    panel?.kind === "quantity"
      ? data.items.find((item) => item.id === panel.itemId)
      : undefined;
  const quantityArticle =
    quantityItem && data.articleById.get(quantityItem.articleId);

  return (
    <>
      <PageHeader
        tight
        title={data.store?.name ?? ""}
        leading={
          <Button
            variant="icon"
            size="icon"
            aria-label={t.quit}
            onClick={() => {
              void navigate(routes.list);
            }}
          >
            <X className="size-6" aria-hidden />
          </Button>
        }
        action={
          <>
            {/* « 3/7 » à l'écran, une phrase entière pour le lecteur d'écran. */}
            <CountBadge
              data-testid="shopping-progress"
              aria-hidden
              className="px-3 text-lg"
            >
              {t.progress(checked, total)}
            </CountBadge>
            <span className="sr-only">{t.progressLabel(checked, total)}</span>
          </>
        }
      />

      {/* « À récupérer » et « À placer », hors de la ligne : chacun seul dans son bloc. */}
      {view.pickUp.length > 0 && (
        <div className="px-3">
          <AisleSection
            label={t.pickUp}
            icon="rotate-ccw"
            color="ambre"
            count={view.pickUp.length}
            expanded={pickUpOpen}
            onToggle={() => {
              setOpen(PICK_UP, !pickUpOpen);
            }}
          >
            {view.pickUp.map((item) => row(item))}
          </AisleSection>
        </div>
      )}
      {unplacedBlock && <div className="px-3">{unplacedBlock}</div>}
      {/* La ligne de parcours : seuls les arrêts sont enfants de ce bloc. */}
      <div className="flex flex-col px-3">
        {view.groups.map(({ aisle, items, done, reached, passed }) => {
          const open = expanded.get(aisle.id) ?? !done;
          const text = textOf(aisle);
          const taken = items.filter((item) => item.status === "checked");
          return (
            <AisleSection
              key={aisle.id}
              label={text.title}
              description={text.description}
              icon={aisle.icon}
              color={aisle.color}
              count={countTodo(items)}
              note={done ? t.taken(taken.length) : undefined}
              expanded={open}
              done={done}
              id={aisleElementId(aisle.id)}
              current={aisle.id === view.placing?.id}
              reached={reached}
              passed={passed}
              currentLabel={t.current}
              kicker={text.kicker}
              onToggle={() => {
                setOpen(aisle.id, !open);
              }}
            >
              {items.length > 0 ? (
                items.map((item) =>
                  row(
                    item,
                    item.id === firstPlaced ? "first-placed" : undefined,
                  ),
                )
              ) : (
                <EmptyHint inset justify>
                  {t.emptyAisle}
                </EmptyHint>
              )}
            </AisleSection>
          );
        })}
      </div>
      {allTaken && (
        <p className="flex items-center justify-center gap-2 py-4 text-lg font-bold text-success">
          <Check className="size-6" aria-hidden />
          {t.allDone}
        </p>
      )}
      {/* Place pour la barre d'ajout flottante, et « Changer de rayon » au-dessus. */}
      <div aria-hidden className={toPlace > 0 ? "h-40" : "h-24"} />

      <AddArticleBar
        data={data}
        placeholder={t.addPlaceholder}
        onSubmit={(text) => void adding.submit(text)}
        onPick={(article, entry, types) =>
          void adding.pick(article, entry, types)
        }
        onCreate={adding.create}
        above={
          toPlace > 0 && (
            <NextAisleButton
              aisleId={view.placing?.id}
              empty={placingEmpty}
              onNext={nextAisle}
            />
          )
        }
        trailing={
          // Hauteur du champ d'ajout ; secondaire : fond opaque, même au survol et à
          // l'appui.
          <Button
            variant={allTaken ? "default" : "outline"}
            className={cn(
              "h-auto self-stretch px-4",
              !allTaken && "bg-bg hover:bg-surface active:bg-raised",
            )}
            aria-label={t.finishLong}
            onClick={() => {
              if (allTaken) finish();
              else setPanel({ kind: "finish" });
            }}
          >
            <Check />
            {t.finish}
          </Button>
        }
      />

      {/* Bulles d'aide de la première course, une à la fois. */}
      <HelpTip
        id="shopping-place"
        text={texts.tips.place}
        target='[data-tip="first-unplaced"]'
        pad={-3}
        show={!panel && toPlace > 0 && !view.placing}
      />
      <HelpTip
        id="shopping-next"
        text={texts.tips.next}
        target='[data-tip="next-aisle"]'
        show={!panel && toPlace > 0 && view.placing !== undefined}
      />
      {/* Après les deux premières (dès la 2ᵉ course) : corriger un article mal rangé. */}
      <HelpTip
        id="shopping-move"
        text={texts.tips.move}
        target='[data-tip="first-placed"]'
        pad={-3}
        show={!panel && firstPlaced !== undefined}
        after={toPlace === 0 ? [] : ["shopping-place", "shopping-next"]}
      />

      <PendingAddSheets adding={adding} data={data} />

      {added?.item && added.article && (
        <AddedInStoreSheet
          article={added.article}
          aisle={
            view.aisleOf.get(added.item.id)?.isUnsorted
              ? undefined
              : view.aisleOf.get(added.item.id)
          }
          here={
            view.here ? data.aisles.find((a) => a.id === view.here) : undefined
          }
          passed={view.pickUp.some((item) => item.id === added.item?.id)}
          textOf={textOf}
          onTakenIn={(target, remember) => {
            const item = added.item;
            const article = added.article;
            close();
            if (!item || !article) return;
            // Pas encore de rayon : rangé dans le rayon en cours, comme dans « À placer ».
            if (!target) {
              place(item);
              return;
            }
            const done = () => {
              check(item, target.id);
            };
            if (remember && data.store)
              void moveArticle(db, {
                storeId: data.store.id,
                article,
                aisleId: target.id,
                scope: "article",
                sessionId: session.id,
              }).then(done);
            else done();
          }}
          onOtherAisle={(taken) => {
            if (!added.item || !added.article) return;
            setPanel({
              kind: "move",
              articleId: added.article.id,
              aisleId: view.aisleOf.get(added.item.id)?.id,
              checkItemId: taken ? added.item.id : undefined,
            });
          }}
          onClose={close}
        />
      )}
      {panel?.kind === "move" && moving && (
        <MoveAisleSheet
          data={data}
          article={moving}
          currentAisleId={panel.aisleId}
          hereAisleId={view.here}
          taken={panel.checkItemId !== undefined}
          session={session}
          onMoved={(aisleId) => {
            const item =
              panel.checkItemId &&
              data.items.find((i) => i.id === panel.checkItemId);
            // Déjà pris : coché dans le rayon choisi.
            if (item && aisleId) check(item, aisleId);
          }}
          onClose={close}
        />
      )}
      {panel?.kind === "quantity" && quantityItem && quantityArticle && (
        <QuantitySheet
          key={quantityItem.id}
          article={quantityArticle}
          data={data}
          onClose={close}
          onAddType={(type) => {
            void adding.pick(quantityArticle, undefined, [type]);
          }}
          actions={
            // Les gestes de la ligne (glisser, appui long), en boutons (VoiceOver).
            <div className="flex flex-wrap gap-2">
              {quantityItem.status !== "unavailable" && (
                <Button
                  variant="outline"
                  className="flex-auto"
                  onClick={() => {
                    close();
                    unavailable(quantityItem);
                  }}
                >
                  <Ban />
                  {t.unavailable}
                </Button>
              )}
              <Button
                variant="outline"
                className="flex-auto"
                onClick={() => {
                  setPanel({
                    kind: "move",
                    articleId: quantityArticle.id,
                    aisleId: view.aisleOf.get(quantityItem.id)?.id,
                  });
                }}
              >
                <ArrowRightLeft />
                {t.moveAisle}
              </Button>
            </div>
          }
        />
      )}
      {panel?.kind === "finish" && (
        <Sheet
          autoFocus={false}
          onClose={() => {
            close();
          }}
          title={t.finishTitle}
          description={t.finishText(remaining)}
        >
          <ConfirmActions
            variant="default"
            label={t.finishConfirm}
            cancelLabel={t.cancel}
            onCancel={close}
            onConfirm={finish}
          />
        </Sheet>
      )}
      <StaleSessionPrompt session={session} />
    </>
  );
}
