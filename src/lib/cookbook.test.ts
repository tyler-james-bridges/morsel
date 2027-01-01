import { expect, it } from "vitest";
import { readCard, shareCard, importCard, matches, scale } from "./cookbook";

const sample = readCard({
  title: "Test dish",
  place: "Test place",
  servings: 2,
  source: "Test source",
  ingredients: ["1 1/2 cups yoghurt"],
  steps: ["First", "Second"],
  credits: [
    { cook: "Original", change: "" },
    { cook: "Adapter", change: "Changed amount" },
  ],
  tips: "Tip",
});
it("searches all credited cooks and both spellings", () => {
  for (const query of ["yogurt", "Yoghurt", "original", "adapter", "dish"])
    expect(matches(sample, query)).toBe(true);
  expect(matches({ ...sample, ingredients: ["yogurt"] }, "yoghurt")).toBe(true);
  expect(matches(sample, "missing")).toBe(false);
});
it("scales a leading quantity without changing other numbers", () => {
  expect(scale("1 1/2 cups", 2)).toBe("3 cups");
  expect(scale("1/4 tsp", 2)).toBe("0.5 tsp");
  expect(scale("2 eggs (50 g each)", 0.5)).toBe("1 eggs (50 g each)");
  expect(scale("1-2 lemons", 3)).toBe("1-2 lemons");
});
it("round trips ordered credits without importing IDs or sharing private state", () => {
  const extra = { ...sample, journal: "private", step: 1 };
  const text = shareCard(extra);
  expect(text).not.toContain("private");
  expect(JSON.parse(text)).not.toHaveProperty("id");
  const copy = importCard(
    JSON.stringify({ ...JSON.parse(text), id: sample.id }),
  );
  expect(copy.id).not.toBe(sample.id);
  expect(copy).toEqual({ ...sample, id: copy.id });
});
it("rejects malformed imports", () => {
  for (const patch of [
    { servings: 0 },
    { steps: [] },
    { credits: [null] },
    { format: "unknown" },
  ])
    expect(() =>
      importCard(JSON.stringify({ ...sample, format: "morsel-1", ...patch })),
    ).toThrow();
});

import { catalog, starters, adoboAmounts } from "./cookbook";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
it("has 206 distinct public credits and 12 complete illustrated starters", () => {
  expect(new Set(catalog.map((d) => d.id)).size).toBe(206);
  expect(
    catalog.filter(
      (d) =>
        d.id.startsWith("kt-") &&
        d.source?.startsWith("Kitchen Treasures") &&
        d.cook,
    ),
  ).toHaveLength(194);
  expect(starters).toHaveLength(12);
  for (const d of starters) {
    expect(existsSync("public" + d.art)).toBe(true);
    expect(d.steps.length).toBeGreaterThan(0);
    expect(importCard(shareCard(d)).origin).toBe(d.id);
  }
  expect(catalog.filter((d) => matches(d, "yogurt"))).toEqual(
    catalog.filter((d) => matches(d, "yoghurt")),
  );
  expect(adoboAmounts(2, true, true)).toContain("90 ml water");
});
it("matches the gallery order shown in Agency 0.6.3", () => {
  const ids = catalog.map((dish) => dish.id);
  expect(ids.slice(194)).toEqual(starters.map((dish) => dish.id));
  expect(ids[194]).toBe("chicken-adobo");
  expect(createHash("sha256").update(JSON.stringify(ids)).digest("hex")).toBe(
    "8c05d2211827fefbf28a8629976660da004d4c197a8b209eaff90a197bc03176",
  );
});
it("keeps the eight abbreviated labels separate from full titles and credits", () => {
  const abbreviated = catalog.filter((dish) => dish.galleryTitle);
  expect(
    abbreviated.map(({ galleryTitle, cook }) => [galleryTitle, cook]),
  ).toEqual([
    ["Chicken Kelaguen", "Toy Flores"],
    ["Siopao Asado", "Lyn Becker"],
    ["Beef Sinigang", "Tom Loyola"],
    ["Bulgogi", "Lyn Becker"],
    ["Månha Tatiyas", "Aprilyn Flores Villaflor"],
    ["Chapchae", "Susan Flores"],
    ["Ginataang Langka", "Nellie Loyola"],
    ["Korean Style BBQ Short Ribs", "Toy Flores"],
  ]);
  for (const dish of abbreviated) {
    expect(dish.title).toContain(dish.galleryTitle + " (");
    expect(dish.title).toMatch(/.+\)$/);
  }
});
it("pairs the verified Kitchen Treasures thumbnails and covers by recipe ID", () => {
  const files = catalog
    .filter((d) => d.id.startsWith("kt-"))
    .flatMap((d) => {
      const thumb = `${d.id}-thumb.webp`;
      const full = `${d.id}-full.webp`;
      expect(d.art).toBe(`/cookbook/family/${thumb}`);
      expect(d.detailArt).toBe(`/cookbook/family/${full}`);
      return [thumb, full];
    })
    .sort();
  const dir = "public/cookbook/family/";
  expect(
    readdirSync(dir)
      .filter((f) => f.endsWith(".webp"))
      .sort(),
  ).toEqual(files);
  // Pin the Agency 0.6.2 images together with their ID-based filenames.
  const hash = createHash("sha256");
  for (const file of files) hash.update(file).update(readFileSync(dir + file));
  expect(hash.digest("hex")).toBe(
    "f53a80f0b05195f9122fea492d15eec6ffe7dcac0f3b87f9535f404ab8ea4e35",
  );
});
it("validates Agency family card credits against the chosen ID", () => {
  const card = {
    kind: "family",
    by: "Test",
    title: "Test",
    place: "",
    story: "",
    ingredients: "Test",
    steps: ["Test"],
    source: {
      recipe: "chicken-adobo",
      citation: "Morsel starter · Fictional cook",
    },
    lineage: [
      {
        title: "Chicken adobo",
        by: "Lina Reyes",
        place: "Cebu City, Philippines",
      },
    ],
  };
  const load = () =>
    importCard(JSON.stringify({ format: "morsel-card-v1", card }));
  expect(load().origin).toBe("chicken-adobo");
  card.source.recipe = "kt-115-chicken-adobo";
  expect(load).toThrow();
});
