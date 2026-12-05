import { useState } from "react";
import { routes } from "@/app/routes";
import {
  createCategory,
  deleteCategory,
  mergeCategoryInto,
  updateCategory,
} from "@/db/categories";
import { setCategoryHidden } from "@/db/articles";
import { db } from "@/db/database";
import { useArticles, useCategories } from "@/db/hooks";
import type { Category, ID } from "@/domain/model";
import { othersCategory } from "@/domain/categories";
import { visibleArticles } from "@/domain/hidden";
import { categoryShortName } from "@/common/format";
import { texts } from "@/i18n";
import { AddButton } from "@/ui/AddButton";
import { Button } from "@/ui/button";
import {
  Field,
  FieldLabel,
  TextInput,
  ConfirmActions,
  MergeDeleteActions,
} from "@/ui/form";
import { CategorySelect } from "@/ui/CategorySelect";
import { GroupIcon } from "@/ui/GroupIcon";
import { IconChangeButton } from "@/ui/IconChangeButton";
import { IconPickerSheet } from "@/common/IconPickerSheet";
import { PageHeader, Row, Section } from "@/ui/Page";
import { Sheet } from "@/ui/Sheet";
import { StylePicker } from "@/ui/StylePicker";
import { cn } from "@/ui/utils";
import { reportSaveError, showToast } from "@/ui/toast";
import { Switch } from "@/ui/switch";
import { NameField } from "@/common/NameField";
import { RowButton } from "@/ui/RowButton";
import { feedback } from "@/feedback";
import { byName } from "@/domain/slug";
import { countBy } from "@/domain/collections";
const t = texts.manage.categories;
/**
 * Catégories : la liste, la création, et la fiche de chacune. « Cacher ses articles »
 * cache d'un coup tous les articles d'une catégorie (la catégorie n'a rien à elle).
 */
export function CategoriesPage() {
  const categories = useCategories();
  const articles = useArticles();
  const [open, setOpen] = useState<ID | null>(null);
  const [creating, setCreating] = useState(false);
  const counts = countBy(articles ?? [], (a) => a.categoryId);
  const visibleCounts = countBy(
    visibleArticles(articles ?? []),
    (a) => a.categoryId,
  );
  /** Masquée : des articles, tous cachés. */
  const masked = (id: ID) =>
    (counts.get(id) ?? 0) > 0 && !visibleCounts.has(id);
  const sorted = [...(categories ?? [])].sort(
    (a, b) => Number(a.isSystem) - Number(b.isSystem) || byName(a, b),
  );
  const editing = sorted.find((c) => c.id === open);

  return (
    <>
      <PageHeader title={t.title} backTo={routes.settings} />
      <div className="px-4 pb-1">
        <AddButton
          label={t.add}
          onClick={() => {
            setCreating(true);
          }}
        />
      </div>
      <Section className="pb-6">
        <ul>
          {sorted.map((category) => (
            <li key={category.id}>
              <RowButton
                group={category}
                title={category.name}
                detail={
                  masked(category.id)
                    ? `${t.count(counts.get(category.id) ?? 0)}, ${t.masked}`
                    : t.count(counts.get(category.id) ?? 0)
                }
                chevron
                onClick={() => {
                  setOpen(category.id);
                }}
              />
            </li>
          ))}
        </ul>
      </Section>
      {editing && (
        <CategorySheet
          key={editing.id}
          category={editing}
          categories={sorted}
          count={counts.get(editing.id) ?? 0}
          masked={masked(editing.id)}
          onClose={() => {
            setOpen(null);
          }}
        />
      )}
      {creating && (
        <NewCategorySheet
          onClose={() => {
            setCreating(false);
          }}
          onCreated={(id) => {
            setCreating(false);
            setOpen(id);
          }}
        />
      )}
    </>
  );
}

function NewCategorySheet({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (id: ID) => void;
}) {
  const [name, setName] = useState("");
  return (
    <Sheet
      onClose={() => {
        onClose();
      }}
      title={t.newTitle}
      description={t.newHint}
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!name.trim()) return;
          void createCategory(db, { name, icon: "tag" }).then((result) => {
            if (result.kind === "nameTaken")
              showToast(t.nameTaken, { tone: "warning" });
            else onCreated(result.category.id);
          });
        }}
      >
        <Field label={t.name}>
          <TextInput
            value={name}
            onChange={(event) => {
              setName(event.target.value);
            }}
          />
        </Field>
        <Button type="submit" disabled={!name.trim()}>
          {t.create}
        </Button>
      </form>
    </Sheet>
  );
}

type Step = "edit" | "merge" | "delete";

