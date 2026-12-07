import { Lightbulb, Play, ShoppingCart, Trash2 } from "lucide-react";
import { type ReactNode, useState } from "react";
import {
  soundEvents,
  type ThemePreference,
  themePreferences,
} from "@/app/preferences";
import { routes } from "@/app/routes";
import { DEFAULT_AISLE_STYLE } from "@/domain/stores";
import { feedback, previewSound } from "@/feedback";
import { texts } from "@/i18n";
import { useIconPack } from "@/icons/pack";
import { AddBar } from "@/ui/AddBar";
import { AisleSection, AisleSubgroup, CategorySection } from "@/ui/AisleHeader";
import { Button } from "@/ui/button";
import { CatalogCard } from "@/ui/CatalogCard";
import { CountBadge } from "@/ui/CountBadge";
import { Chip, Field, SegmentedControl, Select, TextInput } from "@/ui/form";
import { ItemRow } from "@/ui/ItemRow";
import {
  Intro,
  PageHeader,
  PageTitle,
  Row,
  Section,
  SectionTitle,
} from "@/ui/Page";
import { palette, paletteColors } from "@/ui/palette";
import { QuantityText } from "@/ui/PreviewRow";
import { ProductIcon } from "@/ui/ProductIcon";
import { Sheet } from "@/ui/Sheet";
import { Switch } from "@/ui/switch";
import { Tip } from "@/ui/Tip";
import {
  type MockAisle,
  mockAisles,
  mockCatalog,
  mockColors,
  mockShoppingAisle,
  mockUnplaced,
} from "./mockData";

const t = texts.devUi;

/** Une partie de la maquette, séparée de la précédente par un filet et de l'air. */
function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12 border-t-4 border-surface pt-8 first-of-type:mt-6 first-of-type:border-t-0 first-of-type:pt-2">
      <div className="px-4">
        <SectionTitle>{title}</SectionTitle>
      </div>
      {children}
    </section>
  );
}

function Aisle({ aisle, large }: { aisle: MockAisle; large?: boolean }) {
  const [expanded, setExpanded] = useState(true);
  const [checked, setChecked] = useState(
    () => new Set(aisle.items.filter((i) => i.checked).map((i) => i.label)),
  );
  // En mode courses, les lignes cochées glissent en bas du rayon.
  const items = large
    ? [...aisle.items].sort(
        (a, b) => Number(checked.has(a.label)) - Number(checked.has(b.label)),
      )
    : aisle.items;
  const remaining = aisle.items.filter((i) => !checked.has(i.label)).length;

  const rows = items.map((item) => (
    <ItemRow
      key={item.label}
      label={item.label}
      icon={item.icon}
      details={item.details}
      quantity={item.quantity}
      inSeason={item.inSeason}
      shopping={large}
      checked={checked.has(item.label)}
      onClick={() => {
        if (!large) return;
        const next = new Set(checked);
        if (next.has(item.label)) next.delete(item.label);
        else {
          next.add(item.label);
          feedback.check();
        }
        setChecked(next);
      }}
    />
  ));
  const onToggle = () => setExpanded((value) => !value);
  return large ? (
    <AisleSection
      label={aisle.label}
      icon={aisle.icon}
      color={aisle.color}
      count={remaining}
      expanded={expanded}
      done={remaining === 0}
      kicker={texts.aisles.kicker}
      onToggle={onToggle}
    >
      {rows}
    </AisleSection>
  ) : (
    <CategorySection
      label={aisle.label}
      icon={aisle.icon}
      count={remaining}
      expanded={expanded}
      onToggle={onToggle}
    >
      {rows}
    </CategorySection>
  );
}

