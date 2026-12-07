import { useId, useRef, useState, useSyncExternalStore } from "react";
import type { SearchDirection, SearchQuery } from "./search-index";

const directions = [
  { value: "falam-to-english", label: "Falam → English" },
  { value: "english-to-falam", label: "English → Falam" },
] as const satisfies readonly { value: SearchDirection; label: string }[];

type SearchFormProps = {
  onSearch: (query: SearchQuery) => void;
  initialQuery?: SearchQuery;
};

function subscribeToHydration() {
  return () => {};
}

export function SearchForm({ onSearch, initialQuery }: SearchFormProps) {
  // A prerendered input can accept keystrokes before React can retain its draft.
  const ready = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
  const [draftDirection, setDirection] = useState<SearchDirection>();
  const [draftText, setText] = useState<string>();
  const direction =
    draftDirection ?? initialQuery?.direction ?? "falam-to-english";
  const text = draftText ?? initialQuery?.text ?? "";
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const queryPrompt =
    direction === "falam-to-english" ? "a Falam word" : "an English word";
  const hasQuery = text.trim().length > 0;

  return (
    <form
      className="mt-5 space-y-3 sm:mt-6"
      role="search"
      aria-label="Dictionary"
      onSubmit={(event) => {
        event.preventDefault();
        if (hasQuery) onSearch({ direction, text });
      }}
    >
      <fieldset className="min-w-0" disabled={!ready}>
        <legend className="sr-only">Search direction</legend>
        <div className="mx-auto grid max-w-sm grid-cols-2 gap-1 rounded-md bg-surface p-1 text-ink">
          {directions.map(({ value, label }) => (
            <label key={value} className="relative">
              <input
                className="peer absolute inset-0 size-full cursor-pointer opacity-0"
                type="radio"
                name="direction"
                value={value}
                checked={direction === value}
                onChange={() => setDirection(value)}
              />
              <span className="flex min-h-11 items-center justify-center rounded-control px-1 py-1 text-center text-sm leading-tight font-medium decoration-2 underline-offset-4 peer-checked:bg-accent peer-checked:font-bold peer-checked:text-canvas peer-checked:underline peer-hover:underline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-solid peer-focus-visible:outline-ink">
                {label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label className="block text-sm font-semibold" htmlFor={inputId}>
          Search for {queryPrompt}
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <input
              id={inputId}
              ref={input}
              className={
                "min-h-12 w-full rounded-control border border-surface bg-canvas px-3 py-2 text-base text-ink placeholder:text-accent focus-visible:outline-surface [&::-webkit-search-cancel-button]:hidden" +
                (text.length > 0 ? " pr-16" : "")
              }
              type="search"
              name="q"
              disabled={!ready}
              placeholder={`Enter ${queryPrompt}`}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              enterKeyHint="search"
              spellCheck={false}
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
            {text.length > 0 && (
              <button
                className="absolute inset-y-0 right-1 my-auto h-11 min-w-11 cursor-pointer rounded-control px-2 text-sm font-semibold text-ink underline-offset-4 hover:bg-surface hover:underline focus-visible:outline-offset-[-2px] focus-visible:outline-ink"
                type="button"
                onClick={() => {
                  setText("");
                  input.current?.focus();
                }}
              >
                Clear
              </button>
            )}
          </div>
          <button
            className="min-h-12 cursor-pointer rounded-control border border-surface bg-accent px-6 text-base font-semibold text-canvas underline-offset-4 focus-visible:outline-surface enabled:hover:border-canvas enabled:hover:underline enabled:active:bg-canvas enabled:active:text-ink disabled:cursor-default disabled:border-dashed disabled:bg-accent/55 disabled:text-surface sm:min-w-28"
            type="submit"
            disabled={!ready || !hasQuery}
          >
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
