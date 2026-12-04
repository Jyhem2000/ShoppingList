import { CircleCheck } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { routes } from "@/app/routes";
import { db } from "@/db/database";
import {
  useAisles,
  useArticles,
  useCategories,
  useLatestSession,
  useListItems,
  usePurchaseCounts,
  useSession,
  useSessionPurchases,
  useStores,
} from "@/db/hooks";
import { reopenSession } from "@/db/sessions";
import { aisleOrderChanged, canReopen } from "@/domain/shopping";
import { DEFAULT_AISLE_STYLE } from "@/domain/stores";
import type { ID, Purchase } from "@/domain/model";
import { texts } from "@/i18n";
import { AisleStop } from "@/ui/AisleHeader";
import { BottomBar } from "@/ui/BottomBar";
import { Button } from "@/ui/button";
import { EmptyState, PageHeader, SectionTitle } from "@/ui/Page";
import { InfoRow } from "@/ui/RowButton";
import { HelpTip } from "./HelpTip";
import { formatDuration } from "@/common/time";
import { aisleText, categoryWeights } from "@/common/format";
import { ArticleIcon } from "@/ui/ArticleIcon";
import { useNow } from "@/ui/useNow";
import { byId } from "@/domain/collections";
const t = texts.shopping.recap;

/**
 * Bilan de fin de courses : articles achetés, introuvables restés dans la liste, durée,
 * ordre des rayons appris, puis le trajet : les rayons dans l'ordre où l'on y a pris
 * quelque chose, stations d'une ligne de parcours entièrement parcourue, avec leurs
 * articles. « Retour à la liste » et « Rouvrir » en bas, sous le pouce.
 */
export function RecapPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const session = useSession(sessionId);
  const purchases = useSessionPurchases(sessionId);
  const articles = useArticles();
  const categories = useCategories();
  const aisles = useAisles(session?.storeId);
  const latest = useLatestSession(session?.listId);
  const stores = useStores();
  const purchaseCounts = usePurchaseCounts();
  const now = useNow();
  const listId = session?.listId;
  const unavailable = useListItems(listId)?.filter(
    (item) => item.status === "unavailable",
  ).length;

  if (session === null)
    return (
      <>
        <PageHeader title={t.title} backTo={routes.list} />
        <EmptyState icon={<CircleCheck />} title={t.missing} />
      </>
    );
  if (
    !session ||
    !purchases ||
    !articles ||
    !categories ||
    !aisles ||
    !purchaseCounts
  )
    return null;

  const articleById = byId(articles);
  const categoryById = byId(categories);
  const aisleById = byId(aisles);
  // Clé des achats sans rayon connu : « À placer » du magasin, sinon une clé à part.
  const unsortedId = aisles.find((aisle) => aisle.isUnsorted)?.id ?? "";
  const weights = categoryWeights(articles, purchaseCounts);
  const snapshot = session.learningSnapshot;
  const learned =
    snapshot !== undefined &&
    aisleOrderChanged(
      snapshot.aislePositions,
      Object.fromEntries(aisles.map((a) => [a.id, a.position])),
    );
  // Rayon ouvert pendant ces courses : signalé seulement si le magasin en avait déjà
  // (aux premières courses, tous les rayons sont nouveaux).
  const knownStore = aisles.some(
    (aisle) => !aisle.isUnsorted && aisle.createdAt < session.startedAt,
  );
  const reopenable = canReopen(
    session,
    latest?.id,
    stores?.some((store) => store.id === session.storeId) ?? false,
    now,
  );

  return (
    <>
      <PageHeader title={t.title} />
      <div className="flex flex-col gap-1 px-5">
        <p className="flex items-center gap-2 text-lg font-bold text-success">
          <CircleCheck className="size-6" aria-hidden />
          {t.bought(purchases.length)}
        </p>
        {unavailable ? (
          <p className="text-muted-foreground">{t.unavailable(unavailable)}</p>
        ) : null}
        {session.closedAt && (
          <p className="text-muted-foreground">
            {t.duration(formatDuration(session.closedAt - session.startedAt))}
          </p>
        )}
        {learned && <p className="font-semibold text-primary">{t.learned}</p>}
      </div>
      {purchases.length > 0 && (
        <section className="px-3 pt-6">
          <div className="px-1">
            <SectionTitle>{t.route}</SectionTitle>
          </div>
          {/* La ligne de parcours : seuls les arrêts sont enfants de ce bloc. */}
          <div className="flex flex-col">
            {byAisle(purchases, aisleById, unsortedId).map(
              ([aisleId, bought]) => {
                // Rayon supprimé depuis, magasin sans « À placer » : rangé à part.
                const aisle = aisleById.get(aisleId);
                const label = aisle
                  ? aisleText(aisle, categoryById, weights).title
                  : texts.aisles.unplaced;
                const count = t.items(bought.length);
                const isNew =
                  aisle !== undefined &&
                  knownStore &&
                  aisle.createdAt >= session.startedAt;
                return (
                  <AisleStop
                    key={aisleId}
                    label={label}
                    icon={aisle?.icon ?? DEFAULT_AISLE_STYLE.icon}
                    color={aisle?.color ?? DEFAULT_AISLE_STYLE.color}
                    state="past"
                    note={isNew ? `${count} · ${t.newAisle}` : count}
                  >
                    {bought.map((purchase) => {
                      const article = articleById.get(purchase.articleId);
                      if (!article) return null;
                      return (
                        <InfoRow
                          key={purchase.id}
                          icon={<ArticleIcon article={article} size={24} />}
                          title={article.name}
                        />
                      );
                    })}
                  </AisleStop>
                );
              },
            )}
          </div>
        </section>
      )}
      {/* Place pour les boutons du bas. */}
      <div aria-hidden className={reopenable ? "h-40" : "h-24"} />
      {/* Pas d'onglets sur cet écran : on n'en sort que par ces boutons. */}
      <BottomBar className="flex flex-col gap-3">
        <Button
          className="h-12"
          onClick={() => {
            void navigate(routes.list, { replace: true });
          }}
        >
          {t.back}
        </Button>
        {reopenable && (
          <Button
            variant="outline"
            className="h-12 bg-bg"
            onClick={() => {
              void reopenSession(db, session.id).then((reopened) => {
                if (reopened) void navigate(routes.shopping, { replace: true });
              });
            }}
          >
            {t.reopen}
          </Button>
        )}
      </BottomBar>
      <HelpTip id="shopping-stored" text={texts.tips.stored} />
    </>
  );
}

/**
 * Achats groupés par rayon, dans l'ordre où l'on est passé par chaque rayon. Un achat
 * dont le rayon n'existe plus (supprimé depuis) va dans « À placer » (`unsortedId`),
 * sinon sous sa propre clé : aucun achat ne disparaît du bilan.
 */
function byAisle(
  purchases: readonly Purchase[],
  aisleById: ReadonlyMap<ID, unknown>,
  unsortedId: ID,
): [ID, Purchase[]][] {
  const groups = new Map<ID, Purchase[]>();
  for (const purchase of [...purchases].sort((a, b) => a.at - b.at)) {
    const key = aisleById.has(purchase.aisleId) ? purchase.aisleId : unsortedId;
    groups.set(key, [...(groups.get(key) ?? []), purchase]);
  }
  return [...groups];
}
