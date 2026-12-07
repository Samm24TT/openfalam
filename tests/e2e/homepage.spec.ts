import { expect, test } from "@playwright/test";

test("loads the production homepage and its stylesheet", async ({ page }) => {
  const stylesheet = page.waitForResponse(
    (response) => response.request().resourceType() === "stylesheet",
  );
  const homepage = await page.goto("./");
  expect(homepage?.status()).toBe(200);
  expect(new URL(page.url()).pathname).toBe("/openfalam/");

  const css = await stylesheet;
  expect(new URL(css.url()).pathname).toMatch(/^\/openfalam\/_next\//);
  expect(css.ok()).toBe(true);

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Discover the Falam language. Falam–English Dictionary",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "OpenFalam", exact: true }),
  ).toHaveAttribute("href", "/openfalam/");
  await expect(
    page.getByText("A free and open dictionary for our community."),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Open dataset" }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Community project" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Built for everyone." }),
  ).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible();
});

test.describe("static shell navigation", () => {
  test.use({ javaScriptEnabled: false });

  test("supports visible keyboard focus and base-path links without JavaScript", async ({
    page,
  }) => {
    await page.goto("./");

    const skipLink = page.getByRole("link", { name: "Skip to main content" });
    await page.keyboard.press("Tab");
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();

    const navigation = page.getByRole("navigation", { name: "Primary" });
    await expect(
      navigation.getByRole("link", { name: "GitHub" }),
    ).toHaveAttribute("href", "https://github.com/Samm24TT/openfalam");
    for (const [label, path, heading] of [
      [
        "Dictionary",
        "/openfalam/#dictionary",
        "Discover the Falam language. Falam–English Dictionary",
      ],
      ["Dataset", "/openfalam/dataset/", "OpenFalam Dictionary dataset"],
      ["Contribute", "/openfalam/contribute/", "Contribute to OpenFalam"],
    ]) {
      const link = navigation.getByRole("link", { name: label });
      await expect(link).toHaveAttribute("href", path);
      expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      await link.focus();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(new RegExp(path + "$"));
      await expect(link).toHaveAttribute("aria-current", "page");
      await expect(
        page.getByRole("heading", { level: 1, name: heading }),
      ).toBeInViewport();
    }
  });
});

test.describe("mobile homepage", () => {
  test.use({
    viewport: { width: 320, height: 640 },
    isMobile: true,
    hasTouch: true,
  });

  test("fits a 320px viewport without horizontal overflow", async ({
    page,
  }) => {
    const homepage = await page.goto("./");
    expect(homepage?.status()).toBe(200);

    const { width, contentWidth } = await page.evaluate(() => ({
      width: window.innerWidth,
      contentWidth: document.documentElement.scrollWidth,
    }));
    expect(width).toBe(320);
    expect(contentWidth).toBeLessThanOrEqual(width);
  });
});
