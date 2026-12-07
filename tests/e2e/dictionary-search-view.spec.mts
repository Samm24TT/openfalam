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
  const headwords = dictionary.getByRole("article").getByRole("heading");

  await expect(status).toBeEmpty();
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
  for (const text of [
    headwords.nth(2),
    longEntry.locator("p[lang=en]"),
    longEntry.locator("dd[lang=cfm]"),
    longEntry.locator("dd[lang=en]"),
  ]) {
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
  await expect(dictionary.getByText(/Falam–English for/)).toBeVisible();
  await expect(headwords).toHaveText(expectedHeadwords);
  expect(new URL(page.url()).searchParams.get("q")).toBe(query);
  await submit(form, query);
  await expect(dictionary.getByText(/English–Falam for/)).toBeVisible();
  await expect(headwords).toHaveText(expectedHeadwords);
  await expect(homographs.first().locator("ol > li > p[lang=en]")).toHaveText([
    entries[3].senses[0].definition,
    entries[3].senses[2].definition,
  ]);
  await expect(
    dictionary.getByText(/First homograph, unrelated sense/),
  ).toHaveCount(0);

  await submit(form, "[TEST NO MATCH]");
  await expect(status).toContainText("No matching entries");
  await expect(status).toContainText(
    "Check your spelling, try a shorter query",
  );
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

test("keeps bilingual examples with their original numbered meanings", async ({
  page,
}) => {
  await page.route(snapshotPath, (route) => route.fulfill({ json: snapshot }));
  await page.goto("./");
  const dictionary = page.getByRole("region", { name: "Dictionary search" });
  const form = dictionary.getByRole("search", { name: "Dictionary" });
  const input = form.getByRole("searchbox");
  const homographs = dictionary.getByRole("article", {
    name: heading,
    exact: true,
  });
  const firstEntry = homographs.first();
  const secondEntry = homographs.last();
  const meanings = firstEntry
    .getByRole("list", { name: "Meanings" })
    .locator(":scope > li");
  const sourceSenses = entries[3].senses;

  async function checkMeanings(indices: number[]) {
    await expect(meanings).toHaveCount(indices.length);
    for (const [index, senseIndex] of indices.entries()) {
      const rendered = meanings.nth(index);
      const source = sourceSenses[senseIndex];
      await expect(rendered).toHaveAttribute("value", String(senseIndex + 1));
      await expect(
        rendered.getByText(source.partOfSpeech, { exact: true }),
      ).toBeVisible();
      await expect(rendered.locator("p[lang=en]")).toHaveText(
        source.definition,
      );

      const examples = source.examples ?? [];
      const renderedExamples = rendered.getByRole("list", {
        name: "Bilingual examples",
      });
      await expect(renderedExamples).toHaveCount(examples.length > 0 ? 1 : 0);
      if (examples.length === 0) continue;

      const pairs = renderedExamples.getByRole("listitem");
      await expect(pairs).toHaveCount(examples.length);
      for (const [exampleIndex, pair] of examples.entries()) {
        const example = pairs.nth(exampleIndex);
        await expect(example.locator("dt")).toHaveText(["Falam", "English"]);
        expect(await example.locator("dd[lang=cfm]").textContent()).toBe(
          pair.falam,
        );
        expect(await example.locator("dd[lang=en]").textContent()).toBe(
          pair.english,
        );
      }
    }
  }

  await input.fill(query);
  await input.press("Enter");
  await expect(homographs).toHaveCount(2);
  await expect(input).toBeFocused();
  const headword = firstEntry.getByRole("heading", { level: 3 });
  expect(await headword.textContent()).toBe(entries[3].headword);
  await expect(headword).toHaveAttribute("lang", "cfm");
  expect(await firstEntry.locator("header span[lang=cfm]").textContent()).toBe(
    entries[3].variants?.join(", "),
  );
  await expect(secondEntry.getByText("Also written")).toHaveCount(0);
  await expect(
    secondEntry.getByRole("list", { name: "Meanings" }).locator(":scope > li"),
  ).toHaveCount(1);
  await expect(
    secondEntry
      .getByRole("list", { name: "Bilingual examples" })
      .getByRole("listitem"),
  ).toHaveCount(1);
  await checkMeanings([0, 1, 2, 3]);

  await form.getByRole("radio", { name: "English → Falam" }).check();
  await submit(form, query);
  await checkMeanings([0, 2]);
  await expect(
    firstEntry.getByText(sourceSenses[1].definition, { exact: true }),
  ).toHaveCount(0);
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
    await expect(status).toHaveText("Loading dictionary…");
    const statusRegion = await status.elementHandle();
    await expect(status).toHaveAttribute("aria-atomic", "true");

    await form.getByRole("radio", { name: "English → Falam" }).check();
    await submit(form, "[TEST UNRELATED]");
    await form.getByRole("searchbox").fill("[TEST DRAFT]");
    await expect(
      dictionary.getByText("English–Falam for “[TEST UNRELATED]”"),
    ).toBeVisible();
    await expect(status).toHaveText("Loading dictionary…");
    await expect(dictionary.getByRole("list")).toHaveCount(0);
    release.resolve();
    await expect(
      status.getByText("1 entry found.", { exact: true }),
    ).toBeVisible();
    expect(await statusRegion.evaluate((element) => element.isConnected)).toBe(
      true,
    );
  } finally {
    release.resolve();
  }

  await expect(status).toContainText("1 entry found.");
  await expect(
    dictionary.getByText("English–Falam for “[TEST UNRELATED]”"),
  ).toBeVisible();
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
  const messages = [
    ["Unable to load the dictionary", "Check your internet connection"],
    [
      "Dictionary temporarily unavailable",
      "The website could not provide the dictionary",
    ],
    [
      "Dictionary temporarily unavailable",
      "The dictionary data could not be read correctly",
    ],
    [
      "Dictionary temporarily unavailable",
      "The dictionary data could not be read correctly",
    ],
  ];
  const input = form.getByRole("searchbox");
  const english = form.getByRole("radio", { name: "English → Falam" });
  const falam = form.getByRole("radio", { name: "Falam → English" });
  await english.check();
  await submit(form, "[TEST UNRELATED]");
  await falam.check();
  await input.fill("[TEST DRAFT]");
  for (let failed = 1; failed < responses.length; failed++) {
    await expect.poll(() => attempts).toBe(failed);
    const [title, detail] = messages[failed - 1];
    await expect(status.getByRole("heading", { name: title })).toBeVisible();
    await expect(status).toContainText(detail);
    await expect(status).not.toContainText("snapshot");
    await expect(dictionary.getByRole("list")).toHaveCount(0);
    const retry = dictionary.getByRole("button", { name: "Try again" });
    if (failed === 1) {
      await form.getByRole("button", { name: "Search", exact: true }).focus();
    }
    await page.keyboard.press("Tab");
    await expect(retry).toBeFocused();
    await expect(retry).toHaveCSS("outline-style", "solid");
    const target = await retry.boundingBox();
    expect(target!.width).toBeGreaterThanOrEqual(44);
    expect(target!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press("Enter");
    await expect(
      dictionary.getByRole("heading", { name: "Search results" }),
    ).toBeFocused();
  }
  await expect(status).toContainText("1 entry found.");
  await expect(
    dictionary.getByText("English–Falam for “[TEST UNRELATED]”"),
  ).toBeVisible();
  await expect(dictionary.getByRole("article").getByRole("heading")).toHaveText(
    [heading],
  );
  await expect(
    dictionary
      .getByRole("article")
      .getByRole("list", { name: "Meanings" })
      .locator(":scope > li"),
  ).toHaveAttribute("value", "2");
  expect(new URL(page.url()).searchParams.get("direction")).toBe(
    "english-to-falam",
  );
  await expect(input).toHaveValue("[TEST DRAFT]");
  await expect(falam).toBeChecked();
  expect(attempts).toBe(responses.length);
});

test("a new submission during retry wins and shares the pending load", async ({
  page,
}) => {
  const release = Promise.withResolvers<void>();
  let requests = 0;
  await page.route(snapshotPath, async (route) => {
    if (++requests === 1) return route.abort("failed");
    await release.promise;
    await route.fulfill({ json: snapshot });
  });
  await page.goto("./");
  const form = page.getByRole("search", { name: "Dictionary" });
  const status = page.getByRole("status");
  const dictionary = page.getByRole("region", { name: "Dictionary search" });

  try {
    await submit(form, "[TEST VARIANT]");
    const retry = dictionary.getByRole("button", { name: "Try again" });
    await retry.click();
    await expect(status).toHaveText("Loading dictionary…");
    await expect(
      dictionary.getByText("Falam–English for “[TEST VARIANT]”"),
    ).toBeVisible();
    await form.getByRole("radio", { name: "English → Falam" }).check();
    await submit(form, query);
    await expect(status).toHaveText("Loading dictionary…");
    await expect(retry).toHaveCount(0);
  } finally {
    release.resolve();
  }

  await expect(
    status.getByText("5 entries found.", { exact: true }),
  ).toBeVisible();
  await expect(dictionary.getByText(/English–Falam for/)).toBeVisible();
  await expect(dictionary.getByRole("article").getByRole("heading")).toHaveText(
    expectedHeadwords,
  );
  expect(requests).toBe(2);
});

test("announces a different submitted query even when the result count is unchanged", async ({
  page,
}) => {
  await page.route(snapshotPath, (route) => route.fulfill({ json: snapshot }));
  await page.goto("./search/");
  const form = page.getByRole("search", { name: "Dictionary" });
  const status = page.getByRole("status");

  await submit(form, "[TEST VARIANT]");
  await expect(status).toHaveText(
    "1 entry found. Falam to English for “[TEST VARIANT]”.",
  );
  await expect(status.locator("[lang=cfm]")).toHaveText("[TEST VARIANT]");

  await form.getByRole("radio", { name: "English → Falam" }).check();
  await form.getByRole("searchbox").fill("[TEST UNRELATED]");
  await expect(status).toContainText("[TEST VARIANT]");
  await form.getByRole("searchbox").press("Enter");
  await expect(status).toHaveText(
    "1 entry found. English to Falam for “[TEST UNRELATED]”.",
  );
  await expect(status.locator("[lang=en]")).toHaveText("[TEST UNRELATED]");
  await expect(status.getByRole("article")).toHaveCount(0);
  await expect(form.getByRole("searchbox")).toBeFocused();
});

test("wraps the full submitted query and announces only a short preview", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.route(snapshotPath, (route) => route.fulfill({ json: snapshot }));
  await page.goto("./");
  const dictionary = page.getByRole("region", { name: "Dictionary search" });
  const input = dictionary.getByRole("searchbox");
  const longQuery = "<b>" + "TEST".repeat(60) + "</b>";
  await input.fill(longQuery);
  await input.press("Enter");
  const status = dictionary.getByRole("status");
  await expect(status).toHaveCount(1);
  await expect(status).toContainText("No matching entries");
  await expect(status).not.toContainText(longQuery);
  await expect(status.locator("[lang=cfm]")).toHaveText(
    longQuery.slice(0, 40) + "…",
  );
  const summary = dictionary.getByText(`Falam–English for “${longQuery}”`, {
    exact: true,
  });
  await expect(summary).toBeVisible();
  await expect(summary.locator("b")).toHaveCount(0);
  expect(
    await summary.evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return range.getClientRects().length;
    }),
  ).toBeGreaterThan(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await expect(input).toBeFocused();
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
