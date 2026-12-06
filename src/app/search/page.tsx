import { DictionarySearch } from "../../features/dictionary/dictionary-search-view";

export default function SearchPage() {
  return (
    <div className="site-container pt-5 pb-9 sm:pt-12 sm:pb-14 lg:pt-14 lg:pb-16">
      <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl">
        Falam&ndash;English Dictionary
      </h1>
      <DictionarySearch />
    </div>
  );
}
