"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { loadBrowserDictionary } from "./browser-dictionary";
import type { RankedSearchResult } from "./dictionary-search";
import { SearchForm } from "./search-form";
import type { SearchQuery } from "./search-index";
import { SearchResults } from "./search-results";

type Dictionary = Awaited<ReturnType<typeof loadBrowserDictionary>>;
type Outcome =
  | { query: SearchQuery; status: "error" }
  | {
      query: SearchQuery;
      status: "ready";
      dictionary: Dictionary;
      results: RankedSearchResult[];
    };

function subscribeToLocation(notify: () => void) {
  window.addEventListener("popstate", notify);
  return () => window.removeEventListener("popstate", notify);
}

function readQuery(search: string): SearchQuery | undefined {
  const params = new URLSearchParams(search);
  const text = params.get("q");
  if (!text?.trim()) return;

  const direction =
    params.get("direction") === "english-to-falam"
      ? "english-to-falam"
      : "falam-to-english";
  return { direction, text };
}

function searchStatus(outcome: Outcome | null) {
  if (!outcome) return "Loading the dictionary…";
  if (outcome.status === "error") return "The dictionary could not load.";
  if (outcome.dictionary.entries.length === 0) {
    return "The dictionary has no verified entries yet.";
  }
  if (outcome.results.length === 0) return "No matching entries.";
  return outcome.results.length === 1
    ? "1 entry found."
    : outcome.results.length + " entries found.";
}

export function DictionarySearch() {
  const locationSearch = useSyncExternalStore(
    subscribeToLocation,
    () => window.location.search,
    () => "",
  );
  const locationQuery = useMemo(
    () => readQuery(locationSearch),
    [locationSearch],
  );
  const [submitted, setSubmitted] = useState<{
    query: SearchQuery;
    search: string;
  }>();
  const query =
    submitted?.search === locationSearch ? submitted.query : locationQuery;
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const latestOutcome = outcome?.query === query ? outcome : null;
  const dictionary = useRef<Promise<Dictionary> | null>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!query) return;
    let current = true;

    // Keep both the in-flight and resolved promise. A failed request can be retried.
    dictionary.current ??= loadBrowserDictionary().catch((error: unknown) => {
      dictionary.current = null;
      throw error;
    });
    void dictionary.current.then(
      (service) => {
        if (!current) return;
        setOutcome({
          query,
          status: "ready",
          dictionary: service,
          results: service.search(query),
        });
      },
      () => {
        if (current) setOutcome({ query, status: "error" });
      },
    );

    return () => {
      current = false;
    };
  }, [query]);

  function submit(nextQuery: SearchQuery) {
    const url = new URL(window.location.href);
    url.searchParams.set("q", nextQuery.text);
    url.searchParams.set("direction", nextQuery.direction);
    window.history.replaceState(null, "", url);
    setSubmitted({ query: nextQuery, search: url.search });
  }

  return (
    <section
      id="dictionary"
      aria-labelledby="dictionary-heading"
      className="mt-4 sm:mt-8"
    >
      <div className="border-l-4 border-accent bg-surface p-4 sm:p-7 lg:px-9">
        <div className="max-w-3xl">
          <h2
            id="dictionary-heading"
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Dictionary search
          </h2>
          <p className="mt-2 text-sm leading-relaxed">
            Search by Falam headword or English meaning.
          </p>
          <noscript>
            <p className="mt-2 text-sm">
              Dictionary search requires JavaScript.
            </p>
          </noscript>
          <SearchForm initialQuery={locationQuery} onSearch={submit} />
        </div>
      </div>

      <div className="max-w-3xl">
        {query && (
          <h2
            ref={resultsHeading}
            tabIndex={-1}
            className="mt-6 text-xl font-semibold tracking-tight sm:text-2xl"
          >
            Search results
          </h2>
        )}
        <div role="status" className={query ? "mt-2 wrap-anywhere" : undefined}>
          {query && (
            <>
              <p className="font-medium">{searchStatus(latestOutcome)}</p>
              <p className="mt-1 text-sm whitespace-pre-wrap">
                {query.direction === "falam-to-english"
                  ? "Falam–English"
                  : "English–Falam"}{" "}
                for “{query.text}”
              </p>
            </>
          )}
        </div>
        {query && latestOutcome?.status === "error" && (
          <button
            className="mt-3 min-h-11 cursor-pointer rounded-control border border-accent px-4 text-sm font-semibold hover:bg-surface"
            type="button"
            onClick={() => {
              resultsHeading.current?.focus();
              setSubmitted({ query: { ...query }, search: locationSearch });
            }}
          >
            Retry
          </button>
        )}
        {latestOutcome?.status === "ready" &&
          latestOutcome.results.length > 0 && (
            <SearchResults
              dictionary={latestOutcome.dictionary}
              results={latestOutcome.results}
            />
          )}
      </div>
    </section>
  );
}
