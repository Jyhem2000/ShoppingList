import { usePreferences } from "@/app/preferences";
import { dismissTip, type TipId } from "@/app/tips";
import { texts } from "@/i18n";
import { Tip } from "@/ui/Tip";

/**
 * Bulle d'aide du mode courses : montrée tant qu'elle n'a pas été vue, puis
 * plus jamais (Aide → « Revoir le tutoriel » la fait revenir). `after` : seulement
 * une fois ces bulles-là vues.
 */
export function HelpTip({
  id,
  show = true,
  after = [],
  ...props
}: {
  id: TipId;
  text: string;
  target?: string;
  show?: boolean;
  after?: readonly TipId[];
  pad?: number;
}) {
  const { seenTips } = usePreferences();
  return (
    <Tip
      {...props}
      show={
        show &&
        !seenTips.includes(id) &&
        after.every((tip) => seenTips.includes(tip))
      }
      action={texts.guide.ok}
      onAction={() => {
        dismissTip(id);
      }}
    />
  );
}
