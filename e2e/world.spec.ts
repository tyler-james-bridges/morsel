import { test, expect } from "@playwright/test";
import { catalog } from "../src/lib/cookbook";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/feed**", (route) =>
    route.fulfill({ json: { recipes: [], nextCursor: null } }),
  );
  await page.route("**/api/creators/top", (route) =>
    route.fulfill({ json: [] }),
  );
});

for (const width of [320, 390, 768, 1280]) {
  test("Agency gallery at " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (
        message.type() === "error" &&
        /hydrat|react error #418/i.test(message.text())
      )
        errors.push(message.text());
    });
    page.on("response", (response) => {
      if (
        response.status() >= 400 &&
        new URL(response.url()).pathname.startsWith("/cookbook/")
      )
        errors.push(response.status() + " " + response.url());
    });
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const world = page.locator("#cookbook");
    const shelves = world.locator("section");
    await expect(shelves.locator("h2")).toHaveText([
      "Family recipes",
      "Starter recipes",
    ]);
    await expect(shelves.first().locator("article")).toHaveCount(194);
    await expect(shelves.last().locator("article")).toHaveCount(12);
    const images = world.locator("article img");
    await expect(images).toHaveCount(206);
    await expect(images.first()).toBeInViewport();
    await expect(world.locator("article strong")).toHaveText(
      catalog.map((dish) => dish.galleryTitle ?? dish.title),
    );
    const covers = await images.evaluateAll((nodes: HTMLImageElement[]) =>
      nodes.map((img) => {
        const { width, height } = img.getBoundingClientRect();
        return {
          path: new URL(img.src).pathname,
          loading: img.loading,
          framed: width > 0 && Math.abs(height - (width * 296) / 384) < 1,
        };
      }),
    );
    expect(covers).toEqual(
      catalog.map((dish, i) => ({
        path: dish.art,
        loading: i === 0 ? "eager" : "lazy",
        framed: true,
      })),
    );
    if (width === 390 || width === 1280) {
      // Bring each lazy image into view without changing its loading policy.
      await images.evaluateAll(async (nodes: HTMLImageElement[]) => {
        for (const img of nodes) {
          if (!img.complete) {
            // Scrolling queues lazy loading. Wait for the request before decoding.
            await new Promise<void>((resolve, reject) => {
              img.addEventListener("load", () => resolve(), { once: true });
              img.addEventListener(
                "error",
                () => reject(new Error("Cannot load " + img.src)),
                { once: true },
              );
              img.scrollIntoView({ block: "center" });
            });
          }
          await img.decode().catch(() => {
            throw new Error("Cannot decode " + img.src);
          });
        }
      });
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });
}

test("short gallery labels open the full credited family recipes", async ({
  page,
}) => {
  await page.goto("/");
  const world = page.locator("#cookbook");
  for (const dish of catalog) {
    if (!dish.galleryTitle) continue;
    await world.getByText(dish.galleryTitle, { exact: true }).click();
    await expect(
      world.getByRole("heading", { name: dish.title, exact: true }),
    ).toBeVisible();
    await expect(
      world.getByText("By " + dish.cook + " · " + dish.source, {
        exact: false,
      }),
    ).toBeVisible();
    await expect(
      world.getByRole("link", { name: "open Morsel on Agency" }),
    ).toHaveAttribute("href", "https://app.agency/@tyler/morsel");
    const cover = world.locator("article img");
    await expect(cover).toHaveJSProperty("naturalWidth", 960);
    await expect(cover).toHaveJSProperty("naturalHeight", 960);
    expect(
      await cover.evaluate(
        (img: HTMLImageElement) => new URL(img.src).pathname,
      ),
    ).toBe(dish.detailArt);
    await world.getByRole("button", { name: "← Browse recipes" }).click();
  }
});

