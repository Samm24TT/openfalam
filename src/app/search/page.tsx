import type { Metadata } from "next";
import { DictionarySearch } from "../../features/dictionary/dictionary-search-view";

export const metadata: Metadata = {
  title: "Dictionary search | OpenFalam",
};

export default function SearchPage() {
  return (
    <div className="site-container pt-4 pb-10 sm:pt-8 sm:pb-14 lg:pt-10">
      <DictionarySearch />
    </div>
  );
}
