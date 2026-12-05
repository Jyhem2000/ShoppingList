import { expect, test } from "@playwright/test";
import {
  addToList,
  aisleNames,
  longPress,
  backToList,
  check,
  enterApp,
  finishShopping,
  line,
  nextAisle,
  startShopping,
} from "./app";
import { aisle, category, fr } from "./texts";

/** Scénarios de bout en bout de la liste. */

test("1. premier lancement : données de départ créées, liste vide", async ({
  page,
}) => {
  await enterApp(page);
  await expect(
    page.getByRole("heading", { name: fr.defaults.listName, exact: true }),
  ).toBeVisible();
  await expect(page.getByText(fr.list.emptyTitle)).toBeVisible();
});

test("2. ajout éclair, article déjà présent, création d'un article inconnu", async ({
  page,
}) => {
  await enterApp(page);

  // Un nombre seul compte des objets : 3 tomates, pas 3 kg.
  await addToList(page, "3 tom");
  await expect(line(page, "Tomates")).toContainText("× 3");

  // Déjà dans la liste : « Ne rien faire » (Entrée) ne change rien.
  await addToList(page, "2 tomates");
  const sheet = page.getByRole("dialog", { name: "Tomates" });
  await expect(sheet).toContainText(fr.list.exists.text("3 pièces"));
  await sheet.getByRole("button", { name: fr.list.exists.nothing }).click();
  await expect(sheet).toBeHidden();
  await expect(line(page, "Tomates")).toContainText("× 3");

  // Article inconnu : fiche rapide, catégorie et unité devinées.
  await addToList(page, "sauce nuoc-mâm");
  const create = page.getByRole("dialog", { name: fr.list.createSheet.title });
  await expect(create.getByLabel(fr.list.createSheet.category)).toHaveValue(
    /.+/,
  );
  await create
    .getByRole("button", { name: fr.list.createSheet.submit })
    .click();
  await expect(line(page, "Sauce nuoc-mâm")).toBeVisible();

  // Plusieurs articles d'un coup.
  await addToList(page, "2 baguettes, du beurre et 6 œufs");
  await expect(line(page, "Baguette")).toContainText("× 2");
  await expect(line(page, "Beurre")).toBeVisible();
  await expect(line(page, "Œufs")).toContainText("× 6");

  // Liste à puces collée (Notes) : une ligne par article dans le champ, puces retirées.
  const input = page.getByRole("textbox", { name: fr.list.addPlaceholder });
  await input.click();
  await input.evaluate((element, text) => {
    const data = new DataTransfer();
    data.setData("text/plain", text);
    element.dispatchEvent(
      new ClipboardEvent("paste", {
        clipboardData: data,
        bubbles: true,
        cancelable: true,
      }),
    );
  }, "- 1 L de lait\n- [ ] 500 g de farine\n");
  await expect(input).toHaveValue("1 L de lait, 500 g de farine");
  await input.press("Enter");
  await expect(line(page, "Lait")).toContainText("1 L");
  await expect(line(page, "Farine")).toContainText("500 g");

  // Un même article avec des types différents : une ligne par choix de types.
  await addToList(page, "2 pommes golden, 3 pommes granny smith");
  await expect(line(page, "Pommes")).toHaveCount(2);
  await expect(
    line(page, "Pommes").filter({ hasText: fr.list.typesOne("Golden") }),
  ).toContainText("2");
  await expect(
    line(page, "Pommes").filter({ hasText: fr.list.typesOne("Granny Smith") }),
  ).toContainText("3");

  // Suggestion par type : « pommes gal » propose « Pommes · Gala ». Touchée au doigt
  // par-dessus les lignes de la liste : la suggestion est choisie (pas la ligne dessous)
  // et le champ garde le focus.
  await input.fill("pommes gal");
  await page
    .getByRole("button", {
      name: new RegExp(`^${fr.list.withType("Pommes", "Gala")}`),
    })
    .tap();
  await expect(
    line(page, "Pommes").filter({ hasText: fr.list.typesOne("Gala") }),
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("");

  // Catalogue : toucher un article déjà présent montre toutes ses lignes ; une autre sorte
  // s'y ajoute avec la quantité par défaut, réglable sur place.
  await page.getByRole("link", { name: fr.tabs.catalog }).click();
  await page
    .getByRole("button", {
      name: new RegExp(`^${category("fruits")}`),
    })
    .click();
  const apples = page.getByRole("button", { name: /Pommes$/ });
  const quantity = page.getByRole("dialog", { name: "Pommes" });
  // L'écran de la catégorie arrive en animation : un toucher trop tôt peut se perdre
  // (WebKit) ; l'article est déjà dans la liste, retoucher ne fait qu'ouvrir le panneau.
  await expect(async () => {
    if (!(await quantity.isVisible())) await apples.click();
    await expect(quantity).toBeVisible({ timeout: 1000 });
  }).toPass();
  await quantity.getByRole("button", { name: "Pink Lady" }).click();
  const pinkLady = quantity
    .getByRole("listitem")
    .filter({ hasText: "Pink Lady" });
  await expect(pinkLady).toContainText("1 kg");
  await pinkLady.getByRole("button", { name: fr.list.line.more }).click();
  await expect(pinkLady).toContainText("1,5 kg");
  await quantity.getByRole("button", { name: fr.catalog.done }).click();
  await expect(quantity).toBeHidden();

  // Appui long → fiche de l'article ; la flèche revient au catalogue, pas aux réglages.
  await apples.hover();
  await page.mouse.down();
  await page.waitForTimeout(700);
  await page.mouse.up();
  await expect(page.getByRole("heading", { name: "Pommes" })).toBeVisible();
  await page.getByRole("link", { name: fr.sheet.back }).click();
  await expect(
    page.getByRole("heading", { name: category("fruits") }),
  ).toBeVisible();

  await page.getByRole("link", { name: fr.tabs.list }).click();
  await expect(line(page, "Pommes")).toHaveCount(4);
});

test("3. liste par catégorie ; la première course construit le magasin, la suivante suit ce parcours", async ({
  page,
}) => {
  await enterApp(page, { tips: true });
  await addToList(page, "lait, pommes, pain");
  await expect(line(page, "Pain")).toBeVisible();
  expect(await aisleNames(page)).toEqual([
    category("fruits"),
    category("pain-viennoiseries"),
    category("lait-creme-beurre"),
  ]);

  // Aucun magasin au départ : on le nomme en partant.
  await startShopping(page, "Marché", { create: true });
  await expect.poll(() => aisleNames(page)).toEqual([fr.aisles.unplaced]);
  const place = page.getByRole("dialog", {
    name: fr.tips.place,
  });
  await place.getByRole("button", { name: fr.guide.ok }).click();
  await expect(place).toBeHidden();

  // On coche dans l'ordre du parcours, « Changer de rayon » à chaque changement de rayon.
  await line(page, "Pommes").click();
  const next = page.getByRole("dialog", { name: fr.tips.next });
  await next.getByRole("button", { name: fr.guide.ok }).click();
  await expect(next).toBeHidden();
  await nextAisle(page);
  await check(page, "Pain");
  await nextAisle(page);
  await check(page, "Lait");
  await expect
    .poll(() => aisleNames(page))
    .toEqual([
      aisle("fruits"),
      aisle("pain-viennoiseries"),
      aisle("lait-creme-beurre"),
    ]);
  await finishShopping(page);
  const stored = page.getByRole("dialog", {
    name: fr.tips.stored,
  });
  await stored.getByRole("button", { name: fr.guide.ok }).click();
  await expect(stored).toBeHidden();
  await backToList(page);

  // La course suivante : rangée par rayon, dans l'ordre du parcours, rien à placer.
  await addToList(page, "beurre, bananes");
  // Les deux lignes d'abord : chacune décale « Commencer les courses », qui raterait le clic.
  await expect(line(page, "Bananes")).toBeVisible();
  await startShopping(page, "Marché");
  await expect(line(page, "Bananes")).toBeVisible();
  await expect
    .poll(() => aisleNames(page))
    .toEqual([aisle("fruits"), aisle("lait-creme-beurre")]);
  await expect(
    page.getByRole("button", { name: fr.shopping.nextAisle }),
  ).toBeHidden();
  // Des rayons enregistrés à parcourir : la bulle de l'appui long qui corrige un rayon.
  const move = page.getByRole("dialog", { name: fr.tips.move });
  await move.getByRole("button", { name: fr.guide.ok }).click();
  await expect(move).toBeHidden();

  // Les bananes prises, le beurre n'est pas à la Crèmerie : on ne sait pas encore où
  // il est. Appui long, « À placer », seulement cet article : aucun rayon ne s'ouvre.
  await check(page, "Bananes");
  await longPress(page, "Beurre");
  const sheet = page.getByRole("dialog", {
    name: fr.shopping.move.title("Beurre"),
  });
  await expect(sheet).toContainText(fr.shopping.move.unplacedHint);
  await sheet
    .getByRole("button", { name: new RegExp(`^${fr.aisles.unplaced}`) })
    .click();
  // Le panneau change de titre : « Ranger dans « À placer » ».
  const scope = page.getByRole("button", {
    name: fr.shopping.move.onlyArticle("Beurre"),
  });
  await scope.click();
  await expect(scope).toBeHidden();
  const unplaced = page.locator(
    `main section[aria-label^="${fr.aisles.unplaced}"]`,
  );
  await expect(unplaced.getByRole("button", { name: /^Beurre/ })).toBeVisible();
  // La Crèmerie, sans rien à prendre, ne s'affiche plus ; le parcours ne change pas.
  await expect
    .poll(() => aisleNames(page))
    .toEqual([fr.aisles.unplaced, aisle("fruits")]);

  // Au rayon où il est : « Changer de rayon », puis la coche le range là. Ce rayon
  // sans catégorie prend le nom de l'article qu'il contient.
  await nextAisle(page);
  await check(page, "Beurre");
  await expect
    .poll(() => aisleNames(page))
    .toEqual([aisle("fruits"), `${fr.aisles.kicker} : Beurre`]);
});
test("6. les données restent après un rechargement", async ({ page }) => {
  await enterApp(page);
  await addToList(page, "1,5 kg pommes");
  await expect(line(page, "Pommes")).toContainText("1,5 kg");
  await page.reload();
  await expect(line(page, "Pommes")).toContainText("1,5 kg");
});

test("7. cacher les articles d'une catégorie, puis en retrouver un par la recherche", async ({
  page,
}) => {
  await enterApp(page);
  const baby = category("bebe");
  const babyCard = page.getByRole("button", { name: new RegExp(`^${baby}`) });

  // Réglages → Catégories → Bébé → « Cacher ses articles ».
  await page.getByRole("link", { name: fr.tabs.settings }).click();
  await page
    .getByRole("link", { name: new RegExp(`^${fr.manage.categories.title}`) })
    .click();
  await babyCard.click();
  const sheet = page.getByRole("dialog", { name: baby });
  const hide = sheet.getByRole("switch", { name: fr.manage.categories.hide });
  await hide.click();
  await expect(hide).toBeChecked();
  await sheet.getByRole("button", { name: fr.manage.categories.done }).click();
  await expect(babyCard).toContainText(fr.manage.categories.masked);

  // Catalogue : plus de catégorie Bébé.
  await page.getByRole("link", { name: fr.tabs.catalog }).click();
  await expect(
    page.getByRole("button", { name: new RegExp(`^${category("fruits")}`) }),
  ).toBeVisible();
  await expect(babyCard).toHaveCount(0);

  // Barre d'ajout : les couches restent proposées, marquées « Caché » ; choisies,
  // elles s'ajoutent et sont ré-affichées.
  await page.getByRole("link", { name: fr.tabs.list }).click();
  const input = page.getByRole("textbox", { name: fr.list.addPlaceholder });
  await input.fill("couch");
  const couches = page.getByRole("button", { name: /^Couches/ });
  await expect(couches).toContainText(fr.manage.article.hidden);
  await couches.click();
  await expect(line(page, "Couches")).toBeVisible();

  // Réglages → Articles → « Cachés » : les couches n'y sont plus.
  await page.getByRole("link", { name: fr.tabs.settings }).click();
  await page
    .getByRole("link", { name: new RegExp(`^${fr.manage.articles.title}`) })
    .click();
  await page
    .getByRole("button", { name: fr.manage.articles.hiddenFilter })
    .click();
  await expect(page.getByRole("link", { name: /^Lingettes/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Couches/ })).toHaveCount(0);

  // La catégorie revient au catalogue, avec les couches seulement.
  await page.getByRole("link", { name: fr.tabs.catalog }).click();
  await babyCard.click();
  await expect(page.getByRole("button", { name: /Couches$/ })).toBeVisible();
  await expect(page.locator("main").getByRole("button")).toHaveCount(1);
});