for (const width of [390, 1280]) {
  test("private cookbook at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const world = page.locator("#cookbook");
    const opening = world.locator("article img");
    await expect(opening).toHaveCount(206);
    await expect(opening.first()).toBeInViewport();
    expect(
      await opening.evaluateAll((images) =>
        images
          .slice(0, 4)
          .map((image) =>
            new URL((image as HTMLImageElement).src).pathname.split("/").pop(),
          ),
      ),
    ).toEqual([
      "kt-57-chicken-kelaguen-guamanian-cold-chicken-salad-thumb.webp",
      "kt-43-siopao-asado-steamed-buns-thumb.webp",
      "kt-19-mango-salsa-thumb.webp",
      "kt-195-cassava-bibingka-thumb.webp",
    ]);
    const click = (name: string) =>
      world.getByRole("button", { name, exact: true }).click();
    await world
      .getByRole("combobox", { name: "Collection" })
      .selectOption("My cards");
    await expect(world.getByText("0 results")).toBeVisible();
    await world
      .getByRole("combobox", { name: "Collection" })
      .selectOption("Starters");
    await click("Map");
    await world
      .getByRole("button", { name: "Mexico", exact: true })
      .last()
      .click();
    await expect(world.getByText("1 result")).toBeVisible();
    await click("Bookmark");
    await click("My cookbook");
    await expect(world.getByText(/Bean tostadas/)).toBeVisible();
    await click("Add a recipe or open a shared card");
    for (const [name, value] of Object.entries({
      title: "Test dish",
      cook: "Test cook",
      source: "Fixture",
      place: "Test city",
      ingredients: "2 cups yoghurt",
      steps: "Test first\nTest second",
      tips: "Test hint",
    }))
      await world.locator('[name="' + name + '"]').fill(value);
    await click("Save to My cookbook");
    await click("Increase servings");
    await click("Show tips");
    await click("Next step");
    await click("Make my version");
    await world.getByLabel("Cook to credit").fill("Second cook");
    await world.getByLabel("What changed?").fill("Test change");
    await world.locator("[name=ingredients]").fill("3 cups yogurt");
    await click("Save to My cookbook");
    await page.reload();
    await expect(world.getByText(/By Second cook/)).toBeVisible();
    await world.getByText("Credit history").click();
    await expect(world.getByText("Test cook", { exact: true })).toBeVisible();
    await expect(world.locator("input[readonly]")).toHaveValue(/Second cook/);
    await click("← Browse recipes");
    await click("Resume Test dish · Test cook · Step 2");
    for (const text of ["Test second", "3 cups yoghurt", "Test hint"])
      await expect(world.getByText(text)).toBeVisible();
    await click("World cookbook");
    const search = world.getByRole("searchbox");
    await search.fill("yogurt Second");
    await search.press("Enter");
    await expect(world.getByText(/By Second cook/)).toBeVisible();
    await world.getByText("Share recipe", { exact: true }).click();
    const downloading = page.waitForEvent("download");
    await click("Download recipe card");
    const file = await (await downloading).path();
    await click("My cookbook");
    await click("Add a recipe or open a shared card");
    await world.getByText("Open a shared card", { exact: true }).click();
    await world.getByLabel("Import file").setInputFiles(file);
    await click("Save private copy");
    await expect(world.getByText(/By Second cook/)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });
}

test("the two adobos have independent attribution and progress", async ({
  page,
}) => {
  await page.goto("/");
  const w = page.locator("#cookbook");
  const click = (name: string) =>
    w.getByRole("button", { name, exact: true }).click();
  const search = w.getByRole("searchbox");
  await search.fill("chicken adobo");
  await expect(w.getByText("2 results")).toBeVisible();
  const familyCover = "/cookbook/family/kt-115-chicken-adobo";
  const images = w.locator("article img");
  await expect(images.last()).toHaveAttribute(
    "src",
    /\/cookbook\/chicken-adobo\.webp(?:\?|$)/,
  );
  await expect(images.first()).toHaveAttribute(
    "src",
    new RegExp(`${familyCover}-thumb\\.webp(?:\\?|$)`),
  );
  await search.press("Enter");
  await expect(
    w.getByRole("button", { name: /Chicken Adobo.*Irene/ }),
  ).toBeFocused();
  await w.getByRole("button", { name: /Chicken adobo.*Lina/ }).click();
  await expect(images).toHaveAttribute(
    "src",
    /\/cookbook\/chicken-adobo\.webp(?:\?|$)/,
  );
  await expect(
    w.getByRole("link", { name: /Say thanks to Lina/ }),
  ).toHaveAttribute("href", /\?r=chicken-adobo&view=thanks$/);
  const starter = await images.evaluate(async (img: HTMLImageElement) => {
    await img.decode();
    return { width: img.width, height: img.height };
  });
  expect(starter.width).toBeGreaterThan(0);
  expect(starter.height).toBe(starter.width);
  await click("Decrease servings");
  await click("Decrease servings");
  await click("Rice vinegar");
  await click("Crispy garlic");
  await click("Next step");
  await click("Show tips");
  await click("← Browse recipes");
  await w.getByRole("button", { name: /Chicken Adobo.*Irene/ }).click();
  const full = new RegExp(`${familyCover}-full\\.webp(?:\\?|$)`);
  await expect(images).toHaveAttribute("src", full);
  await page.reload();
  await expect(images).toHaveCount(1);
  await expect(images).toHaveAttribute("src", full);
  await expect(images).toHaveJSProperty("naturalWidth", 960);
  await expect(
    w.getByRole("link", { name: /Say thanks to Irene/ }),
  ).toHaveAttribute("href", /\?r=kt-115-chicken-adobo&view=thanks$/);
  await click("World cookbook");
  await click("Resume Chicken adobo · Lina Reyes · Step 2");
  await page.reload();
  for (const text of [
    "90 ml water",
    "2 tbsp rice vinegar",
    "2 cloves sliced garlic",
    "Check every thigh with a food thermometer.",
  ])
    await expect(w.getByText(text, { exact: true })).toBeVisible();
});
