"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  DictionaryLoadError,
  loadBrowserDictionary,
  type DictionaryLoadFailure,
} from "./browser-dictionary";
import { SearchForm } from "./search-form";
import type { SearchQuery } from "./search-index";
import { SearchResults } from "./search-results";

type Dictionary = Awaited<ReturnType<typeof loadBrowserDictionary>>;
type Outcome =
  | { status: "error"; query: SearchQuery; kind: DictionaryLoadFailure }
  | { status: "ready"; dictionary: Dictionary };

const emptyNotice = {
  title: "No verified entries yet",
  detail:
    "The first dictionary entries will be published after linguistic review.",
};
const noMatchNotice = {
  title: "No matching entries",
  detail:
    "Check your spelling, try a shorter query or change the search direction.",
};
const unreadableSnapshot = {
  title: "Dictionary temporarily unavailable",
  detail:
    "The dictionary data could not be read correctly. Please try again later.",
};
const loadNotices = {
  network: {
    title: "Unable to load the dictionary",
    detail: "Check your internet connection and try again.",
  },
  http: {
    title: "Dictionary temporarily unavailable",
    detail:
      "The website could not provide the dictionary. Please try again later.",
  },
  json: unreadableSnapshot,
  snapshot: unreadableSnapshot,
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
  const service = outcome?.status === "ready" ? outcome.dictionary : null;
  const results = useMemo(
    () => (query && service ? service.search(query) : undefined),
    [query, service],
  );
  const failure =
    outcome?.status === "error" && outcome.query === query
      ? loadNotices[outcome.kind]
      : undefined;
  const notice =
    failure ??
    (service?.entries.length === 0
      ? emptyNotice
      : results?.length === 0
        ? noMatchNotice
        : undefined);
  const dictionary = useRef<Promise<Dictionary> | null>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const isFalamQuery = query?.direction === "falam-to-english";
  const queryLanguage = isFalamQuery ? "cfm" : "en";
  const spokenQuery = query?.text.trim().replace(/\s+/gu, " ") ?? "";
  const preview = spokenQuery.match(/^.{1,40}/u)?.[0] ?? "";

  useEffect(() => {
    if (!query || service) return;
    let current = true;

    // Keep both the in-flight and resolved promise. A failed request can be retried.
    dictionary.current ??= loadBrowserDictionary().catch((error: unknown) => {
      dictionary.current = null;
      throw error;
    });
    void dictionary.current.then(
      (loaded) => {
        if (current) setOutcome({ status: "ready", dictionary: loaded });
      },
      (error: unknown) => {
        if (!current) return;
        setOutcome({
          query,
          status: "error",
          kind: error instanceof DictionaryLoadError ? error.kind : "snapshot",
        });
      },
    );

    return () => {
      current = false;
    };
  }, [query, service]);

  function submit(nextQuery: SearchQuery) {
    const url = new URL(window.location.href);
    url.searchParams.set("q", nextQuery.text);
    url.searchParams.set("direction", nextQuery.direction);
    window.history.replaceState(null, "", url);
    setSubmitted({ query: nextQuery, search: url.search });
  }

  return (
    <section id="dictionary" aria-label="Dictionary search">
      <div className="rounded-lg bg-ink px-4 py-6 text-canvas sm:px-8 sm:py-9 lg:py-10">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.14em] text-surface uppercase">
              Language without barriers
            </p>
            <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
              Discover the Falam language.
              <span className="sr-only"> Falam–English Dictionary</span>
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-surface sm:text-base">
              A free and open dictionary for our community.
            </p>
          </div>
          <noscript>
            <p className="mt-3 text-center text-sm text-surface">
              Dictionary search requires JavaScript.
            </p>
          </noscript>
          <SearchForm initialQuery={locationQuery} onSearch={submit} />
        </div>
      </div>

      <div className="mx-auto max-w-3xl">
        {query && (
          <h2
            ref={resultsHeading}
            tabIndex={-1}
            className="mt-6 text-xl font-semibold tracking-tight sm:mt-8 sm:text-2xl"
          >
            Search results
          </h2>
        )}
        <div
          role="status"
          aria-atomic="true"
          className={query ? "mt-2" : undefined}
        >
          {query &&
            (notice ? (
              <>
                <h3 className="font-semibold">{notice.title}</h3>
                <p className="mt-1 max-w-prose text-sm leading-relaxed">
                  {notice.detail}
                </p>
              </>
            ) : (
              <p className="font-medium">
                {results
                  ? results.length === 1
                    ? "1 entry found."
                    : `${results.length} entries found.`
                  : "Loading dictionary…"}
              </p>
            ))}
          {query && service && (
            <span className="sr-only">
              {" "}
              {isFalamQuery ? "Falam to English" : "English to Falam"} for “
              <span lang={queryLanguage}>
                {preview}
                {preview.length < spokenQuery.length ? "…" : ""}
              </span>
              ”.
            </span>
          )}
        </div>
        {query && (
          <p className="mt-1 text-sm wrap-anywhere whitespace-pre-wrap">
            {isFalamQuery ? "Falam–English" : "English–Falam"} for “
            <span lang={queryLanguage}>{query.text}</span>”
          </p>
        )}
        {query && failure && (
          <button
            className="mt-3 min-h-11 cursor-pointer rounded-control border border-accent bg-accent px-4 text-sm font-semibold text-canvas underline-offset-4 hover:underline"
            type="button"
            onClick={(event) => {
              if (document.activeElement === event.currentTarget) {
                resultsHeading.current?.focus();
              }
              setSubmitted({ query: { ...query }, search: locationSearch });
            }}
          >
            Try again
          </button>
        )}
        {service && results && results.length > 0 && (
          <SearchResults dictionary={service} results={results} />
        )}
      </div>
    </section>
  );
}
