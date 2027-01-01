import published from "@/content/world/starters.json";
import family from "@/content/world/family.json";
export const agency = "https://app.agency/@tyler/morsel";
export const feedback =
  "https://github.com/tyler-james-bridges/morsel-feedback";

type Entry = {
  id: string;
  title: string;
  galleryTitle?: string;
  place: string;
  cook?: string;
  source?: string;
  country?: string;
  art?: string;
  detailArt?: string;
  origin?: string;
};
export type Credit = {
  cook: string;
  change: string;
  title?: string;
  place?: string;
};
export type Card = Entry & {
  source: string;
  servings: number | null;
  ingredients: string[];
  steps: string[];
  tips: string;
  credits: Credit[];
};
export type Dish = Card | Entry;
export const complete = (dish: Dish): dish is Card => "steps" in dish;

export const starterInfo = new Map(published.map((k) => [k.id, k]));
export const starters: Card[] = published.map((k) => ({
  id: k.id,
  title: k.name,
  place: [k.place, k.country].join(", "),
  country: k.country,
  cook: k.cook,
  source: "Morsel starter · Fictional cook",
  origin: k.id,
  art:
    "/cookbook/" +
    k.id +
    (["chicken-adobo", "bean-tostadas", "banana-fritters"].includes(k.id)
      ? ".webp"
      : ".svg"),
  servings: k.id === "chicken-adobo" ? 4 : null,
  ingredients: k.steps.flatMap(([, line]) => line.split(" · ")),
  steps: k.steps.map(([title, , method]) => title + " — " + method),
  tips: "",
  credits: [
    {
      cook: k.cook,
      change: "",
      title: k.name,
      place: [k.place, k.country].join(", "),
    },
  ],
}));
export const catalog: Dish[] = [
  ...family.map((k) => ({
    ...k,
    place: "",
    origin: k.id,
    art: `/cookbook/family/${k.id}-thumb.webp`,
    detailArt: `/cookbook/family/${k.id}-full.webp`,
  })),
  ...starters,
];
export function collection(d: Dish) {
  return starterInfo.has(d.id)
    ? "Starters"
    : complete(d)
      ? "My cards"
      : "Kitchen Treasures";
}
export function contributor(
  id: string,
  view: "browse" | "thanks" | "claim" | "share",
) {
  return (
    "https://morsel-cooks.tylerjamesbridges.chatgpt.site/?r=" +
    encodeURIComponent(id) +
    "&view=" +
    view
  );
}
export function adoboAmounts(n: number, rice = false, crispy = false) {
  const pepper = (Math.floor(n / 4) || "") + ["", "¼", "½", "¾"][n % 4];
  return [
    n + " chicken thigh" + (n === 1 ? "" : "s"),
    n + " tbsp soy sauce",
    n + " tbsp " + (rice ? "rice" : "cane") + " vinegar",
    45 * n + " ml water",
    2 * n + " cloves crushed garlic",
    pepper + " tsp black peppercorns",
    Math.ceil(n / 2) + (n <= 2 ? " bay leaf" : " bay leaves"),
    ...(crispy ? [n + " clove" + (n === 1 ? "" : "s") + " sliced garlic"] : []),
  ];
}
function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’ʻ‘']/g, "")
    .replaceAll("yoghurt", "yogurt");
}
export function matches(dish: Dish, query: string) {
  const haystack = normalize(
    [
      dish.title,
      dish.place,
      dish.cook,
      ...(complete(dish)
        ? [...dish.ingredients, ...dish.credits.map((c) => c.cook)]
        : []),
    ].join(" "),
  );
  return normalize(query)
    .trim()
    .split(/\s+/)
    .every((term) => haystack.includes(term));
}
export function scale(line: string, ratio: number) {
  if (ratio === 1) return line;
  return line.replace(
    /^(\d+ \d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)(?=\s|$)/,
    (amount) => {
      const [a, b] = amount.split(" ");
      const fraction = (s: string) => {
        const [n, d = "1"] = s.split("/");
        return Number(n) / Number(d);
      };
      const value = (fraction(a) + (b ? fraction(b) : 0)) * ratio;
      return Number.isFinite(value)
        ? String(Number(value.toPrecision(4)))
        : amount;
    },
  );
}

