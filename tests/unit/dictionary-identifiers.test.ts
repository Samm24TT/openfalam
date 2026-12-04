import { afterEach, expect, test, vi } from "vitest";
import schema from "../../data/schema.json";
import {
  allocateDictionaryIdentifier,
  isDictionaryIdentifier,
} from "../../src/lib/dictionary/identifiers";

test.each([
  { id: "test-entry-1", valid: true },
  { id: "test-sense-1", valid: true },
  { id: "  non-linguistic identifier  ", valid: true },
  { id: "", valid: false },
  { id: " \t\n", valid: false },
  { id: 42, valid: false },
  { id: null, valid: false },
  { id: {}, valid: false },
])("matches the schema's nonblank string rule for $id", ({ id, valid }) => {
  const { entry, sense, nonBlankText } = schema.$defs;
  expect(entry.properties.id.$ref).toBe("#/$defs/nonBlankText");
  expect(sense.properties.id.$ref).toBe("#/$defs/nonBlankText");

  const conformsToSchema =
    typeof id === nonBlankText.type &&
    typeof id === "string" &&
    new RegExp(nonBlankText.pattern).test(id);
  expect(conformsToSchema).toBe(valid);
  expect(isDictionaryIdentifier(id)).toBe(conformsToSchema);
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("allocates and immediately reserves a native UUID v4", () => {
  const reserved = new Set(["existing-opaque-id"]);
  const id = allocateDictionaryIdentifier(reserved);

  expect(id).toMatch(
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
  );
  expect(reserved).toEqual(new Set(["existing-opaque-id", id]));
});

test("uses one registry for active, retired, and newly allocated entry and sense IDs", () => {
  const activeId = "00000000-0000-4000-8000-000000000001";
  const retiredId = "00000000-0000-4000-8000-000000000002";
  const newEntryId = "00000000-0000-4000-8000-000000000003";
  const newSenseId = "00000000-0000-4000-8000-000000000004";
  vi.spyOn(crypto, "randomUUID")
    .mockReturnValueOnce(activeId)
    .mockReturnValueOnce(retiredId)
    .mockReturnValueOnce(newEntryId)
    .mockReturnValueOnce(newEntryId)
    .mockReturnValueOnce(newSenseId);

  const reserved = new Set([activeId, retiredId]);
  expect(allocateDictionaryIdentifier(reserved)).toBe(newEntryId);
  expect(reserved.has(newEntryId)).toBe(true);
  expect(allocateDictionaryIdentifier(reserved)).toBe(newSenseId);
  expect(reserved).toEqual(
    new Set([activeId, retiredId, newEntryId, newSenseId]),
  );
});

test("fails clearly after exhausting collision retries and preserves existing reservations", () => {
  const retiredId = "00000000-0000-4000-8000-000000000001";
  const randomUuid = vi.spyOn(crypto, "randomUUID").mockReturnValue(retiredId);
  const reserved = new Set([retiredId]);

  expect(() => allocateDictionaryIdentifier(reserved)).toThrow(
    "Could not allocate a dictionary identifier after 10 UUID collisions.",
  );
  expect(randomUuid).toHaveBeenCalledTimes(10);
  expect(reserved).toEqual(new Set([retiredId]));
});
