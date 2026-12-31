"use client";
import { useEffect, useState, useRef } from "react";
import {
  agency,
  Card,
  complete,
  feedback,
  matches,
  places,
  starters,
} from "@/lib/cookbook";
import Cooking, { Progress } from "./Cooking";
import CardEditor from "./CardEditor";
import styles from "./world.module.css";

type Book = {
  cards: Card[];
  bookmarks: string[];
  selected?: string;
  progress: Record<string, Progress>;
};
const empty: Book = { cards: [], bookmarks: [], progress: {} };
const key = "morsel.cookbook.v1";

export default function World() {
  const snapshot = useRef<string | null>(null);
  const [book, setBook] = useState<Book>(empty);
  const [error, setError] = useState("");
  const [mine, setMine] = useState(false);
  const [editing, setEditing] = useState(false);
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState("");
  const [collection, setCollection] = useState("");
  const [map, setMap] = useState(false);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        const data = JSON.parse(stored);
        if (
          !Array.isArray(data?.cards) ||
          !Array.isArray(data?.bookmarks) ||
          !data.progress
        )
          throw new Error();
        snapshot.current = stored;
        queueMicrotask(() => setBook(data));
      }
    } catch {
      queueMicrotask(() => setError("Could not open local storage."));
    }
  }, []);
  function change(patch: Partial<Book>) {
    const next = { ...book, ...patch };
    setBook(next);
    try {
      if (localStorage.getItem(key) !== snapshot.current) {
        setError(
          "The saved cookbook changed in another tab or could not be read. Download new cards and refresh before saving.",
        );
        return;
      }
      const serialized = JSON.stringify(next);
      localStorage.setItem(key, serialized);
      snapshot.current = serialized;
      setError("");
    } catch {
      setError(
        "Changes are only in memory. Download your cards before leaving.",
      );
    }
  }
  const dishes = [...starters, ...book.cards];
  const active = dishes.find((d) => d.id === book.selected);
  const saved = (id: string) => book.bookmarks.includes(id);
  const results = dishes.filter(
    (d) =>
      (!mine || complete(d) || saved(d.id)) &&
      (!place || d.place === place) &&
      (!collection || collection === (complete(d) ? "My cards" : "Starters")) &&
      matches(d, query),
  );
  function browse(personal: boolean) {
    setMine(personal);
    setQuery("");
    setPlace("");
    setCollection("");
    setEditing(false);
    setMap(false);
    change({ selected: undefined });
  }
  function open(id?: string) {
    change({ selected: id });
    document.getElementById("cookbook")?.scrollIntoView();
  }
  function bookmark(id: string) {
    return (
      <button
        aria-pressed={saved(id)}
        onClick={() =>
          change({
            bookmarks: saved(id)
              ? book.bookmarks.filter((x) => x !== id)
              : [...book.bookmarks, id],
          })
        }
      >
        {saved(id) ? "Bookmarked" : "Bookmark"}
      </button>
    );
  }
  return (
    <section className={styles.world} id="cookbook">
      <div className="flex flex-wrap gap-2 justify-between items-center border-b-2 pb-3">
        <button aria-pressed={!mine} onClick={() => browse(false)}>
          World cookbook
        </button>
        <button aria-pressed={mine} onClick={() => browse(true)}>
          My cookbook
        </button>
        <a href="#feed">Marketplace ↓</a>
      </div>
      {error && <p role="alert">{error}</p>}
      {editing ? (
        <CardEditor
          parent={active && complete(active) ? active : undefined}
          cancel={() => setEditing(false)}
          save={(card) => {
            change({ cards: [card, ...book.cards], selected: card.id });
            setEditing(false);
            setQuery("");
            setCollection("");
            setPlace("");
            setMine(true);
          }}
        />
      ) : active ? (
        <article>
          <button onClick={() => open()}>← Browse recipes</button>
          <h2>{active.title}</h2>
          <p>{active.place}</p>
          {bookmark(active.id)}
          {complete(active) ? (
            <Cooking
              card={active}
              current={book.progress[active.id]}
              adapt={() => setEditing(true)}
              update={(p) => {
                const progress = { ...book.progress };
                if (p) progress[active.id] = p;
                else delete progress[active.id];
                change({ progress, ...(!p ? { selected: undefined } : {}) });
              }}
            />
          ) : (
            <p className="my-6">
              This starter is listed in the Agency release notes.{" "}
              <a href={agency}>Open Morsel on Agency</a> and search for{" "}
              {active.title} to cook it.
            </p>
          )}
        </article>
      ) : (
        <>
          <h1 className="display display-tight">
            {mine ? "My cookbook" : "World cookbook"}
          </h1>
          {mine ? (
            <>
              <p>
                Cards and bookmarks stay in this browser. Anyone using this
                browser profile can see them.
              </p>
              <button className="primary" onClick={() => setEditing(true)}>
                Add a recipe or open a shared card
              </button>
            </>
          ) : (
            <p>
              Explore 194 illustrated family recipes from Kitchen Treasures and
              12 starters <a href={agency}>on Agency ↗</a>. Browse three starter
              listings here or cook from your own cards.
            </p>
          )}
          {book.cards
            .filter((c) => book.progress[c.id])
            .map((c) => (
              <button key={c.id} onClick={() => open(c.id)}>
                Resume {c.title} · {c.credits.at(-1)?.cook} · Step{" "}
                {book.progress[c.id].step + 1}
              </button>
            ))}
          <div className="grid gap-2 md:grid-cols-[2fr_1fr_1fr] my-5">
            <input
              type="search"
              aria-label="Search recipes"
              placeholder="Search by dish, ingredient or cook"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.nativeEvent.isComposing &&
                  results.length
                )
                  open(results[0].id);
              }}
            />
            <select
              aria-label="Place"
              value={place}
              onChange={(e) => setPlace(e.target.value)}
            >
              <option value="">All places</option>
              {Array.from(new Set(dishes.map((d) => d.place))).map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
            <select
              aria-label="Collection"
              value={collection}
              onChange={(e) => setCollection(e.target.value)}
            >
              <option value="">All collections</option>
              <option>Starters</option>
              <option>My cards</option>
            </select>
          </div>
          <div className="flex gap-2 items-center mb-4">
            <button aria-pressed={!map} onClick={() => setMap(false)}>
              Gallery
            </button>
            <button aria-pressed={map} onClick={() => setMap(true)}>
              Map
            </button>
            <span aria-live="polite">
              {results.length} {results.length === 1 ? "result" : "results"}
            </span>
          </div>
          {map && (
            <div className={styles.map} aria-label="Map of starter kitchens">
              <div
                className="flex justify-around pt-3 font-mono text-xs text-ink-2"
                aria-hidden="true"
              >
                <span>120° W</span>
                <span>0°</span>
                <span>120° E</span>
              </div>
              <div className="absolute top-1/2 w-full border-t border-dashed border-accent/50 text-center text-xs text-accent">
                Equator
              </div>
              {places.map((p) => (
                <button
                  key={p.name}
                  title={
                    p.name +
                    " · " +
                    p.lat +
                    "° N, " +
                    Math.abs(p.lon) +
                    (p.lon < 0 ? "° W" : "° E")
                  }
                  aria-pressed={place === p.name}
                  style={{
                    left: (p.lon + 180) / 3.6 + "%",
                    top: (90 - p.lat) / 1.8 + "%",
                  }}
                  onClick={() => setPlace(place === p.name ? "" : p.name)}
                >
                  ● {p.name.split(",")[0]}
                </button>
              ))}
              <small>Starter kitchens · select a pin to filter</small>
            </div>
          )}
          {!results.length && (
            <p>
              {mine && !book.cards.length && !book.bookmarks.length
                ? "Bookmark a dish or add your first card."
                : "No matches. Try another place or search."}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((d) => (
              <article key={d.id} className={styles.tile}>
                <small>
                  {complete(d) ? "My cards" : "Starters"} · {d.place}
                </small>
                <h3>
                  <button onClick={() => open(d.id)}>{d.title} ↗</button>
                </h3>
                <p>
                  {complete(d) ? d.credits.at(-1)?.cook : "Morsel on Agency"}
                </p>
                {bookmark(d.id)}
              </article>
            ))}
          </div>
        </>
      )}
      <footer className="flex gap-5 flex-wrap mt-8 border-t pt-5">
        <a href={feedback}>Help &amp; feedback</a>
        <a href={feedback + "/issues/new?template=recipe.yml"}>
          Contribute a recipe or correction (public)
        </a>
      </footer>
    </section>
  );
}
