# World cookbook

This directory contains public catalog fields in the gallery order of [Morsel v0.6.3](https://app.agency/@tyler/morsel). Keep the 24 featured illustrations first in `family.json`, followed by the other family entries. The starter gallery follows in `starters.json` order.

- `starters.json` holds 12 published dishes. The bylines and stories are fictional. Each step has a title, ingredients, method and cue. Chicken adobo alone has a published portion calculator. A null serving count preserves fixed quantities.
- `places.json` uses the published map positions for those starters. Artwork in `public/cookbook` includes the three starter photos, nine rendered plate illustrations and the equirectangular land layer.
- `family.json` contains the 194 public IDs, dish titles, cooks and source citations verified on the [contributor site](https://morsel-cooks.tylerjamesbridges.chatgpt.site/). Each ID selects its original `-thumb.webp` and `-full.webp` in `public/cookbook/family/`. Open Agency for ingredients and steps.

Keep the catalog separate from wallet purchases. Match by ID, including in contributor links. Never resolve a card by dish title. Imported credits are supplied by cooks. Matching a catalog source does not verify the identity of a person.

Personal data stays in browser storage. The only data in a contributor link is the public recipe ID and requested view. To test the cookbook without seeding a database, run `npm run test:e2e -- world.spec.ts` against a local server. The spec uses isolated browser contexts and intercepts feed and creator requests.

## Cover Studio

Run `npm ci` from the repository root. Save one recipe or an array of recipes in a JSON file outside the checkout. Use a stable, unique `id`, a `name`, an `ingredients` array of strings and optional `steps` as strings. For example, using the published starter:

```json
{
  "id": "chicken-adobo",
  "name": "Chicken adobo",
  "ingredients": [
    "4 chicken thighs",
    "4 tbsp soy sauce",
    "4 tbsp cane vinegar",
    "180 ml water",
    "8 cloves crushed garlic",
    "1 tsp black peppercorns",
    "2 bay leaves"
  ]
}
```

```sh
npm run covers -- ../recipes.json
npm run covers -- ../recipes.json out/alternate 1
```

The first command draws locally in `out/cover-studio/`. The second selects variation 1 in another directory. Each run writes `manifest.json` and reuses unchanged images with matching checksums. Check the latest manifest: an unsupported dish gets `needs-review` and no new artwork. Extend the rules in `tools/cover-studio/plan.mjs` and the drawing in `engine.mjs` for new dishes.

Review the 384 × 296 thumbnail and 960 × 960 detail image under `assets/` before publishing. Copy only approved pairs into the public catalog, matched by recipe ID. Keep source recipes and draft manifests out of Git. The command never updates the website automatically.
