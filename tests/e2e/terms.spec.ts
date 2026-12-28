import { expect, test } from "@playwright/test";

// DBID needs Bangla terms that state buying and selling, delivery time, refunds,
// returns and after-sales service (dbid.gov.bd/faq, questions 1-2).
test("terms are Bangla, cover every DBID topic and fit a 390px phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/terms");
  await expect(page.getByRole("heading", { level: 1, name: "শর্তাবলি" })).toBeVisible();
  for (const name of ["ক্রয়-বিক্রয় ও অর্ডার", "ডেলিভারির সময়সীমা", "পণ্য ফেরত ও বদল", "মূল্য ফেরত", "বিক্রয়োত্তর সেবা"]) {
    await expect(page.getByRole("heading", { name })).toBeVisible();
  }
  const delivery = page.getByTestId("terms-delivery-time");
  await expect(delivery).toContainText("ময়মনসিংহ জেলায়: সর্বোচ্চ ২ দিন");
  await expect(delivery).toContainText("ঢাকাসহ বাকি সব জেলায়: সর্বোচ্চ ৩ দিন");
  await expect(page.locator("article")).not.toContainText("Terms & Conditions");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("product page shows the same delivery time as the terms", async ({ page }) => {
  await page.goto("/products");
  const card = page.locator('a[href^="/products/"]').first();
  test.skip((await card.count()) === 0, "No visible products in this catalog.");
  await card.click();
  const line = page.getByTestId("product-delivery-time");
  await expect(line).toContainText("ময়মনসিংহ জেলায় সর্বোচ্চ ২ দিন");
  await expect(line).toContainText("বাকি সব জেলায় সর্বোচ্চ ৩ দিন");
});
