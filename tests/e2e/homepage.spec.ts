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
    page.getByRole("heading", { level: 1, name: "OpenFalam" }),
  ).toBeVisible();
  await expect(
    page.getByText("Falam–English Dictionary", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("The dictionary is under development.", { exact: true }),
  ).toBeVisible();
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
