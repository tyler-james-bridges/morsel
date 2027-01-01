"use client";
import { useEffect, useState, useRef } from "react";
import {
  agency,
  Card,
  complete,
  feedback,
  matches,
  contributor,
  collection as group,
  starterInfo,
  catalog,
} from "@/lib/cookbook";
import places from "@/content/world/places.json";
import Image from "next/image";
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
  const dishes = [...catalog, ...book.cards];
  const active = dishes.find((d) => d.id === book.selected);
  const saved = (id: string) => book.bookmarks.includes(id);
  const results = dishes.filter(
    (d) =>
      (!mine || group(d) === "My cards" || saved(d.id)) &&
      (!place || (d.country || d.place) === place) &&
      (!collection || collection === group(d)) &&
      matches(d, query),
  );
  const shelves = mine
    ? [{ title: "", hint: "", items: results }]
    : [
        {
          title: "Family recipes",
          hint: "Cook on Agency",
          items: results.filter((d) => group(d) === "Kitchen Treasures"),
        },
        {
          title: "Starter recipes",
          hint: "Cook here",
          items: results.filter((d) => group(d) === "Starters"),
        },
        {
          title: "My cards",
          hint: "",
          items: results.filter((d) => group(d) === "My cards"),
        },
      ].filter((shelf) => shelf.items.length);
  const points = Object.entries(places);
  function pick(country: string) {
    setPlace(country === place ? "" : country);
    setCollection("");
    setQuery("");
  }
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
      <div className="flex flex-wrap gap-2 items-center pb-1">
        <button aria-pressed={!mine} onClick={() => browse(false)}>
          World cookbook
        </button>
        <button aria-pressed={mine} onClick={() => browse(true)}>
          My cookbook
        </button>
        <a className="ml-auto" href="#feed">
          Marketplace ↓
        </a>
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
          {active.art && (
            <Image
              src={active.detailArt ?? active.art}
              loading="eager"
              alt=""
              width={320}
              height={320}
              unoptimized
              className="mt-4 h-auto w-full max-w-80 rounded-2xl"
            />
          )}
          <h2>{active.title}</h2>
          <p>{active.place}</p>
          {bookmark(active.id)}
          {active.origin && (
            <div className="flex gap-4 flex-wrap mt-5">
              <a
                href={contributor(active.origin, "browse")}
                target="_blank"
                rel="noreferrer"
              >
                Other kitchens ↗
              </a>
              {active.id === active.origin ? (
                <a
                  href={contributor(active.id, "thanks")}
                  target="_blank"
                  rel="noreferrer"
                >
                  Say thanks to {active.cook} ↗
                </a>
              ) : (
                <a
                  href={contributor(active.origin, "share")}
                  target="_blank"
                  rel="noreferrer"
                >
                  Share my version for review ↗
                </a>
              )}
              {!complete(active) && (
                <a
                  href={contributor(active.id, "claim")}
                  target="_blank"
                  rel="noreferrer"
                >
                  Claim credit ↗
                </a>
              )}
            </div>
          )}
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
              By {active.cook} · {active.source}
              <br />
              For ingredients and steps,{" "}
              <a href={agency} target="_blank" rel="noreferrer">
                open Morsel on Agency
              </a>{" "}
              and ask for “{active.title}” by {active.cook}.<br />
              <code>Open #{active.id}</code>
            </p>
          )}
        </article>
      ) : (
        <>
          <div className={styles.arrival} data-expanded={map || mine}>
            <div>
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
                <p>Pick a dish for step-by-step help.</p>
              )}
            </div>
            {!mine && (
              <div className={styles.map} aria-label="Map of starter kitchens">
                {points.map(([country, [lon, lat]]) => (
                  <button
                    key={country}
                    aria-label={country}
                    title={country}
                    aria-pressed={country === place}
                    onClick={() => pick(country)}
                    style={{
                      left: 50 + lon / 3.6 + "%",
                      top: ((143 - (lat * 600) / 360) / 245) * 100 + "%",
                    }}
                  />
                ))}
              </div>
            )}
          </div>
          {map && !mine && (
            <div className="flex gap-2 flex-wrap my-4">
              {points.map(([country]) => (
                <button
                  key={country}
                  aria-pressed={country === place}
                  onClick={() => pick(country)}
                >
                  {country}
                </button>
              ))}
            </div>
          )}
          {dishes
            .filter(complete)
            .filter((c) => book.progress[c.id])
            .map((c) => (
              <button key={c.id} onClick={() => open(c.id)}>
                Resume {c.title} · {c.credits.at(-1)?.cook} · Step{" "}
                {book.progress[c.id].step + 1}
              </button>
            ))}
          <div className="grid grid-cols-2 gap-2 md:grid-cols-[2fr_1fr_1fr] my-3">
            <input
              type="search"
              className="col-span-2 md:col-span-1"
              aria-label="Search recipes"
              placeholder="Search by dish, ingredient or cook"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                e.preventDefault();
                if (results.length === 1) open(results[0].id);
                else
                  document
                    .querySelector<HTMLButtonElement>(
                      "#cookbook article button",
                    )
                    ?.focus();
              }}
            />
            <select
              aria-label="Place"
              value={place}
              onChange={(e) => setPlace(e.target.value)}
            >
              <option value="">All places</option>
              {Array.from(
                new Set(
                  dishes
                    .map((d) => d.country || d.place)
                    .filter(Boolean)
                    .sort(),
                ),
              ).map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
            <select
              aria-label="Collection"
              value={collection}
              onChange={(e) => setCollection(e.target.value)}
            >
              <option value="">All collections</option>
              <option>Kitchen Treasures</option>
              <option>Starters</option>
              <option>My cards</option>
            </select>
          </div>
          <div className="flex gap-2 items-center mb-4">
            {!mine && (
              <>
                <button aria-pressed={!map} onClick={() => setMap(false)}>
                  Gallery
                </button>
                <button aria-pressed={map} onClick={() => setMap(true)}>
                  Map
                </button>
              </>
            )}
            <span aria-live="polite">
              {results.length} {results.length === 1 ? "result" : "results"}
            </span>
          </div>
          {!results.length && (
            <p>
              {mine && !book.cards.length && !book.bookmarks.length
                ? "Bookmark a dish or add your first card."
                : "No matches. Try another place or search."}
            </p>
          )}
          {shelves.map(({ title, hint, items }) => (
            <section key={title} className={styles.shelf}>
              {title && (
                <div className={styles.heading}>
                  <h2>{title}</h2>
                  {hint && <span>{hint}</span>}
                </div>
              )}
              <div className={styles.tiles}>
                {items.map((d) => (
                  <article key={d.id} className={styles.tile}>
                    <button className={styles.open} onClick={() => open(d.id)}>
                      {d.art && (
                        <Image
                          src={d.art}
                          loading={d === results[0] ? "eager" : "lazy"}
                          alt=""
                          width={384}
                          height={296}
                          unoptimized
                        />
                      )}
                      {d.place && <small>{d.place}</small>}
                      <strong>{d.galleryTitle ?? d.title}</strong>
                      <span>
                        {complete(d) ? d.credits.at(-1)?.cook : d.cook}
                        {starterInfo.has(d.id) &&
                          ` · ${starterInfo.get(d.id)?.time}`}
                      </span>
                    </button>
                    {bookmark(d.id)}
                  </article>
                ))}
              </div>
              {title === "Starter recipes" && (
                <p className={styles.note}>
                  Starter cooks and stories are fictional.
                </p>
              )}
            </section>
          ))}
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
