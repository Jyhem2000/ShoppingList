import { useState } from "react";
import { Languages, MapPin, Palette, Sun, Volume2 } from "lucide-react";
import {
  soundEvents,
  themePreferences,
  updatePreferences,
  usePreferences,
} from "@/app/preferences";
import { routes } from "@/app/routes";
import { db } from "@/db/database";
import { useSettings } from "@/db/hooks";
import { changeRegion } from "@/db/region";
import { appLanguage, languages, type Language } from "@/domain/language";
import {
  changesSeasons,
  regionOf,
  regions,
  type Region,
} from "@/domain/season";
import { isAudioSupported } from "@/feedback";
import { languageNames, texts } from "@/i18n";
import { isWakeLockSupported } from "@/platform/wakeLock";
import { ConfirmActions, SegmentedControl, Select } from "@/ui/form";
import { LinkRow, PageHeader, Row, Section } from "@/ui/Page";
import { Sheet } from "@/ui/Sheet";
import { Switch } from "@/ui/switch";
import { reportSaveError } from "@/ui/toast";

const t = texts.settings;
const regionOptions = regions.map((value) => ({
  value,
  label: t.region.options[value],
}));

/**
 * Préférences de l'app, réglées une fois pour toutes : section
 * « Fonctionnalités » (grisées si le téléphone ne les permet pas) et « Affichage »,
 * avec la langue et la région des saisons.
 */
export function PreferencesPage() {
  const preferences = usePreferences();
  const wakeLock = isWakeLockSupported();
  const audio = isAudioSupported();
  /** Langue choisie, à confirmer : en changer renomme le catalogue. */
  const [language, setLanguage] = useState<Language | null>(null);
  /** Changement en cours : la feuille reste ouverte jusqu'au rechargement. */
  const [changing, setChanging] = useState(false);
  const cancelLanguage = () => {
    if (!changing) setLanguage(null);
  };
  const settings = useSettings();
  const currentRegion = regionOf(settings ?? {});
  /**
   * Région choisie dans une autre zone, à confirmer : ses mois remplacent ceux du
   * catalogue. Dans la même zone, rien n'est demandé.
   */
  const [region, setRegion] = useState<Region | null>(null);
  const applyRegion = (chosen: Region) => {
    setChanging(true);
    changeRegion(db, chosen)
      .catch((error: unknown) => {
        console.error("Changement de région impossible", error);
        reportSaveError();
      })
      .finally(() => {
        setChanging(false);
        setRegion(null);
      });
  };
  const cancelRegion = () => {
    if (!changing) setRegion(null);
  };

  const soundsOn = soundEvents.filter(
    (name) => preferences.soundEvents[name],
  ).length;
  const soundsState = !audio
    ? t.unavailable
    : !preferences.sounds || soundsOn === 0
      ? t.sounds.stateOff
      : soundsOn === soundEvents.length
        ? t.sounds.stateAll
        : t.sounds.stateSome(soundsOn, soundEvents.length);

  return (
    <>
      <PageHeader title={t.preferences.title} backTo={routes.settings} />

      <Section title={t.sectionFeatures}>
        <LinkRow
          to={routes.sounds}
          icon={<Volume2 />}
          label={t.sounds.title}
          hint={
            <>
              {t.sounds.hint}
              <span className="block font-semibold text-text">
                {soundsState}
              </span>
            </>
          }
        />
        <Row
          icon={<Sun />}
          label={t.keepScreenOn.title}
          hint={wakeLock ? t.keepScreenOn.hint : t.unavailable}
          disabled={!wakeLock}
        >
          <Switch
            checked={wakeLock && preferences.keepScreenOn}
            disabled={!wakeLock}
            aria-label={t.keepScreenOn.title}
            onCheckedChange={(on) =>
              updatePreferences((p) => ({ ...p, keepScreenOn: on }))
            }
          />
        </Row>
      </Section>

      <Section title={t.sectionDisplay} className="pb-6">
        <Row
          icon={<Palette />}
          label={t.theme.title}
          hint={
            <>
              {t.theme.hint}
              <SegmentedControl
                label={t.theme.title}
                options={themePreferences.map((theme) => ({
                  value: theme,
                  label: t.theme.options[theme],
                }))}
                value={preferences.theme}
                onChange={(theme) => {
                  updatePreferences((p) => ({ ...p, theme }));
                }}
              />
            </>
          }
        />
        <Row
          icon={<Languages />}
          label={t.language.title}
          hint={
            <>
              {t.language.hint}
              <SegmentedControl
                label={t.language.title}
                options={languages.map((language) => ({
                  value: language,
                  label: languageNames[language],
                }))}
                value={appLanguage()}
                onChange={(chosen) => {
                  if (chosen !== appLanguage()) setLanguage(chosen);
                }}
              />
            </>
          }
        />
        <Row
          icon={<MapPin />}
          label={t.region.title}
          hint={
            <>
              {t.region.hint}
              <Select
                aria-label={t.region.title}
                className="mt-2.5"
                value={currentRegion}
                // Réglages pas encore lus : la zone actuelle n'est pas connue.
                disabled={!settings || changing}
                onChange={(event) => {
                  const chosen = regionOptions.find(
                    (option) => option.value === event.target.value,
                  )?.value;
                  if (!settings || changing || !chosen) return;
                  if (chosen === currentRegion) return;
                  if (changesSeasons(currentRegion, chosen)) setRegion(chosen);
                  else applyRegion(chosen);
                }}
              >
                {regionOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </>
          }
        />
      </Section>
      {language && (
        <Sheet
          onClose={cancelLanguage}
          title={t.language.confirmTitle[language]}
          description={t.language.confirmText}
        >
          <ConfirmActions
            variant="default"
            label={t.language.confirm}
            disabled={changing}
            onConfirm={() => {
              setChanging(true);
              import("@/db/language")
                .then(({ changeLanguage }) => changeLanguage(db, language))
                .then(
                  () => {
                    window.location.reload();
                  },
                  (error: unknown) => {
                    console.error("Changement de langue impossible", error);
                    setChanging(false);
                    setLanguage(null);
                    reportSaveError();
                  },
                );
            }}
            onCancel={cancelLanguage}
          />
        </Sheet>
      )}
      {region && (
        <Sheet
          onClose={cancelRegion}
          title={t.region.confirmTitle}
          description={t.region.confirmText}
        >
          <ConfirmActions
            variant="default"
            label={t.region.confirm}
            disabled={changing}
            onConfirm={() => {
              applyRegion(region);
            }}
            onCancel={cancelRegion}
          />
        </Sheet>
      )}
    </>
  );
}