function CategorySheet({
  category,
  categories,
  count,
  masked,
  onClose,
}: {
  category: Category;
  categories: Category[];
  count: number;
  /** Tous ses articles sont cachés. */
  masked: boolean;
  onClose: () => void;
}) {
  const [step, setStep] = useState<Step>("edit");
  const [pickingCover, setPickingCover] = useState(false);
  const others = categories.filter((c) => c.id !== category.id);
  const fallback = othersCategory(categories) ?? others[0];
  const [moveTo, setMoveTo] = useState<ID>(fallback?.id ?? "");
  // Sans icône du catalogue, la grille du catalogue montre l'icône des courses.
  // Dans un carré de la taille d'un dessin (72 ou 40 px), comme la tuile du catalogue.
  const shoppingIcon = (className: string) => (
    <GroupIcon
      name={category.icon}
      className={cn(className, "text-muted-foreground")}
      strokeWidth={1.75}
    />
  );
  const save = (changes: Parameters<typeof updateCategory>[2]) =>
    void updateCategory(db, category.id, changes).then((result) => {
      if (result === "nameTaken") showToast(t.nameTaken, { tone: "warning" });
    });

  return (
    <Sheet
      autoFocus={false}
      onClose={() => {
        onClose();
      }}
      onBack={
        step === "edit"
          ? undefined
          : () => {
              setStep("edit");
            }
      }
      title={
        step === "merge"
          ? t.mergeTitle(category.name)
          : step === "delete"
            ? t.deleteTitle(category.name)
            : category.name
      }
      description={
        step === "merge"
          ? t.mergeText
          : step === "delete"
            ? t.deleteText(count)
            : undefined
      }
    >
      {step === "merge" && (
        <ul className="-mx-2">
          {others.map((target) => (
            <li key={target.id}>
              <RowButton
                inset="sheet"
                group={target}
                title={target.name}
                onClick={() => {
                  void mergeCategoryInto(db, category.id, target.id).then(
                    () => {
                      showToast(t.merged(category.name, target.name), {
                        tone: "success",
                      });
                    },
                  );
                  onClose();
                }}
              />
            </li>
          ))}
        </ul>
      )}
      {step === "delete" && (
        <div className="flex flex-col gap-4">
          {count > 0 && (
            <Field label={t.moveTo}>
              <CategorySelect
                categories={others}
                value={moveTo}
                onChange={setMoveTo}
              />
            </Field>
          )}
          <ConfirmActions
            label={t.delete}
            disabled={!moveTo}
            onConfirm={() => {
              void deleteCategory(db, category.id, moveTo).then(() => {
                feedback.remove();
                showToast(t.deleted(category.name), { tone: "success" });
              });
              onClose();
            }}
          />
        </div>
      )}
      {step === "edit" && (
        <div className="flex flex-col gap-8 pb-1">
          <NameField
            key={category.name}
            label={t.name}
            value={category.name}
            onSave={(name) => {
              save({ name });
            }}
          />
          {!category.isSystem && (
            <NameField
              key={`short-${category.shortName ?? ""}`}
              label={t.shortName}
              value={category.shortName ?? ""}
              optional
              placeholder={categoryShortName({ ...category, shortName: "" })}
              hint={t.shortNameHint}
              onSave={(shortName) => {
                save({ shortName: shortName || undefined });
              }}
            />
          )}
          {category.isSystem && (
            <p className="text-sm text-muted-foreground">{t.system}</p>
          )}
          <div>
            <FieldLabel hint={t.coverHint}>{t.coverIcon}</FieldLabel>
            <IconChangeButton
              icon={category.cover}
              label={category.name}
              actionLabel={t.coverChange}
              preview={category.cover ? undefined : shoppingIcon("m-2 size-14")}
              onClick={() => {
                setPickingCover(true);
              }}
            />
          </div>
          <StylePicker
            icon={category.icon}
            iconLabel={t.shoppingIcon}
            iconHint={t.shoppingHint}
            onIconChange={(icon) => {
              save({ icon });
            }}
          />
          {count > 0 && (
            // Ligne de réglage pleine largeur : le texte reste aligné sur le panneau.
            <div className="-mx-4 -my-3">
              <Row label={t.hide} hint={t.hideHint}>
                <Switch
                  checked={masked}
                  aria-label={t.hide}
                  onCheckedChange={(hidden) => {
                    void setCategoryHidden(db, category.id, hidden).catch(
                      reportSaveError,
                    );
                  }}
                />
              </Row>
            </div>
          )}
          {!category.isSystem && (
            <MergeDeleteActions
              className="pt-2"
              mergeLabel={t.merge}
              deleteLabel={t.delete}
              onMerge={() => {
                setStep("merge");
              }}
              onDelete={() => {
                setStep("delete");
              }}
            />
          )}
          <Button onClick={onClose}>{t.done}</Button>
        </div>
      )}
      {pickingCover && (
        <IconPickerSheet
          label={category.name}
          value={category.cover}
          none={{ label: t.coverNone, preview: shoppingIcon("m-1 size-8") }}
          onPick={(cover) => {
            save({ cover });
          }}
          onClose={() => {
            setPickingCover(false);
          }}
        />
      )}
    </Sheet>
  );
}
