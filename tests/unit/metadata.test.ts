import { expect, test } from "vitest";
import { metadata } from "../../src/app/layout";

test("describes the OpenFalam dictionary in page metadata", () => {
  expect(metadata.title).toBe("OpenFalam | Falam–English Dictionary");
  expect(metadata.description).toContain("free, open-source");
  expect(metadata.description).toContain("linguistic dataset in development");
});
