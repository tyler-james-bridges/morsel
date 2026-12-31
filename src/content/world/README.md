# World cookbook

This directory contains public catalog fields for [Morsel v0.6.2](https://app.agency/@tyler/morsel).

- `starters.json` holds 12 published dishes. The bylines and stories are fictional. Each step has a title, ingredients, method and cue. Chicken adobo alone has a published portion calculator. A null serving count preserves fixed quantities.
- `places.json` uses the published map positions for those starters. Artwork in `public/cookbook` includes the three starter photos, nine rendered plate illustrations and the equirectangular land layer.
- `family.json` contains the 194 public IDs, dish titles, cooks and source citations verified on the [contributor site](https://morsel-cooks.tylerjamesbridges.chatgpt.site/). These entries open on Agency for cooking. The index does not contain ingredients, steps, location notes or cover images.

Keep the catalog separate from wallet purchases. Match by ID, including in contributor links. Never resolve a card by dish title. Imported credits are supplied by cooks. Matching a catalog source does not verify the identity of a person.

Personal data stays in browser storage. The only data in a contributor link is the public recipe ID and requested view. To test the cookbook without seeding a database, run `npm run test:e2e -- world.spec.ts` against a local server. The spec uses isolated browser contexts and intercepts feed and creator requests.
