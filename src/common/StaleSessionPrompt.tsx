import { useState } from "react";
import { useNavigate } from "react-router";
import { shoppingRecapPath } from "@/app/routes";
import { db } from "@/db/database";
import { useSessionPurchases } from "@/db/hooks";
import { closeSession } from "@/db/sessions";
import type { ID, ShoppingSession } from "@/domain/model";
import { isStale, lastActivity } from "@/domain/shopping";
import { feedback } from "@/feedback";
import { texts } from "@/i18n";
import { Button } from "@/ui/button";
import { Sheet } from "@/ui/Sheet";
import { formatWhen } from "./time";

import { useNow } from "@/ui/useNow";
const t = texts.shopping.stale;
/** Une seule question par session et par ouverture de l'app. */
const answered = new Set<ID>();

/**
 * Session oubliée : courses restées ouvertes plus de 3 heures après la
 * dernière activité (`lastActivity`) → « Tu as terminé tes courses de hier 18 h ? ».
 */
export function StaleSessionPrompt({ session }: { session: ShoppingSession }) {
  const purchases = useSessionPurchases(session.id);
  const navigate = useNavigate();
  const now = useNow();
  const [, setAnswered] = useState(0);
  if (!purchases || answered.has(session.id)) return null;
  const last = lastActivity(session, purchases);
  if (!isStale(last, now)) return null;

  const answer = () => {
    answered.add(session.id);
    setAnswered((n) => n + 1);
  };

  return (
    <Sheet
      autoFocus={false}
      onClose={() => {
        answer();
      }}
      title={t.title(formatWhen(last, now))}
      description={t.text}
    >
      <div className="flex flex-col gap-3">
        <Button
          variant="gold"
          onClick={() => {
            answer();
            void closeSession(db, session.id).then(() => {
              feedback.done();
              void navigate(shoppingRecapPath(session.id));
            });
          }}
        >
          {t.finish}
        </Button>
        <Button variant="outline" onClick={answer}>
          {t.resume}
        </Button>
      </div>
    </Sheet>
  );
}
