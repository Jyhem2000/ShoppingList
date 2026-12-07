import {
  Apple,
  DatabaseBackup,
  CircleHelp,
  Info,
  LayoutGrid,
  Ruler,
  SlidersHorizontal,
  Store,
} from "lucide-react";
import { routes } from "@/app/routes";
import { useDataCounts, useSettings } from "@/db/hooks";
import { texts } from "@/i18n";
import { LinkRow, PageHeader, Section } from "@/ui/Page";
import { useNow } from "@/ui/useNow";
import { daysSince } from "./backupAge";

const t = texts.settings;

/**
 * Écran Réglages, en deux listes : « Mes données » en tête (le cœur du paramétrage,
 * chaque collection avec son nombre, puis la sauvegarde), puis l'application — les
 * préférences, réglées une fois pour toutes, derrière une seule ligne, l'aide et
 * « À propos ».
 */
export function SettingsPage() {
  const settings = useSettings();
  const counts = useDataCounts();
  const now = useNow();

  return (
    <>
      <PageHeader title={t.title} />

      <Section
        title={texts.manage.section}
        intro={t.dataIntro}
        className="pt-2"
      >
        <LinkRow
          to={routes.manageArticles}
          icon={<Apple />}
          label={texts.manage.articles.title}
          hint={counts && t.counts.articles(counts.articles)}
        />
        <LinkRow
          to={routes.manageCategories}
          icon={<LayoutGrid />}
          label={texts.manage.categories.title}
          hint={counts && t.counts.categories(counts.categories)}
        />
        <LinkRow
          to={routes.manageStores}
          icon={<Store />}
          label={texts.manage.stores.title}
          hint={counts && t.counts.stores(counts.stores)}
        />
        <LinkRow
          to={routes.manageUnits}
          icon={<Ruler />}
          label={texts.manage.units.title}
          hint={counts && t.counts.units(counts.units)}
        />
        <LinkRow
          to={routes.backup}
          icon={<DatabaseBackup />}
          label={texts.manage.backup.section}
          hint={
            settings &&
            texts.manage.backup.last(daysSince(settings.lastBackupAt, now))
          }
        />
      </Section>

      <Section title={t.sectionApp} className="pt-8 pb-6">
        <LinkRow
          to={routes.preferences}
          icon={<SlidersHorizontal />}
          label={t.preferences.title}
          hint={t.preferences.hint}
        />
        <LinkRow
          to={routes.help}
          icon={<CircleHelp />}
          label={texts.help.title}
          hint={texts.help.hint}
        />
        <LinkRow to={routes.about} icon={<Info />} label={t.about} />
      </Section>
    </>
  );
}