/** « À placer » en mode courses : un sous-groupe par catégorie, chacun dans sa carte. */
function Unplaced() {
  const [expanded, setExpanded] = useState(true);
  return (
    <AisleSection
      label={texts.aisles.unplaced}
      icon={DEFAULT_AISLE_STYLE.icon}
      color={DEFAULT_AISLE_STYLE.color}
      count={mockUnplaced.reduce((sum, group) => sum + group.items.length, 0)}
      expanded={expanded}
      grouped
      onToggle={() => {
        setExpanded((value) => !value);
      }}
    >
      {mockUnplaced.map((group) => (
        <AisleSubgroup key={group.label} label={group.label} icon={group.icon}>
          {group.items.map((item) => (
            <ItemRow
              key={item.label}
              label={item.label}
              icon={item.icon}
              details={item.details}
              quantity={item.quantity}
              shopping
            />
          ))}
        </AisleSubgroup>
      ))}
    </AisleSection>
  );
}

/**
 * Maquette des composants : à ouvrir sur l'iPhone pour valider
 * couleurs, tailles, icônes et sons avant de construire les fonctionnalités.
 */
export function UiPage() {
  const pack = useIconPack();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [toggle, setToggle] = useState(true);
  const [lastAdded, setLastAdded] = useState<string>();
  const [theme, setTheme] = useState<ThemePreference>("auto");
  const [season, setSeason] = useState(false);
  const [tip, setTip] = useState(false);
  const themes = texts.settings.theme.options;
  const regions = texts.settings.region.options;

  return (
    <>
      <PageHeader title={t.title} backTo={routes.about} />
      <Intro page>{t.intro}</Intro>

      <Block title={t.colors}>
        <div className="grid grid-cols-2 gap-2 px-4">
          {mockColors.map((color) => (
            <div
              key={color.token}
              className="flex items-center gap-2 rounded-xl bg-surface p-2"
            >
              <span
                className={`size-8 shrink-0 rounded-lg border border-border ${color.className}`}
              />
              <span className="min-w-0 text-xs">
                <span className="block font-bold">{color.label}</span>
                <span className="text-muted-foreground">{color.token}</span>
              </span>
            </div>
          ))}
        </div>
        <Intro className="mt-3">{t.aisleColors}</Intro>
        <div className="mt-2 flex flex-wrap gap-2 px-4">
          {paletteColors.map((color) => (
            <span
              key={color}
              className={`rounded-full px-3 py-1 text-xs font-bold ${palette[color].soft} ${palette[color].text}`}
            >
              {color}
            </span>
          ))}
        </div>
      </Block>

      <Block title={t.typography}>
        <div className="space-y-1 px-5">
          <PageTitle>{t.typeTitle}</PageTitle>
          <p className="text-[17px] font-semibold">{t.typeBody}</p>
          <p className="text-sm text-muted-foreground">{t.typeMuted}</p>
          <p>
            <QuantityText>1,2 kg · × 6</QuantityText>
          </p>
        </div>
      </Block>

      <Block title={t.buttons}>
        <div className="flex flex-wrap items-center gap-2 px-4">
          <Button>
            <ShoppingCart />
            {t.letsGo}
          </Button>
          <Button variant="outline">{t.outline}</Button>
          <Button variant="dangerOutline">
            <Trash2 />
            {t.delete}
          </Button>
          <Button variant="destructive">{t.confirmDelete}</Button>
          <Button variant="help">{texts.tips.reset}</Button>
          <Button disabled>{t.disabled}</Button>
          <Button variant="icon" size="icon" aria-label={t.listen}>
            <Play />
          </Button>
          <Switch
            checked={toggle}
            onCheckedChange={setToggle}
            aria-label={t.toggle}
          />
        </div>
        <div className="px-4 pt-3">
          <Button variant="outline" className="w-full">
            <Lightbulb />
            <span className="truncate">{texts.tour.open}</span>
            <CountBadge>3</CountBadge>
          </Button>
        </div>
      </Block>

      <Block title={t.list}>
        <div className="flex flex-col px-3">
          {mockAisles.map((aisle) => (
            <Aisle key={aisle.label} aisle={aisle} />
          ))}
        </div>
      </Block>

      <Block title={t.shopping}>
        <Intro page className="pb-2">
          {t.shoppingHint}
        </Intro>
        <div className="px-3">
          <Aisle aisle={mockShoppingAisle} large />
          <Unplaced />
        </div>
      </Block>

      <Block title={t.catalog}>
        <div className="grid grid-cols-3 gap-2 px-3">
          {mockCatalog.map((card) => (
            <CatalogCard key={card.label} {...card} />
          ))}
        </div>
      </Block>

      <Block title={t.fields}>
        <div className="flex flex-col gap-4 px-4">
          <Field label={t.nameLabel}>
            <TextInput placeholder={t.namePlaceholder} />
          </Field>
          <Select aria-label={texts.settings.region.title} defaultValue="fr">
            {Object.entries(regions).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
          <SegmentedControl
            label={texts.settings.theme.title}
            options={themePreferences.map((value) => ({
              value,
              label: themes[value],
            }))}
            value={theme}
            onChange={setTheme}
          />
          <div>
            <Chip
              selected={season}
              onClick={() => {
                setSeason((value) => !value);
              }}
            >
              {texts.season.badge}
            </Chip>
          </div>
        </div>
      </Block>

      <Block title={t.tip}>
        <div className="px-4">
          <Button
            data-tip="ui-tip"
            variant="outline"
            onClick={() => {
              setTip(true);
            }}
          >
            {t.tipOpen}
          </Button>
        </div>
        <Tip
          show={tip}
          target="[data-tip='ui-tip']"
          title={t.tipTitle}
          text={t.tipText}
          action={t.tipAction}
          onAction={() => {
            setTip(false);
          }}
        />
      </Block>

      <Block title={t.sheet}>
        <div className="px-4">
          <Button variant="outline" onClick={() => setSheetOpen(true)}>
            {t.openSheet}
          </Button>
        </div>
        {sheetOpen && (
          <Sheet
            onClose={() => setSheetOpen(false)}
            title={t.sheetTitle}
            description={t.sheetText}
          >
            <div className="flex flex-col gap-2">
              <Button
                size="lg"
                onClick={() => {
                  feedback.add();
                  setSheetOpen(false);
                }}
              >
                {t.sheetAdd}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => setSheetOpen(false)}
              >
                {t.sheetNothing}
              </Button>
            </div>
          </Sheet>
        )}
      </Block>

      <Block title={t.sounds}>
        <Intro page className="pb-3">
          {t.soundsHint}
        </Intro>
        <Section className="pt-0">
          {soundEvents.map((name) => (
            <Row key={name} label={texts.soundsPage.events[name]}>
              <Button
                variant="icon"
                size="icon"
                aria-label={texts.soundsPage.listen(
                  texts.soundsPage.events[name],
                )}
                onClick={() => {
                  previewSound(name);
                }}
              >
                <Play />
              </Button>
            </Row>
          ))}
        </Section>
      </Block>

      <Block title={t.icons(pack ? Object.keys(pack).length : 0)}>
        <Intro page className="pb-3">
          {t.iconsHint}
        </Intro>
        <div className="grid grid-cols-5 gap-x-1 gap-y-3 px-3">
          {pack &&
            Object.entries(pack).map(([name, icon]) => (
              <div
                key={name}
                className="flex flex-col items-center gap-1 text-center"
              >
                <ProductIcon icon={name} label={icon.l} size={40} />
                <span className="line-clamp-2 text-[10px] leading-tight text-muted-foreground">
                  {icon.l}
                </span>
              </div>
            ))}
        </div>
      </Block>

      {/* Barre d'ajout de l'écran Liste, en dernier : elle ne masque pas la maquette. */}
      <Block title={t.addBar}>
        <div className="px-3 pb-3">
          {lastAdded && (
            <p role="status" className="pb-2 text-center text-sm text-success">
              {t.added(lastAdded)}
            </p>
          )}
          <AddBar
            placeholder={t.addPlaceholder}
            addLabel={t.add}
            onSubmit={(text) => {
              feedback.add();
              setLastAdded(text);
            }}
          />
        </div>
      </Block>
    </>
  );
}
