import { useId } from "react";
import type {
  BilingualExample,
  DictionaryEntry as Entry,
  DictionarySense,
} from "../../lib/dictionary/types";

type DictionaryEntryProps = {
  entry: Entry;
  senses: readonly { sense: DictionarySense; number: number }[];
};

function BilingualExamples({
  examples,
}: {
  examples: readonly BilingualExample[];
}) {
  return (
    <ul aria-label="Bilingual examples" className="mt-3 space-y-2" role="list">
      {examples.map(({ falam, english }, index) => (
        <li
          key={index}
          className="border-l-2 border-accent bg-surface px-3 py-2 sm:px-4"
        >
          <dl className="space-y-2">
            <div>
              <dt className="text-sm font-semibold">Falam</dt>
              <dd className="font-medium whitespace-pre-wrap" lang="cfm">
                {falam}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-semibold">English</dt>
              <dd className="whitespace-pre-wrap" lang="en">
                {english}
              </dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  );
}

export function DictionaryEntry({ entry, senses }: DictionaryEntryProps) {
  const headwordId = useId();

  return (
    <article aria-labelledby={headwordId} className="wrap-anywhere">
      <header>
        <h3
          id={headwordId}
          className="text-2xl leading-tight font-semibold tracking-tight whitespace-pre-wrap sm:text-3xl"
          lang={entry.language}
        >
          {entry.headword}
        </h3>
        {entry.variants && entry.variants.length > 0 && (
          <p className="mt-1 text-sm leading-relaxed">
            <span className="font-medium">Also written</span>{" "}
            <span className="whitespace-pre-wrap" lang={entry.language}>
              {entry.variants.join(", ")}
            </span>
          </p>
        )}
      </header>
      <ol
        aria-label="Meanings"
        className="mt-4 list-decimal space-y-4 pl-6 marker:font-semibold"
      >
        {senses.map(({ sense, number }) => (
          <li key={sense.id} value={number} className="pl-1 leading-relaxed">
            <p className="text-sm font-semibold capitalize">
              {sense.partOfSpeech}
            </p>
            <p className="whitespace-pre-wrap" lang="en">
              {sense.definition}
            </p>
            {sense.examples && sense.examples.length > 0 && (
              <BilingualExamples examples={sense.examples} />
            )}
          </li>
        ))}
      </ol>
    </article>
  );
}
