import { test, expect } from "@playwright/test";

for (const width of [390, 1280]) {
  test("private cookbook at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.route("**/api/feed**", (route) =>
      route.fulfill({ json: { recipes: [], nextCursor: null } }),
    );
    await page.route("**/api/creators/top", (route) =>
      route.fulfill({ json: [] }),
    );
    await page.goto("/");
    const world = page.locator("#cookbook");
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
    await click("● Puebla");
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
    await click("Save to My cookbook");
    await page.reload();
    await expect(world.getByText(/By Second cook/)).toBeVisible();
    await world.getByText("Other kitchens").click();
    await expect(world.getByText("Test cook", { exact: true })).toBeVisible();
    await expect(world.locator("input[readonly]")).toHaveValue(/Second cook/);
    await click("← Browse recipes");
    await click("Resume Test dish · Test cook · Step 2");
    for (const text of ["Test second", "3 cups yoghurt", "Test hint"])
      await expect(world.getByText(text)).toBeVisible();
    await click("World cookbook");
    const search = world.getByRole("searchbox");
    await search.fill("yogurt");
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
    await expect(world.getByText(/By Second cook/)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });
}
