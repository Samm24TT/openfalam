import { expect, test } from "@playwright/test";

const pages = [
  {
    path: "./",
    title: "OpenFalam | Falam–English Dictionary",
    active: "Dictionary",
  },
  { path: "./search/", title: "Dictionary search | OpenFalam", active: null },
  { path: "./dataset/", title: "Dataset | OpenFalam", active: "Dataset" },
  { path: "./about/", title: "About | OpenFalam", active: "About" },
  {
    path: "./contribute/",
    title: "Contribute | OpenFalam",
    active: "Contribute",
  },
] as const;

test("uses meaningful titles, landmarks and current-page cues", async ({
  page,
  browserName,
}) => {
  for (const { path, title, active } of pages) {
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page).toHaveTitle(title);
    await expect(page.getByRole("banner")).toHaveCount(1);
    await expect(page.getByRole("main")).toHaveCount(1);
    await expect(page.getByRole("contentinfo")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    const current = page.locator("a[aria-current=page]");
    if (active) {
      await expect(current).toHaveText(active);
      await expect(current).toHaveCSS("text-decoration-line", "underline");
    } else {
      await expect(current).toHaveCount(0);
    }

    const skip = page.getByRole("link", { name: "Skip to main content" });
    // The Windows WebKit runner omits links from its default tab order.
    if (browserName === "webkit") {
      await skip.focus();
    } else {
      await page.keyboard.press("Tab");
    }
    await expect(skip).toBeFocused();
    await expect(skip).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
  }
});

test("keeps the 320px layout operable with WCAG text spacing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const { path } of pages) {
    await page.goto(path);
    await page.addStyleTag({
      content: `
        * { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important }
        p { margin-block-end: 2em !important }
      `,
    });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
    for (const link of await page
      .getByRole("navigation")
      .getByRole("link")
      .all()) {
      const box = await link.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(320);
    }
  }
});
