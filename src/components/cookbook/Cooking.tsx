import { Card, feedback, scale, shareCard } from "@/lib/cookbook";
export type Progress = { step: number; servings: number; tips: boolean };

function download(card: Card) {
  const url = URL.createObjectURL(
    new Blob([shareCard(card)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "morsel.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Cooking({
  card,
  current,
  update,
  adapt,
}: {
  card: Card;
  current?: Progress;
  update: (p?: Progress) => void;
  adapt: () => void;
}) {
  const progress = current ?? { servings: card.servings, step: 0, tips: false };
  const { step, servings, tips } = progress;
  const cook = card.credits.at(-1)!.cook;
  return (
    <>
      <p>
        By {cook} · Source {card.source}
      </p>
      <div className="grid gap-6 md:grid-cols-2 my-6">
        <section>
          <h3>Ingredients</h3>
          <div className="flex gap-3 items-center my-3">
            <button
              aria-label="Decrease servings"
              disabled={servings === 1}
              onClick={() => update({ ...progress, servings: servings - 1 })}
            >
              −
            </button>
            <span>{servings} servings</span>
            <button
              aria-label="Increase servings"
              disabled={servings === 999}
              onClick={() => update({ ...progress, servings: servings + 1 })}
            >
              +
            </button>
          </div>
          {servings !== card.servings && (
            <p>
              Only leading numbers scale. Check other quantities against the
              original {card.servings} servings.
            </p>
          )}
          <ul className="list-disc pl-5">
            {card.ingredients.map((line, i) => (
              <li key={i}>{scale(line, servings / card.servings)}</li>
            ))}
          </ul>
        </section>
        <section className="bg-paper-2 p-5" aria-live="polite">
          <h3>
            Step {step + 1} of {card.steps.length}
          </h3>
          <p className="text-xl my-5">{card.steps[step]}</p>
          {card.tips && (
            <>
              <button
                aria-expanded={tips}
                onClick={() => update({ ...progress, tips: !tips })}
              >
                {tips ? "Hide tips" : "Show tips"}
              </button>
              {tips && <p className="whitespace-pre-wrap">{card.tips}</p>}
            </>
          )}
          <div className="flex gap-2 mt-5">
            <button
              disabled={!step}
              onClick={() => update({ ...progress, step: step - 1 })}
            >
              Previous
            </button>
            {step + 1 < card.steps.length ? (
              <button
                className="primary"
                onClick={() => update({ ...progress, step: step + 1 })}
              >
                Next step
              </button>
            ) : (
              <button className="primary" onClick={() => update()}>
                Finish cooking
              </button>
            )}
          </div>
        </section>
      </div>
      <button onClick={adapt}>Make my version</button>
      <details>
        <summary>Share recipe</summary>
        <p>
          The file includes ingredients, steps, tips, source and all cook
          credits. Send it only to people you choose.
        </p>
        <button onClick={() => download(card)}>Download recipe card</button>
      </details>
      <details>
        <summary>Other kitchens</summary>
        <ol>
          {card.credits.map((c, i) => (
            <li key={i}>
              <strong>{c.cook}</strong> · {c.change || "Original cook"}
            </li>
          ))}
        </ol>
        <label>
          Thank the cook · copy and send privately
          <input
            readOnly
            onFocus={(e) => e.target.select()}
            value={"Thank you, " + cook + ", for sharing " + card.title + "!"}
          />
        </label>
        <a href={feedback + "/issues/new?template=recipe.yml"}>
          Submit changes for public review
        </a>
      </details>
    </>
  );
}
