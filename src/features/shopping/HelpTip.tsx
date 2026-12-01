import { usePreferences } from "@/app/preferences";
import { dismissTip, type TipId } from "@/app/tips";
import { texts } from "@/i18n";
import { Tip } from "@/ui/Tip";

/**
 * Bulle d'aide du mode courses : montrée tant qu'elle n'a pas été vue, puis
 * plus jamais (Aide → « Revoir le tutoriel » la fait revenir).
 */
export function HelpTip({
  id,
  show = true,
  ...props
}: {
  id: TipId;
  text: string;
  target?: string;
  show?: boolean;
  pad?: number;
}) {
  const { seenTips } = usePreferences();
  return (
    <Tip
      {...props}
      show={show && !seenTips.includes(id)}
      action={texts.guide.ok}
      onAction={() => {
        dismissTip(id);
      }}
    />
  );
}
