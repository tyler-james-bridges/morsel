import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import { makeIllustrator } from "./engine.mjs";
import { plan, mediaVersion } from "./plan.mjs";

const digest = (b) => createHash("sha256").update(b).digest("hex");
const artHash = digest(
  Buffer.concat(
    ["engine.mjs", "plan.mjs", "covers.mjs"].map((f) =>
      fs.readFileSync(new URL(f, import.meta.url)),
    ),
  ),
);
const thumb = Object.freeze({ w: 384, h: 296, q: 77 }),
  full = Object.freeze({ w: 960, h: 960, q: 84 });
function image(canvas, format) {
  const { w, h, q } = format,
    output = createCanvas(w, h),
    ctx = output.getContext("2d"),
    size = canvas.width;
  ctx.imageSmoothingQuality = "high";
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(
    canvas,
    0,
    (size - (size * h) / w) / 2,
    size,
    (size * h) / w,
    0,
    0,
    w,
    h,
  );
  return output.toBuffer("image/webp", q);
}
export function renderBatch(input, output, variant = 0) {
  const dest = path.resolve(output),
    assets = path.join(dest, "assets"),
    manifest = path.join(dest, "manifest.json");
  const known = fs.existsSync(manifest)
    ? JSON.parse(fs.readFileSync(manifest, "utf8"))
    : [];
  const items = (Array.isArray(input) ? input : [input]).map((item) =>
    plan(item, variant),
  );
  if (new Set(items.map((s) => s.id.toLowerCase())).size !== items.length)
    throw Error("Duplicate recipe ID");
  fs.mkdirSync(assets, { recursive: true, mode: 0o700 });
  let render,
    rendered = 0,
    hits = 0;
  const result = items.map((spec) => {
    const { id, name, seed, kind, tone, status, cues } = spec;
    const record = {
      id,
      name,
      kind,
      tone,
      status,
      seed,
      variant,
      version: mediaVersion,
      cues,
    };
    if (status !== "draft") return record;
    const fingerprint = digest(JSON.stringify([spec, artHash, thumb, full]));
    const saved = known.find(
      (r) => r.id === id && r.fingerprint === fingerprint,
    );
    if (
      saved &&
      ["thumb", "full"].every((k) => {
        const file = path.join(assets, id + "-" + k + ".webp");
        return (
          fs.existsSync(file) &&
          digest(fs.readFileSync(file)) === saved[k]?.sha256
        );
      })
    ) {
      hits++;
      return saved;
    }
    render ??= makeIllustrator(createCanvas(1280, 1280), createCanvas);
    const canvas = render(spec);
    for (const [size, format] of Object.entries({ thumb, full })) {
      const bytes = image(canvas, format),
        file = id + "-" + size + ".webp";
      fs.writeFileSync(path.join(assets, file), bytes, { mode: 0o600 });
      record[size] = {
        file,
        w: format.w,
        h: format.h,
        bytes: bytes.length,
        sha256: digest(bytes),
      };
    }
    rendered++;
    return { ...record, fingerprint };
  });
  const newFile = manifest + ".tmp-" + process.pid;
  fs.writeFileSync(newFile, JSON.stringify(result, null, 2) + "\n", {
    mode: 0o600,
  });
  fs.renameSync(newFile, manifest);
  return {
    rendered,
    hits,
    review: result.filter((s) => s.status === "needs-review").length,
    items: result,
  };
}
