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

Cross-record ID uniqueness, timestamp ordering, NFC, metadata count
agreement, and linguistic verification remain separate checks.
