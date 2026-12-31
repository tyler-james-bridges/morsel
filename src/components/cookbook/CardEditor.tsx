import { useState } from "react";
import { Card, importCard, readCard } from "@/lib/cookbook";

export default function CardEditor({
  parent,
  save,
  cancel,
}: {
  parent?: Card;
  save: (card: Card) => void;
  cancel: () => void;
}) {
  const [error, setError] = useState("");
  const [paste, setPaste] = useState("");
  function receive(text: string) {
    try {
      save(importCard(text));
    } catch {
      setError("Choose a valid Morsel JSON card under 200 KB.");
    }
  }
  return (
    <div>
      <button onClick={cancel}>← Cancel</button>
      <h2>{parent ? "Make my version" : "Add a recipe"}</h2>
      {!parent && (
        <details>
          <summary>Open a shared card</summary>
          <input
            aria-label="Import file"
            type="file"
            accept=".json,application/json"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                receive(file.size <= 200000 ? await file.text() : "");
              } catch {
                setError("Could not read this file.");
              }
            }}
          />
          <label>
            Paste a card
            <textarea
              value={paste}
              onChange={(e) => setPaste(e.target.value)}
            />
          </label>
          <button onClick={() => receive(paste)}>Import card</button>
        </details>
      )}
      {error && <p role="alert">{error}</p>}
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const get = (name: string) => String(form.get(name) ?? "").trim();
          const lines = (name: string) =>
            get(name)
              .split("\n")
              .map((x) => x.trim())
              .filter(Boolean);
          try {
            save(
              readCard({
                title: get("title"),
                place: get("place"),
                source: get("source"),
                servings: Number(get("servings")),
                ingredients: lines("ingredients"),
                steps: lines("steps"),
                tips: get("tips"),
                credits: [
                  ...(parent?.credits ?? []),
                  { cook: get("cook"), change: get("change") },
                ],
              }),
            );
          } catch {
            setError(
              "Check each field and enter one ingredient or step per line.",
            );
          }
        }}
      >
        <label>
          Dish
          <input name="title" required defaultValue={parent?.title} />
        </label>
        <label>
          Place
          <input name="place" required defaultValue={parent?.place} />
        </label>
        <label>
          Cook to credit
          <input name="cook" required />
        </label>
        <label>
          Source
          <input
            name="source"
            required
            readOnly={!!parent}
            defaultValue={parent?.source}
          />
        </label>
        <label>
          Servings
          <input
            name="servings"
            type="number"
            min="1"
            max="999"
            required
            defaultValue={parent?.servings ?? 2}
          />
        </label>
        {parent && (
          <label>
            What changed?
            <input name="change" required />
          </label>
        )}
        <label className="sm:col-start-1">
          Ingredients · one per line
          <textarea
            name="ingredients"
            required
            rows={5}
            defaultValue={parent?.ingredients.join("\n")}
          />
        </label>
        <label>
          Steps · one per line
          <textarea
            name="steps"
            required
            rows={5}
            defaultValue={parent?.steps.join("\n")}
          />
        </label>
        <label className="sm:col-span-2">
          Cooking tips
          <textarea name="tips" defaultValue={parent?.tips} />
        </label>
        <button className="primary">Save to My cookbook</button>
      </form>
    </div>
  );
}
