import {
  Lightbulb,
  List,
  RotateCcw,
  Route,
  Share2,
  ShoppingCart,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { routes } from "@/app/routes";
import { texts } from "@/i18n";
import { Button } from "@/ui/button";
import { Fold, FoldChevron } from "@/ui/Fold";
import { PageHeader, SectionTitle } from "@/ui/Page";
import { NumberedSteps } from "@/ui/Route";
import { resetTips } from "@/app/tips";
import { cn } from "@/ui/utils";

const t = texts.help;

/** Thèmes des questions, dans l'ordre de l'écran, avec leur icône (grise). */
const themes: readonly (readonly [keyof typeof t.faq, LucideIcon])[] = [
  ["list", List],
  ["shopping", ShoppingCart],
  ["learning", Route],
  ["sharing", Share2],
  ["data", Smartphone],
];

/**
 * Ampoule de l'aide, en or comme les bulles d'aide : en clair, remplie d'or et cernée de
 * brun (un trait or ne se verrait pas sur les fonds pâles) ; en sombre, un trait or.
 */
function HelpBulb({ className }: { className?: string }) {
  return (
    <Lightbulb
      aria-hidden
      className={cn("text-gold light:fill-gold light:text-on-gold", className)}
    />
  );
}

/** Une question : touchée, elle déplie sa réponse (en gris, en léger retrait). */
function Question({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={cn(
          "flex min-h-12 w-full items-center gap-3 pt-3 pr-3 pl-4 text-left leading-snug font-medium transition-[padding] hover:bg-raised active:bg-raised light:font-semibold",
          open ? "pb-1.5" : "pb-3",
        )}
      >
        <span className="min-w-0 flex-1">{question}</span>
        <FoldChevron expanded={open} className="size-5 text-muted-foreground" />
      </button>
      <Fold expanded={open}>
        <p className="pr-5 pb-3.5 pl-7 text-[0.9375rem] leading-normal text-muted-foreground">
          {answer}
        </p>
      </Fold>
    </div>
  );
}

/** Un thème : une carte, son en-tête déplie ses questions sous un filet. */
function Theme({
  icon: Icon,
  title,
  questions,
}: {
  icon: LucideIcon;
  title: string;
  questions: readonly { question: string; answer: string }[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <section
      aria-label={title}
      className="overflow-hidden rounded-2xl bg-surface"
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-14 w-full items-center gap-3 py-2.5 pr-3 pl-4 text-left hover:bg-raised active:bg-raised"
      >
        <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 font-bold">{title}</span>
        <span className="text-sm whitespace-nowrap text-muted-foreground">
          {t.questionCount(questions.length)}
        </span>
        <FoldChevron expanded={open} className="size-5 text-muted-foreground" />
      </button>
      <Fold expanded={open}>
        <div className="border-t border-border py-1">
          {questions.map((item) => (
            <Question key={item.question} {...item} />
          ))}
        </div>
      </Fold>
    </section>
  );
}

/**
 * Aide : le conseil pour bien démarrer en trois étapes (en or, la couleur de l'aide),
 * « Revoir le tutoriel » (l'accueil revient tout de suite, puis la visite de la liste et
 * les bulles du mode courses), puis les questions fréquentes, repliées, par thème.
 */
export function HelpPage() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader title={t.title} backTo={routes.settings} />

      <div className="px-4">
        {/* Or pâle en clair ; en sombre, le fond des blocs (l'or pâle y tournerait au marron). */}
        <div className="rounded-2xl bg-surface p-4 light:bg-gold-soft">
          <h2 className="mb-7 flex items-center justify-center gap-2.5 text-center text-lg font-bold">
            <HelpBulb className="size-5 shrink-0" />
            {t.start.title}
          </h2>
          <NumberedSteps
            help
            steps={t.start.steps.map((step) => ({
              key: step.title,
              content: (
                <>
                  <span className="block font-bold">{step.title}</span>
                  <span className="block text-[0.9375rem] leading-normal text-muted-foreground">
                    {step.text}
                  </span>
                </>
              ),
            }))}
          />
          {/* Centré sous le titre, à sa largeur. */}
          <div className="mt-5 flex justify-center">
            <Button
              variant="help"
              onClick={() => {
                void navigate(routes.list);
                resetTips();
              }}
            >
              <RotateCcw aria-hidden />
              {texts.tips.reset}
            </Button>
          </div>
        </div>
      </div>

      <section className="px-4 pt-6 pb-6">
        <SectionTitle>{t.questions}</SectionTitle>
        <div className="flex flex-col gap-2">
          {themes.map(([key, icon]) => (
            <Theme
              key={key}
              icon={icon}
              title={t.faq[key].title}
              questions={t.faq[key].questions}
            />
          ))}
        </div>
      </section>
    </>
  );
}
