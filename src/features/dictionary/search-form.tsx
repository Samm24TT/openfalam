"use client";

import { useId, useRef, useState } from "react";
import type { SearchDirection, SearchQuery } from "./search-index";

const directions = [
  { value: "falam-to-english", label: "Falam–English" },
  { value: "english-to-falam", label: "English–Falam" },
] as const satisfies readonly { value: SearchDirection; label: string }[];

type SearchFormProps = {
  onSearch: (query: SearchQuery) => void;
  descriptionId?: string;
};

export function SearchForm({ onSearch, descriptionId }: SearchFormProps) {
  const [direction, setDirection] =
    useState<SearchDirection>("falam-to-english");
  const [text, setText] = useState("");
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const queryPrompt =
    direction === "falam-to-english" ? "a Falam word" : "an English word";
  const hasQuery = text.trim().length > 0;

  return (
    <form
      className="mt-4 space-y-2"
      role="search"
      aria-label="Dictionary"
      aria-describedby={descriptionId}
      onSubmit={(event) => {
        event.preventDefault();
        if (hasQuery) onSearch({ direction, text });
      }}
    >
      <fieldset className="min-w-0">
        <legend className="text-sm font-semibold">Search direction</legend>
        <div className="flex flex-wrap gap-x-4 sm:gap-x-6">
          {directions.map(({ value, label }) => (
            <label
              key={value}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm underline-offset-4 has-checked:font-semibold hover:underline"
            >
              <input
                className="size-4 shrink-0 accent-ink"
                type="radio"
                name="direction"
                value={value}
                checked={direction === value}
                onChange={() => setDirection(value)}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block text-sm font-semibold" htmlFor={inputId}>
        Search for {queryPrompt}
      </label>
      <div className="flex flex-wrap gap-2 sm:flex-nowrap">
        <input
          id={inputId}
          ref={input}
          className="min-h-11 min-w-0 basis-full rounded-control border border-accent bg-canvas px-3 py-2 text-base text-ink placeholder:text-accent sm:basis-auto sm:flex-1 [&::-webkit-search-cancel-button]:hidden"
          type="search"
          name="q"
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
            className="min-h-11 cursor-pointer rounded-control border border-accent px-4 text-sm font-semibold hover:bg-canvas active:border-ink"
            type="button"
            onClick={() => {
              setText("");
              input.current?.focus();
            }}
          >
            Clear
          </button>
        )}
        <button
          className="min-h-11 cursor-pointer rounded-control border border-ink bg-ink px-5 text-sm font-semibold text-canvas enabled:hover:border-accent enabled:hover:bg-accent enabled:active:underline disabled:cursor-default disabled:border-accent disabled:bg-surface disabled:text-ink"
          type="submit"
          disabled={!hasQuery}
        >
          Search
        </button>
      </div>
    </form>
  );
}

export function SearchFormPreview() {
  const descriptionId = useId();
  const [submitted, setSubmitted] = useState(false);

  return (
    <>
      <p className="mt-2 text-sm leading-relaxed" id={descriptionId}>
        Search and verified entries are still in development. You can try the
        form below.
      </p>
      <noscript>
        <p className="mt-2 text-sm">The search form requires JavaScript.</p>
      </noscript>
      <SearchForm
        descriptionId={descriptionId}
        onSearch={() => setSubmitted(true)}
      />
      <p className="mt-2 min-h-5 text-sm font-medium" role="status">
        {submitted && "Dictionary lookup is still being prepared."}
      </p>
    </>
  );
}
