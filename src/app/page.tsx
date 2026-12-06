import { SearchFormPreview } from "../features/dictionary/search-form";

export default function Home() {
  return (
    <div className="site-container pt-5 pb-9 sm:pt-12 sm:pb-14 lg:pt-14 lg:pb-16">
      <header>
        <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl">
          Falam&ndash;English Dictionary
        </h1>
        <p className="mt-2 max-w-prose leading-relaxed sm:mt-3 sm:text-lg">
          An open dictionary and dataset for standard written Falam.
        </p>
      </header>

      <section
        id="dictionary"
        aria-labelledby="dictionary-heading"
        className="mt-4 border-l-4 border-accent bg-surface p-4 sm:mt-8 sm:p-7 lg:px-9"
      >
        <div className="max-w-3xl">
          <h2
            id="dictionary-heading"
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Dictionary search
          </h2>
          <SearchFormPreview />
        </div>
      </section>

      <div className="mt-8 grid gap-6 sm:mt-10 sm:grid-cols-2 sm:gap-8">
        <section
          id="dataset"
          aria-labelledby="dataset-heading"
          className="border-t border-surface pt-4"
        >
          <h2
            id="dataset-heading"
            className="text-xl font-semibold tracking-tight"
          >
            Open dataset
          </h2>
          <p className="mt-2 max-w-prose leading-relaxed">
            The original dataset will be freely reusable under CC0 1.0. Its
            first release is pending linguistic verification.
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
          className="border-t border-surface pt-4"
        >
          <h2
            id="contribute-heading"
            className="text-xl font-semibold tracking-tight"
          >
            Contribute
          </h2>
          <p className="mt-2 max-w-prose leading-relaxed">
            Help build OpenFalam by proposing original entries, suggesting
            corrections, or contributing to the code.
          </p>
          <a
            className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4 hover:text-ink"
            href="https://github.com/Samm24TT/openfalam/blob/main/CONTRIBUTING.md"
          >
            Read the contribution guide
          </a>
        </section>
      </div>
    </div>
  );
}
