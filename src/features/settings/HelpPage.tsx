import { Lightbulb } from "lucide-react";
import { useNavigate } from "react-router";
import { routes } from "@/app/routes";
import { texts } from "@/i18n";
import { Button } from "@/ui/button";
import { PageHeader, Row, Section } from "@/ui/Page";
import { resetTips } from "@/app/tips";

const t = texts.help;

/**
 * Aide : un mode d'emploi court, ce que l'app règle toute seule, le
 * conseil de suivre le même parcours au début, et « Revoir le tutoriel » : l'accueil
 * revient tout de suite, puis la visite de la liste et les bulles du mode courses.
 */
export function HelpPage() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader title={t.title} backTo={routes.settings} />

      <div className="px-4 pt-2">
        <p className="flex gap-3 rounded-2xl bg-raised p-4 text-sm">
          <Lightbulb className="size-5 shrink-0 text-primary" aria-hidden />
          <span>
            <span className="block font-bold">{t.advice.title}</span>
            {t.advice.text}
          </span>
        </p>
      </div>

      {t.sections.map((section) => (
        <Section key={section.title} title={section.title}>
          <ul className="divide-y divide-border">
            {section.points.map((point) => (
              <li key={point} className="px-4 py-3 text-sm">
                {point}
              </li>
            ))}
          </ul>
        </Section>
      ))}

      <Section className="pb-6">
        <Row
          icon={<Lightbulb />}
          label={texts.tips.reset}
          hint={texts.tips.resetHint}
        >
          <Button
            variant="outline"
            onClick={() => {
              void navigate(routes.list);
              resetTips();
            }}
          >
            {texts.tips.resetAction}
          </Button>
        </Row>
      </Section>
    </>
  );
}
