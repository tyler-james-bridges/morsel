export const agency = "https://app.agency/@tyler/morsel";
export const feedback =
  "https://github.com/tyler-james-bridges/morsel-feedback";

type Entry = { id: string; title: string; place: string };
export type Credit = { cook: string; change: string };
export type Card = Entry & {
  source: string;
  servings: number;
  ingredients: string[];
  steps: string[];
  tips: string;
  credits: Credit[];
};
export type Dish = Card | Entry;
export const complete = (dish: Dish): dish is Card => "steps" in dish;

// Agency v0.3.4 release notes. These are local index keys, not Agency recipe IDs.
export const places = [
  { name: "Cebu City, Philippines", lat: 10.32, lon: 123.89 },
  { name: "Puebla, Mexico", lat: 19.04, lon: -98.21 },
];
export const starters: Entry[] = [
  { id: "listing-adobo", title: "Chicken adobo", place: places[0].name },
  { id: "listing-fritters", title: "Banana fritters", place: places[0].name },
  { id: "listing-tostadas", title: "Bean tostadas", place: places[1].name },
];
function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("yoghurt", "yogurt");
}
export function matches(dish: Dish, query: string) {
  const haystack = normalize(
    [
      dish.title,
      dish.place,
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
    !c.servings ||
    !Number.isInteger(c.servings) ||
    c.servings < 1 ||
    c.servings > 999 ||
    !Array.isArray(c.credits) ||
    !c.credits.length ||
    c.credits.length > 100
  )
    invalid();
  const card = {
    id,
    title: field(c.title),
    place: field(c.place),
    source: field(c.source),
    ingredients: list(c.ingredients),
    steps: list(c.steps),
    tips: field(c.tips, true),
    servings: c.servings,
    credits: c.credits.map((credit, i) => ({
      cook: field(credit?.cook),
      change: field(credit?.change, i === 0),
    })),
  };
  if (new TextEncoder().encode(JSON.stringify(card, null, 2)).length > 199900)
    invalid();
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
  const data = JSON.parse(text);
  if (data?.format !== "morsel-1") invalid();
  return readCard(data);
}
