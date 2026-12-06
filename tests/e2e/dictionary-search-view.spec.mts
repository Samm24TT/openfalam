import { expect, test, type Locator } from "@playwright/test";
import metadata from "../../data/metadata.json" with { type: "json" };
import entries from "./fixtures/search-entries.json" with { type: "json" };

const snapshotPath = "**/openfalam/dictionary.json";
const snapshot = {
  entries,
  metadata: { ...metadata, entryCount: entries.length },
};
const query = "  [TEST CAFE\u0301-KEY]  ";
const heading = "[TEST CAFÉ-KEY]";
const expectedHeadwords = [
  heading,
  heading,
  entries[4].headword,
  entries[1].headword,
  entries[0].headword,
];

async function submit(form: Locator, text: string) {
  await form.getByRole("searchbox").fill(text);
  await form.getByRole("button", { name: "Search", exact: true }).click();
}

test("renders ranked entries and resolves senses in both directions with one snapshot", async ({
  page,
}) => {
  let requests = 0;
  await page.route(snapshotPath, async (route) => {
    requests++;
    await route.fulfill({ json: snapshot });
  });
  await page.goto("./");
  const dictionary = page.getByRole("region", { name: "Dictionary search" });
  const form = dictionary.getByRole("search", { name: "Dictionary" });
  const status = dictionary.getByRole("status");
  const headwords = dictionary.getByRole("heading", { level: 3 });

  await expect(status).toHaveText(
    "The dictionary has no verified entries yet.",
  );
  await form.getByRole("searchbox").fill(query);
  expect(requests).toBe(0);
  await form.getByRole("searchbox").press("Enter");
  await expect(status).toContainText("5 entries found.");
  await expect(headwords).toHaveText(expectedHeadwords);
  await expect(headwords.first()).toHaveAttribute("lang", "cfm");
  const homographs = dictionary
    .locator("ol")
    .first()
    .locator(":scope > li")
    .filter({
      has: page.getByRole("heading", {
        level: 3,
        name: heading,
        exact: true,
      }),
    });
  await expect(homographs).toHaveCount(2);
  await expect(homographs.first()).toContainText(
    "First homograph, unrelated sense.",
  );
  await expect(homographs.last()).toContainText("Second homograph.");
  await page.setViewportSize({ width: 320, height: 640 });
  const longEntry = dictionary
    .locator("ol")
    .first()
    .locator(":scope > li")
    .nth(2);
  for (const text of [headwords.nth(2), longEntry.locator("p[lang=en]")]) {
    expect(
      await text.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getClientRects().length;
      }),
    ).toBeGreaterThan(1);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await expect(homographs.first()).toContainText(
    "Also written [TEST CAFE\u0301-KEY], [TEST VARIANT]",
  );
  await expect(
    homographs.first().getByText("verb", { exact: true }),
  ).toBeVisible();
  expect(new URL(page.url()).searchParams.get("q")).toBe(query);

  await form.getByRole("radio", { name: "English → Falam" }).check();
  await form.getByRole("searchbox").fill("[TEST DRAFT]");
  await expect(status).toContainText("Falam–English for");
  await expect(headwords).toHaveText(expectedHeadwords);
  expect(new URL(page.url()).searchParams.get("q")).toBe(query);
  await submit(form, query);
  await expect(status).toContainText("English–Falam for");
  await expect(headwords).toHaveText(expectedHeadwords);
  await expect(homographs.first().locator("ol > li > p[lang=en]")).toHaveText([
    entries[3].senses[0].definition,
    entries[3].senses[1].definition,
  ]);
  await expect(
    dictionary.getByText(/First homograph, unrelated sense/),
  ).toHaveCount(0);

  await submit(form, "[TEST NO MATCH]");
  await expect(status).toContainText("No matching entries.");
  await expect(headwords).toHaveCount(0);
  await form.getByRole("radio", { name: "Falam → English" }).check();
  await submit(form, "[TEST VARIANT]");
  await expect(status).toContainText("1 entry found.");
  await expect(headwords).toHaveText([heading]);
  await expect(
    dictionary.getByText(/First homograph, unrelated sense/),
  ).toBeVisible();
  expect(requests).toBe(1);
});

