import { DictionarySearch } from "../features/dictionary/dictionary-search-view";

export default function Home() {
  return (
    <div className="site-container pt-4 pb-10 sm:pt-8 sm:pb-14 lg:pt-10">
      <DictionarySearch />

      <section aria-labelledby="community-heading" className="mt-8 sm:mt-10">
        <h2
          id="community-heading"
          className="text-center text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Built for everyone.
        </h2>
        <div className="mt-5 grid gap-5 md:grid-cols-3 md:gap-7">
          <section
            aria-labelledby="bilingual-heading"
            className="border-t-2 border-surface pt-4"
          >
            <h3
              id="bilingual-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Bilingual dictionary
            </h3>
            <p className="mt-2 max-w-prose leading-relaxed">
              Find English definitions for standard written Falam words and
              spelling variants, or search in English for a Falam entry.
            </p>
          </section>
          <section
            id="dataset"
            aria-labelledby="dataset-heading"
            className="border-t-2 border-surface pt-4"
          >
            <h3
              id="dataset-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Open dataset
            </h3>
            <p className="mt-2 max-w-prose leading-relaxed">
              Original dictionary data is dedicated under CC0 1.0. The first
              downloadable release will follow linguistic review.
            </p>
            <a
              className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4 hover:text-ink"
              href="https://github.com/Samm24TT/openfalam/blob/main/docs/DICTIONARY_DATASET.md"
            >
              Read the dataset documentation
            </a>
          </section>
          <section
            id="contribute"
            aria-labelledby="contribute-heading"
            className="border-t-2 border-surface pt-4"
          >
            <h3
              id="contribute-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Community project
            </h3>
            <p className="mt-2 max-w-prose leading-relaxed">
              Help preserve Falam by proposing original entries or corrections
              for review, or by contributing to the code.
            </p>
            <a
              className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4 hover:text-ink"
              href="https://github.com/Samm24TT/openfalam/blob/main/CONTRIBUTING.md"
            >
              Read the contribution guide
            </a>
          </section>
        </div>
      </section>
    </div>
  );
}
