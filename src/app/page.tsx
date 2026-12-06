export default function Home() {
  return (
    <div className="site-container py-9 sm:py-14 lg:py-16">
      <header>
        <h1 className="text-4xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl">
          Falam&ndash;English Dictionary
        </h1>
        <p className="mt-4 max-w-prose leading-relaxed sm:text-lg">
          An open dictionary and reusable linguistic dataset to help preserve
          and promote standard written Falam.
        </p>
      </header>

      <section
        id="dictionary"
        aria-labelledby="dictionary-heading"
        className="mt-8 grid gap-5 border-l-4 border-accent bg-surface p-5 sm:mt-10 sm:p-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-8 lg:p-9"
      >
        <div>
          <h2
            id="dictionary-heading"
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Dictionary search
          </h2>
          <p className="mt-2 max-w-prose leading-relaxed">
            Search and verified entries are still in development.
          </p>
        </div>
        <div className="border-t border-accent pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <p className="text-sm font-semibold">Planned search directions</p>
          <ul className="mt-2 space-y-1 text-sm leading-relaxed">
            <li>Falam to English</li>
            <li>English to Falam</li>
          </ul>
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
