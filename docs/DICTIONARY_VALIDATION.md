# Dictionary data validation

Use `validateDictionaryEntries(input)` and `validateDatasetMetadata(input)`
from `src/lib/dictionary/validation.ts` in development or build-time tooling.
Pass the parsed JSON value as `unknown`. Each function returns a discriminated
result. Check `valid` before reading `data` or `errors`.

```ts
import { validateDictionaryEntries } from "../src/lib/dictionary/validation";

const result = validateDictionaryEntries(input);
if (!result.valid) {
  for (const { path, keyword, message } of result.errors) {
    console.error(`${path || "(root)"} [${keyword}] ${message}`);
  }
} else {
  // result.data has the type DictionaryEntry[].
}
```

Error paths use JSON Pointer. A missing field or unexpected property appears
as the final path segment. The empty path identifies the input itself.
Errors are collected per call, and successful validation returns the original
data reference. Parse errors from `JSON.parse` are handled by the caller.

Ajv compiles the two [authoritative schemas](DICTIONARY_SCHEMA.md) with
Draft 2020-12 support. The date format asserts calendar validity. The
validator leaves strings, values, and object properties as supplied.
Identifiers and version labels follow the schemas' nonblank string rule.
Functional tests and type checking compare the TypeScript field names and
part-of-speech values with the schemas. The fixtures contain only explicitly
labeled non-linguistic placeholders.

Keep the validator in development and build-time code. App routes currently
use none of the validation tooling. For application types, use type-only
imports from `src/lib/dictionary/types.ts`.

## Validate the canonical dataset

Run from the repository root:

```sh
pnpm data:validate
```

The command loads the canonical files through the Node.js dataset loader.
It checks UTF-8 and JSON parsing, validates entries and metadata against the
existing schemas, and checks that the retired registry is an array of nonblank
opaque IDs. Structural checks require `reviewStatus: "verified"` and valid
calendar dates. The empty dataset is valid during development. The target of
100–200 verified entries applies to MVP release acceptance.

After structural validation succeeds, the integrity checker reports:

- Duplicate IDs across active entries and senses and within the retired registry.
- Active IDs that also appear in the retired registry.
- An entry count that differs from the length of the entries array.
- Non-NFC headwords, variants, definitions, glosses, and Falam or English examples.
- An `updatedAt` date earlier than its entry's `createdAt` date.

The same headword can appear on distinct entries with different IDs. The
command reports all discovered integrity errors in one run and exits with a
nonzero status on failure. The existing required **Verify** job runs the command
before the production build. The public site stays independent of the loader.

To resolve errors, open the named file and follow the reported field path.
For collisions, compare the reported records and preserve established IDs.
Resolve registry conflicts with the maintainer using the prior dataset and
retirement history. For spelling or example changes, confirm the correct text
with the owner. Rerun the command after the reviewed correction.

Technical validity establishes structure and current-snapshot consistency.
The owner still verifies linguistic accuracy, provenance, and CC0 eligibility.
A snapshot can detect active/retired conflicts. Historical ID preservation
and unauthorized deletion require comparing the change with earlier entries
and retirement records.
