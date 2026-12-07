import { expect, test } from "@playwright/test";

test("keeps search controls inactive until the client can retain input", async ({
  page,
}) => {
  const scripts = Promise.withResolvers<void>();
  await page.route("**/_next/static/**/*.js", async (route) => {
    await scripts.promise;
    await route.continue();
  });
  try {
    await page.goto("./", { waitUntil: "commit" });
    await expect(page.getByRole("searchbox")).toBeDisabled();
    await expect(page.getByRole("radio").first()).toBeDisabled();
    await expect(
      page.getByRole("button", { name: "Search", exact: true }),
    ).toBeDisabled();
  } finally {
    scripts.resolve();
  }
  const input = page.getByRole("searchbox");
  await expect(input).toBeEnabled();
  await input.fill("Test query after hydration");
  await input.press("Enter");
  await expect(page.getByRole("status")).toContainText(
    "No verified entries yet",
  );
});

test("defaults to Falam and keeps the query when the direction changes", async ({
  page,
}) => {
  await page.goto("./");
  const form = page.getByRole("search", { name: "Dictionary" });
  const directions = form.getByRole("group", { name: "Search direction" });
  const input = form.getByRole("searchbox");
  const query = "  Test Query!  ";

  const falam = directions.getByRole("radio", { name: "Falam → English" });
  const english = directions.getByRole("radio", { name: "English → Falam" });
  await expect(falam).toBeChecked();
  await expect(
    directions.getByText("Falam → English", { exact: true }),
  ).toHaveCSS("background-color", "rgb(63, 114, 175)");
  await expect(input).not.toBeFocused();
  await expect(input).toHaveAccessibleName("Search for a Falam word");
  await expect(input).toHaveAttribute("placeholder", "Enter a Falam word");

  await input.fill(query);
  await english.check();
  await expect(english).toBeChecked();
  await expect(falam).not.toBeChecked();
  await expect(
    directions.getByText("English → Falam", { exact: true }),
  ).toHaveCSS("text-decoration-line", "underline");
  await expect(input).toHaveAccessibleName("Search for an English word");
  await expect(input).toHaveAttribute("placeholder", "Enter an English word");
  await expect(input).toHaveValue(query);

  await falam.check();
  await expect(input).toHaveAccessibleName("Search for a Falam word");
  await expect(input).toHaveValue(query);
});

test("blocks blank queries and distinguishes the canonical empty dataset on submission", async ({
  page,
}) => {
  const snapshotRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.endsWith("/dictionary.json")) {
      snapshotRequests.push(request.url());
    }
  });
  await page.goto("./");
  const dictionary = page.getByRole("region", { name: "Dictionary search" });
  const form = dictionary.getByRole("search", { name: "Dictionary" });
  const input = form.getByRole("searchbox");
  const submit = form.getByRole("button", { name: "Search", exact: true });
  const status = dictionary.getByRole("status");

  await expect(submit).toBeDisabled();
  await input.press("Enter");
  await expect(status).toBeEmpty();
  await expect(
    dictionary.getByRole("heading", { name: "Search results" }),
  ).toHaveCount(0);
  expect(snapshotRequests).toEqual([]);
  await input.fill("   ");
  await expect(submit).toBeDisabled();
  await input.press("Enter");
  await expect(status).toBeEmpty();

  await input.fill("Neutral test query");
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect(status).toContainText("No verified entries yet");
  await expect(status).toContainText("published after linguistic review");
  await expect(status).not.toContainText("No matching entries");
  await expect(dictionary.getByRole("list")).toHaveCount(0);
  await expect(input).toHaveValue("Neutral test query");
  expect(new URL(page.url()).pathname).toBe("/openfalam/");
  expect(new URL(page.url()).searchParams.get("q")).toBe("Neutral test query");
  expect(snapshotRequests).toHaveLength(1);
});

test("supports native keyboard direction changes, Enter and clearing the query", async ({
  page,
}) => {
  await page.goto("./");
  const dictionary = page.getByRole("region", { name: "Dictionary search" });
  const form = dictionary.getByRole("search", { name: "Dictionary" });
  const input = form.getByRole("searchbox");
  const falam = form.getByRole("radio", { name: "Falam → English" });
  const english = form.getByRole("radio", { name: "English → Falam" });
  const clear = form.getByRole("button", { name: "Clear", exact: true });
  await expect(clear).toHaveCount(0);

  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("link", { name: "GitHub" })
    .focus();
  await page.keyboard.press("Tab");
  await expect(falam).toBeFocused();
  await expect(form.getByText("Falam → English", { exact: true })).toHaveCSS(
    "outline-style",
    "solid",
  );
  await page.keyboard.press("ArrowRight");
  await expect(english).toBeFocused();
  await expect(english).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(input).toBeFocused();

  await input.fill("Another test query");
  await page.keyboard.press("Enter");
  await expect(dictionary.getByRole("status")).toContainText(
    "No verified entries yet",
  );
  await expect(input).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(clear).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("");
  await expect(english).toBeChecked();
  await expect(
    dictionary.getByText("English–Falam for “Another test query”"),
  ).toBeVisible();
  await expect(clear).toHaveCount(0);
  await expect(
    form.getByRole("button", { name: "Search", exact: true }),
  ).toBeDisabled();
});

test("keeps direction labels and search controls usable at supported widths", async ({
  page,
}) => {
  await page.goto("./");
  const form = page.getByRole("search", { name: "Dictionary" });
  const navigation = page.getByRole("navigation", { name: "Primary" });
  await form.getByRole("searchbox").fill("Test query");

  for (const width of [320, 375, 393, 768, 1024, 1440]) {
    await test.step(`${width}px viewport`, async () => {
      await page.setViewportSize({ width, height: 640 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      const nav = await navigation.boundingBox();
      const controls = await form.boundingBox();
      expect(controls!.y).toBeGreaterThanOrEqual(nav!.y + nav!.height);
      for (const label of ["Falam → English", "English → Falam"]) {
        const option = form.getByText(label, { exact: true });
        await expect(option).toBeInViewport();
        expect((await option.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
      for (const control of [
        form.getByRole("searchbox"),
        ...(await form.getByRole("button").all()),
      ]) {
        await expect(control).toBeInViewport({ ratio: 1 });
        expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(
          44,
        );
      }
    });
  }
});
