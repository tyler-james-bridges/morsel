import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderBatch } from "./covers.mjs";

const [input, output = "out/cover-studio", variant = "0"] =
  process.argv.slice(2);
if (!input) {
  throw Error(
    "Usage: npm run covers -- recipes.json [output-directory] [variation]",
  );
}
const recipes = JSON.parse(readFileSync(input, "utf8"));
const { rendered, hits, review } = renderBatch(
  recipes,
  output,
  Number(variant),
);
console.log(
  JSON.stringify({
    rendered,
    hits,
    review,
    manifest: resolve(output, "manifest.json"),
  }),
);
