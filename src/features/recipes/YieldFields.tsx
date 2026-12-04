import type { Recipe } from "@/domain/model";
import { stepCount } from "@/domain/quantity";
import { usualYield } from "@/domain/recipes";
import { searchKey } from "@/domain/slug";
import { texts } from "@/i18n";
import { Chip, Field, TextInput } from "@/ui/form";
import { QuantityInput } from "@/ui/QuantityInput";

const t = texts.recipes;

/**
 * Rendement d'une recette : un nombre (− / +) et une unité, choisie
 * parmi les propositions ou saisie librement (« 24 cookies »). Choisir une autre unité
 * proposée remet sa quantité habituelle (personnes → 4, cake → 1).
 */
export function YieldFields({
  value,
  onChange,
}: {
  value: Recipe["yield"];
  onChange: (value: Recipe["yield"]) => void;
}) {
  const less = stepCount(value.quantity, -1);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-3">
        <Field label={t.yield} className="w-40 shrink-0">
          <QuantityInput
            value={value.quantity}
            onChange={(quantity) => {
              onChange({ ...value, quantity });
            }}
            onLess={
              less === undefined
                ? undefined
                : () => {
                    onChange({ ...value, quantity: less });
                  }
            }
            onMore={() => {
              onChange({ ...value, quantity: stepCount(value.quantity, 1) });
            }}
          />
        </Field>
        <Field label={t.yieldUnit} className="min-w-0 flex-1">
          <TextInput
            value={value.unit}
            onChange={(event) => {
              onChange({ ...value, unit: event.target.value });
            }}
          />
        </Field>
      </div>
      <div className="flex flex-wrap gap-2">
        {t.yieldUnits.map(({ unit }) => {
          const selected = searchKey(unit) === searchKey(value.unit);
          return (
            <Chip
              key={unit}
              selected={selected}
              onClick={() => {
                onChange({
                  unit,
                  quantity: selected
                    ? value.quantity
                    : (usualYield(unit, t.yieldUnits) ?? value.quantity),
                });
              }}
            >
              {unit}
            </Chip>
          );
        })}
      </div>
    </div>
  );
}
