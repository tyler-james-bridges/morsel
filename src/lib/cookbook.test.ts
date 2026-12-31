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
