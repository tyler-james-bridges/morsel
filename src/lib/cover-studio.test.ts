import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { starters } from "./cookbook";

it("renders a published dish locally, reuses valid images and flags missing ingredients", () => {
  const dir = mkdtempSync(join(tmpdir(), "cover-studio-"));
  try {
    const input = join(dir, "recipes.json");
    const adobo = starters.find((dish) => dish.id === "chicken-adobo")!;
    const dish = {
      id: adobo.id,
      name: adobo.title,
      ingredients: adobo.ingredients,
    };
    const run = (variant = 0) =>
      JSON.parse(
        execFileSync(
          process.execPath,
          ["tools/cover-studio/cli.mjs", input, dir, String(variant)],
          {
            encoding: "utf8",
          },
        ),
      );
    writeFileSync(
      input,
      JSON.stringify([
        dish,
        { name: dish.name, id: "incomplete", ingredients: [] },
      ]),
    );
    expect(run()).toMatchObject({ rendered: 1, review: 1 });
    const [cover, held] = JSON.parse(
      readFileSync(join(dir, "manifest.json"), "utf8"),
    );
    expect(cover.thumb).toMatchObject({
      file: "chicken-adobo-thumb.webp",
      w: 384,
      h: 296,
    });
    expect(cover.full).toMatchObject({
      file: "chicken-adobo-full.webp",
      w: 960,
      h: 960,
    });
    expect(held.status).toBe("needs-review");
    expect(held).not.toHaveProperty("thumb");
    const thumbnail = join(dir, "assets", cover.thumb.file);
    const original = readFileSync(thumbnail);
    expect(run().hits).toBe(1);
    writeFileSync(thumbnail, "");
    expect(run().rendered).toBe(1);
    expect(readFileSync(thumbnail).equals(original)).toBe(true);
    run(1);
    expect(readFileSync(thumbnail).equals(original)).toBe(false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
