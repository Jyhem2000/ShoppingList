import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { routes } from "@/app/routes";
import { texts } from "@/i18n";
import { Intro, PageHeader, Section } from "@/ui/Page";

/** Paquets au même texte de licence (`licences.json`, regroupés au build). */
interface Licence {
  title: string;
  license?: string;
  packages: { name: string; version: string }[];
  text: string;
}

const t = texts.licences;

/**
 * Bibliothèques incluses dans l'app et texte de leur licence (`licences.json`,
 * généré au build, disponible hors ligne), un texte par groupe de paquets.
 */
export function LicencesPage() {
  const [licences, setLicences] = useState<Licence[] | null | "error">(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}licences.json`)
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<Licence[]>;
      })
      .then(setLicences)
      .catch(() => {
        setLicences("error");
      });
  }, []);

  return (
    <>
      <PageHeader title={t.title} backTo={routes.about} />
      <Intro page>{t.intro}</Intro>
      {licences === "error" && (
        <Intro page className="pt-4">
          {t.unavailable}
        </Intro>
      )}
      {Array.isArray(licences) && (
        <Section className="pb-6">
          {licences.map((licence) => (
            <details key={licence.title} className="group">
              <summary className="flex min-h-14 list-none items-center gap-3 px-4 py-3 hover:bg-raised active:bg-raised [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold break-words">
                    {licence.title}
                  </span>
                  <span className="block text-sm text-muted-foreground">
                    {licence.packages.length === 1
                      ? licence.packages[0]?.version
                      : t.packages(licence.packages.length)}{" "}
                    · {licence.license ?? t.unknown}
                  </span>
                </span>
                <ChevronDown
                  className="size-5 text-muted-foreground transition-transform group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              {licence.packages.length > 1 && (
                <ul className="mx-4 mb-3 text-sm text-muted-foreground">
                  {licence.packages.map((p) => (
                    <li key={p.name} className="break-words">
                      {p.name} {p.version}
                    </li>
                  ))}
                </ul>
              )}
              <pre className="mx-4 mb-4 overflow-x-auto rounded-xl bg-bg p-3 text-xs whitespace-pre-wrap text-muted-foreground">
                {licence.text || t.noText}
              </pre>
            </details>
          ))}
        </Section>
      )}
    </>
  );
}
