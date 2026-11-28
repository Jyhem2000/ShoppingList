import { expect, test } from "@playwright/test";
import { enterApp } from "./app";
import { fr } from "./texts";

test("10. saison : filtre du catalogue, pastille dans la liste, mois de la fiche article", async ({
  page,
}) => {
  // Mi-novembre : poireaux de saison, fraises non.
  await page.clock.setFixedTime(new Date(2026, 10, 19, 10));
  await enterApp(page);

  await page
    .getByRole("navigation", { name: fr.tabs.navigation })
    .getByRole("link", { name: fr.tabs.catalog })
    .click();
  await page
    .getByRole("button", { name: fr.catalog.seasonFilter("novembre") })
    .click();
  const main = page.getByRole("main");
  await expect(
    main.getByRole("button", { name: /Poireaux/ }).first(),
  ).toBeVisible();
  await expect(main.getByRole("button", { name: /Fraises/ })).toHaveCount(0);

  // Ajouté depuis le filtre : la ligne porte la pastille.
  await main
    .getByRole("button", { name: /Poireaux/ })
    .first()
    .click();
  await page
    .getByRole("navigation", { name: fr.tabs.navigation })
    .getByRole("link", { name: fr.tabs.list })
    .click();
  await expect(
    main
      .getByRole("button", { name: /Poireaux/ })
      .getByRole("img", { name: fr.season.badge }),
  ).toBeVisible();

  // Fiche article : novembre ajouté aux fraises, elles deviennent de saison.
  await page.goto("/#/reglages/articles");
  await page
    .getByRole("searchbox", { name: fr.manage.articles.search })
    .fill("fraises");
  await main.getByRole("link", { name: /^Fraises/ }).click();
  const november = page.getByRole("button", { name: "novembre" });
  await expect(november).toHaveAttribute("aria-pressed", "false");
  await november.click();
  await expect(november).toHaveAttribute("aria-pressed", "true");

  await page
    .getByRole("navigation", { name: fr.tabs.navigation })
    .getByRole("link", { name: fr.tabs.catalog })
    .click();
  await page
    .getByRole("button", { name: fr.catalog.seasonFilter("novembre") })
    .click();
  await expect(
    main.getByRole("button", { name: /Fraises/ }).first(),
  ).toBeVisible();
});

test("13. région des saisons : l'hémisphère sud décale les mois du catalogue", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2026, 10, 19, 10));
  await enterApp(page);

  // Réglages → Préférences → Région des saisons : une autre zone demande confirmation.
  await page.getByRole("link", { name: fr.tabs.settings }).click();
  await page
    .getByRole("link", {
      name: new RegExp(`^${fr.settings.preferences.title}`),
    })
    .click();
  const regions = page.getByRole("radiogroup", {
    name: fr.settings.region.title,
  });
  await expect(
    regions.getByRole("radio", { name: fr.settings.region.options.fr }),
  ).toHaveAttribute("aria-checked", "true");
  await regions
    .getByRole("radio", { name: fr.settings.region.options.south })
    .click();
  await page
    .getByRole("dialog", { name: fr.settings.region.confirmTitle })
    .getByRole("button", { name: fr.settings.region.confirm })
    .click();
  await expect(
    regions.getByRole("radio", { name: fr.settings.region.options.south }),
  ).toHaveAttribute("aria-checked", "true");

  // Mi-novembre dans l'hémisphère sud : les fraises sont de saison, plus les poireaux.
  await page
    .getByRole("navigation", { name: fr.tabs.navigation })
    .getByRole("link", { name: fr.tabs.catalog })
    .click();
  await page
    .getByRole("button", { name: fr.catalog.seasonFilter("novembre") })
    .click();
  const main = page.getByRole("main");
  await expect(
    main.getByRole("button", { name: /Fraises/ }).first(),
  ).toBeVisible();
  await expect(main.getByRole("button", { name: /Poireaux/ })).toHaveCount(0);
});