test("shares a pending load and completes only the latest submitted query", async ({
  page,
}) => {
  const release = Promise.withResolvers<void>();
  let requests = 0;
  await page.route(snapshotPath, async (route) => {
    requests++;
    await release.promise;
    await route.fulfill({ json: snapshot });
  });
  await page.goto("./");
  const dictionary = page.getByRole("region", { name: "Dictionary search" });
  const form = dictionary.getByRole("search", { name: "Dictionary" });
  const status = dictionary.getByRole("status");

  try {
    const requested = page.waitForRequest(snapshotPath);
    await submit(form, query);
    await requested;
    await expect(status).toContainText("Loading the dictionary…");

    await form.getByRole("radio", { name: "English → Falam" }).check();
    await submit(form, "[TEST UNRELATED]");
    await form.getByRole("searchbox").fill("[TEST DRAFT]");
    await expect(status).toContainText("English–Falam for “[TEST UNRELATED]”");
    await expect(dictionary.getByRole("list")).toHaveCount(0);
  } finally {
    release.resolve();
  }

  await expect(status).toContainText("1 entry found.");
  await expect(status).toContainText("English–Falam for “[TEST UNRELATED]”");
  await expect(dictionary.getByRole("heading", { level: 3 })).toHaveText([
    heading,
  ]);
  await expect(
    dictionary.getByText(/First homograph, unrelated sense/),
  ).toBeVisible();
  await expect(form.getByRole("searchbox")).toHaveValue("[TEST DRAFT]");
  expect(requests).toBe(1);
});

test("distinguishes network and snapshot failures and retries the submitted query", async ({
  page,
}) => {
  const responses = [
    (route: import("@playwright/test").Route) => route.abort("failed"),
    (route: import("@playwright/test").Route) => route.fulfill({ status: 503 }),
    (route: import("@playwright/test").Route) =>
      route.fulfill({ contentType: "application/json", body: "{" }),
    (route: import("@playwright/test").Route) =>
      route.fulfill({ json: { entries: [] } }),
    (route: import("@playwright/test").Route) =>
      route.fulfill({ json: snapshot }),
  ];
  let attempts = 0;
  await page.route(snapshotPath, (route) => responses[attempts++](route));
  await page.goto("./");
  const dictionary = page.getByRole("region", { name: "Dictionary search" });
  const form = dictionary.getByRole("search", { name: "Dictionary" });
  const status = dictionary.getByRole("status");

  await submit(form, "[TEST VARIANT]");
  for (let failed = 1; failed < responses.length; failed++) {
    await expect.poll(() => attempts).toBe(failed);
    await expect(status).toContainText("The dictionary could not load.");
    await expect(dictionary.getByRole("list")).toHaveCount(0);
    const retry = dictionary.getByRole("button", { name: "Retry" });
    await form.getByRole("searchbox").fill("[TEST DRAFT]");
    await retry.press("Enter");
    await expect(
      dictionary.getByRole("heading", { name: "Search results" }),
    ).toBeFocused();
  }
  await expect(status).toContainText("1 entry found.");
  await expect(status).toContainText("Falam–English for “[TEST VARIANT]”");
  await expect(dictionary.getByRole("heading", { level: 3 })).toHaveText([
    heading,
  ]);
  await expect(form.getByRole("searchbox")).toHaveValue("[TEST DRAFT]");
  expect(attempts).toBe(responses.length);
});

test("opens a submitted query directly on the exported search route", async ({
  page,
}) => {
  await page.route(snapshotPath, (route) => route.fulfill({ json: snapshot }));
  const params = new URLSearchParams({
    q: "[TEST UNRELATED]",
    direction: "english-to-falam",
  });
  expect((await page.goto("./search/?" + params))?.status()).toBe(200);
  expect(new URL(page.url()).pathname).toBe("/openfalam/search/");
  const dictionary = page.getByRole("region", { name: "Dictionary search" });
  await expect(dictionary.getByRole("status")).toContainText("1 entry found.");
  await expect(
    dictionary.getByRole("radio", { name: "English → Falam" }),
  ).toBeChecked();
  await expect(dictionary.getByRole("searchbox")).toHaveValue(
    "[TEST UNRELATED]",
  );
  await expect(
    dictionary.getByText(/First homograph, unrelated sense/),
  ).toBeVisible();
});
