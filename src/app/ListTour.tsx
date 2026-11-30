import { usePreferences } from "@/app/preferences";
import { routes } from "@/app/routes";
import { dismissTip } from "@/app/tips";
import { texts } from "@/i18n";
import { Tour } from "@/ui/Tour";

const steps = texts.guide.list;
const targets = [
  '[data-tip="add-bar"]',
  `nav a[href="#${routes.catalog}"]`,
  '[data-tip="list-name"]',
  `nav a[href="#${routes.recipes}"]`,
  undefined,
];

/**
 * Visite de l'écran Liste, juste après l'accueil : la barre d'ajout, le Catalogue,
 * les listes, les recettes, puis le départ en courses. Une seule fois.
 */
export function ListTour() {
  const { seenTips } = usePreferences();
  if (!seenTips.includes("welcome") || seenTips.includes("tour-list"))
    return null;
  return (
    <Tour
      steps={steps.map((step, index) => ({ ...step, target: targets[index] }))}
      onDone={() => {
        dismissTip("tour-list");
      }}
    />
  );
}
