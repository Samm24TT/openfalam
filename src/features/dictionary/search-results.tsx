import type { loadBrowserDictionary } from "./browser-dictionary";
import type { RankedSearchResult } from "./dictionary-search";

type SearchResultsProps = {
  dictionary: Pick<
    Awaited<ReturnType<typeof loadBrowserDictionary>>,
    "getEntry" | "getSense"
  >;
  results: readonly RankedSearchResult[];
};

export function SearchResults({ dictionary, results }: SearchResultsProps) {
  return (
    <ol
      className="mt-5 divide-y divide-surface border-y border-surface"
      role="list"
    >
      {results.map((result) => {
        const entry = dictionary.getEntry(result.entryId);
        if (!entry) return null;

        const senses =
          result.direction === "falam-to-english"
            ? entry.senses
            : result.matchingSenses
                .map(({ senseId }) => dictionary.getSense(entry.id, senseId))
                .filter((sense) => sense !== undefined);

        return (
          <li key={entry.id} className="py-5 wrap-anywhere">
            <h3
              className="text-xl font-semibold tracking-tight whitespace-pre-wrap sm:text-2xl"
              lang="cfm"
            >
              {entry.headword}
            </h3>
            {entry.variants && entry.variants.length > 0 && (
              <p className="mt-1 text-sm leading-relaxed">
                Also written{" "}
                <span className="whitespace-pre-wrap" lang="cfm">
                  {entry.variants.join(", ")}
                </span>
              </p>
            )}
            <ol className="mt-3 list-decimal space-y-2 pl-6">
              {senses.map((sense) => (
                <li key={sense.id} className="pl-1 leading-relaxed">
                  <p className="text-sm font-semibold">{sense.partOfSpeech}</p>
                  <p className="whitespace-pre-wrap" lang="en">
                    {sense.definition}
                  </p>
                </li>
              ))}
            </ol>
          </li>
        );
      })}
    </ol>
  );
}
