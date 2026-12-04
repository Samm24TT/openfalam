import type { ErrorObject, ValidateFunction } from "ajv";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import metadataSchema from "../../../data/metadata.schema.json" with { type: "json" };
import entriesSchema from "../../../data/schema.json" with { type: "json" };
import type { DatasetMetadata, DictionaryEntry } from "./types.ts";

export interface ValidationIssue {
  path: string;
  keyword: string;
  message: string;
}

export type ValidationResult<T> =
  { valid: true; data: T } | { valid: false; errors: ValidationIssue[] };

const ajv = new Ajv2020({
  allErrors: true,
  strict: true,
  ownProperties: true,
  coerceTypes: false,
  removeAdditional: false,
  useDefaults: false,
});
addFormats(ajv, ["date"]);

const checkEntries = ajv.compile<DictionaryEntry[]>(entriesSchema);
const checkMetadata = ajv.compile<DatasetMetadata>(metadataSchema);

function toIssue(error: ErrorObject): ValidationIssue {
  let path = error.instancePath;
  const property =
    error.keyword === "required"
      ? error.params.missingProperty
      : error.params.additionalProperty;

  if (typeof property === "string") {
    path += `/${property.replaceAll("~", "~0").replaceAll("/", "~1")}`;
  }

  return {
    path,
    keyword: error.keyword,
    message: error.message ?? `Failed ${error.keyword} validation.`,
  };
}

function validate<T>(
  check: ValidateFunction<T>,
  input: unknown,
): ValidationResult<T> {
  if (check(input)) {
    return { valid: true, data: input };
  }

  return { valid: false, errors: (check.errors ?? []).map(toIssue) };
}

export function validateDictionaryEntries(
  input: unknown,
): ValidationResult<DictionaryEntry[]> {
  return validate(checkEntries, input);
}

export function validateDatasetMetadata(
  input: unknown,
): ValidationResult<DatasetMetadata> {
  return validate(checkMetadata, input);
}
