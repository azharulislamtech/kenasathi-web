import { expect, test } from "@playwright/test";

// Product photos are served as uploaded, never through Vercel's image optimization,
// which returns 402 when the plan's quota runs out and left thumbnails blank (2026-12-07).
test("product photos load directly, not through /_next/image, and every one renders", async ({ page }) => {
  await page.goto("/products");
  const link = page.locator('[data-testid="product-card"] a[href^="/products/"]').first();
  await page.goto((await link.getAttribute("href"))!);
  const images = page.locator("main img.product-image");
  await expect(images.first()).toBeVisible();
  const sources = await images.evaluateAll((items) => items.map((img) => (img as HTMLImageElement).currentSrc || (img as HTMLImageElement).src));
  expect(sources.length).toBeGreaterThan(0);
  for (const src of sources) expect(src).not.toContain("/_next/image");
  // Scroll the gallery into view so lazy thumbnails load, then check none is broken.
  await images.last().scrollIntoViewIfNeeded();
  await expect.poll(() => images.evaluateAll((items) => items.every((img) => (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0))).toBe(true);
});