function invalid(): never {
  throw new Error("Check the recipe fields or choose a Morsel JSON card.");
}
function field(value: unknown, optional = false) {
  if (
    typeof value !== "string" ||
    value.length > 5000 ||
    (!optional && !value.trim())
  )
    invalid();
  return value.trim();
}
function list(value: unknown) {
  if (!Array.isArray(value) || !value.length || value.length > 200) invalid();
  return value.map((line) => field(line));
}
// Reconstruct only shareable fields. Never trust incoming IDs, URLs or private state.
export function readCard(
  input: unknown,
  id: string = crypto.randomUUID(),
): Card {
  if (!input || typeof input !== "object") invalid();
  const c = input as Partial<Card>;
  if (
    (c.servings !== null &&
      (typeof c.servings !== "number" ||
        !Number.isInteger(c.servings) ||
        c.servings < 1 ||
        c.servings > 999)) ||
    !Array.isArray(c.credits) ||
    !c.credits.length ||
    c.credits.length > 100
  )
    invalid();
  const card = {
    id,
    title: field(c.title),
    place: field(c.place, true),
    source: field(c.source),
    ingredients: list(c.ingredients),
    steps: list(c.steps),
    tips: field(c.tips, true),
    servings: c.servings,
    credits: c.credits.map((credit, i) => ({
      cook: field(credit?.cook),
      change: field(credit?.change, i === 0),
      ...(credit.title !== undefined
        ? { title: field(credit.title), place: field(credit.place, true) }
        : {}),
    })),
  };
  if (new TextEncoder().encode(JSON.stringify(card, null, 2)).length > 199900)
    invalid();
  if (c.origin !== undefined) {
    const original = catalog.find((d) => d.id === c.origin);
    const first = card.credits[0];
    if (
      !original ||
      card.source !== original.source ||
      first.cook !== original.cook ||
      first.title !== original.title ||
      (original.place && original.place !== first.place)
    )
      invalid();
    return { ...card, origin: original.id };
  }
  return card;
}
export function shareCard(card: Card) {
  const data = readCard(card, card.id);
  return JSON.stringify(
    { ...data, id: undefined, format: "morsel-1" },
    null,
    2,
  );
}
export function importCard(text: string) {
  if (text.length > 200000) invalid();
  const data = text.trimStart().startsWith("Morsel / ")
    ? parseTextCard(text)
    : JSON.parse(text);
  if (["morsel-card-v1", "morsel-edition-v1"].includes(data?.format)) {
    const c = data.card;
    if (
      c?.kind !== "family" ||
      (c.lineage !== undefined &&
        (!Array.isArray(c.lineage) || c.lineage.length > 12)) ||
      (c.source && !c.lineage?.length)
    )
      invalid();
    const earlier = (c.lineage ?? []).map(
      (a: { by: string; title: string; place: string }, i: number) => ({
        title: field(a.title),
        cook: field(a.by),
        place: field(a.place, true),
        change: i ? "Earlier version" : "",
      }),
    );
    return readCard({
      title: c.title,
      place: c.place,
      source: c.source?.citation ?? "Shared Morsel card",
      origin: c.source?.recipe,
      servings: null,
      ingredients: field(c.ingredients).split(/\r?\n/).filter(Boolean),
      steps: c.steps,
      tips: c.story,
      credits: [
        ...earlier,
        { cook: c.by, change: earlier.length ? "Shared version" : "" },
      ],
    });
  }
  if (data?.format !== "morsel-1") invalid();
  return readCard(data);
}

// Agency's plain text family card. Only explicitly labeled fields are read.
function parseTextCard(text: string) {
  const lines = text.trim().replace(/\r\n?/g, "\n").split("\n");
  function take(name: string) {
    const line = lines.shift();
    if (!line?.startsWith(name + " /")) invalid();
    let value = line.slice(name.length + 2).trim();
    while (lines[0]?.startsWith("  ")) value += "\n" + lines.shift()!.slice(2);
    return value;
  }
  const title = take("Morsel"),
    by = take("Credit"),
    place = take("Place");
  const lineage = [];
  while (lines[0]?.startsWith("Based on /"))
    lineage.push({
      title: take("Based on"),
      by: take("By"),
      place: take("From"),
    });
  const source = lines[0]?.startsWith("Recipe /")
    ? { recipe: take("Recipe"), citation: take("Source") }
    : undefined;
  const story = take("Story"),
    ingredients = take("Ingredients"),
    steps: string[] = [];
  while (lines[0]?.startsWith(steps.length + 1 + ". "))
    steps.push(lines.shift()!.replace(/^\d+\. /, ""));
  if (lines[0]) invalid();
  return {
    format: "morsel-card-v1",
    card: {
      kind: "family",
      title,
      by,
      place,
      lineage,
      source,
      story,
      ingredients,
      steps,
    },
  };
}
