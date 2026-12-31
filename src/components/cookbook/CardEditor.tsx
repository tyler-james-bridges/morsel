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
  const [review, setReview] = useState<Card>();
  const [error, setError] = useState("");
  const [paste, setPaste] = useState("");
  function receive(text: string) {
    try {
      setReview(importCard(text));
    } catch {
      setError("Choose a valid Morsel JSON card under 200 KB.");
    }
  }
  if (review)
    return (
      <section>
        <h2>Review card</h2>
        <h3>{review.title}</h3>
        <p>
          {review.place} · {review.source}
        </p>
        {review.credits.map((credit, i) => (
          <p key={i}>
            {credit.cook} {credit.change}
          </p>
        ))}
        <ul>
          {review.ingredients.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
        <ol>
          {review.steps.map((line, i) => (
            <li key={i}>
              {i + 1}. {line}
            </li>
          ))}
        </ol>
        <p>{review.tips}</p>
        <button onClick={() => setReview(undefined)}>Cancel</button>
        <button className="primary" onClick={() => save(review)}>
          Save private copy
        </button>
      </section>
    );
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
            if (
              parent &&
              lines("steps").join(" ") === parent.steps.join(" ") &&
              lines("ingredients").join(" ") === parent.ingredients.join(" ")
            ) {
              setError("Change an ingredient or step to make your version.");
              return;
            }
            save(
              readCard({
                title: get("title"),
                origin: parent?.origin,
                place: get("place"),
                source: get("source"),
                servings:
                  parent?.servings === null ? null : Number(get("servings")),
                ingredients: lines("ingredients"),
                steps: lines("steps"),
                tips: get("tips"),
                credits: [
                  ...(parent?.credits ?? []),
                  {
                    cook: get("cook"),
                    change: get("change"),
                    title: get("title"),
                    place: get("place"),
                  },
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
        {parent?.servings !== null && (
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
        )}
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
