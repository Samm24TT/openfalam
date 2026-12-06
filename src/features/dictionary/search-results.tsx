import type { loadBrowserDictionary } from "./browser-dictionary";
import { DictionaryEntry } from "./dictionary-entry";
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
            ? entry.senses.map((sense, index) => ({ sense, number: index + 1 }))
            : result.matchingSenses.flatMap(({ senseId }) => {
                const sense = dictionary.getSense(entry.id, senseId);
                const index = entry.senses.findIndex(
                  (item) => item.id === senseId,
                );
                return sense && index >= 0
                  ? [{ sense, number: index + 1 }]
                  : [];
              });

        return (
          <li key={entry.id} className="py-5 sm:py-6">
            <DictionaryEntry entry={entry} senses={senses} />
          </li>
        );
      })}
    </ol>
  );
}
