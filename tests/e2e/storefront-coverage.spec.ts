import { expect, test, type APIRequestContext } from "@playwright/test";

// R11.1 gaps: the Home Solutions menu appearing with a real product, the /products price
// filter, and checkout refusing a cart that holds a coming-soon product.
const fixture = () => `http://127.0.0.1:${process.env.E2E_FIXTURE_PORT}`;

type Row = { id: string; slug: string; name: string; price: string | number; stock_quantity: number; category_id: string };

async function update(request: APIRequestContext, slug: string, fields: [string, string][]) {
  const response = await request.post(`${fixture()}/test/product-update?${new URLSearchParams([["slug", slug], ...fields])}`);
  expect(response.status(), await response.text()).toBe(200);
}

async function setCategory(request: APIRequestContext, slug: string, active: boolean) {
  expect((await request.post(`${fixture()}/test/category-active?slug=${slug}&active=${active}`)).status()).toBe(200);
}

async function catalog(request: APIRequestContext) {
  const rows: Row[] = await (await request.get(`${fixture()}/rest/v1/products?is_active=eq.true`)).json();
  const categories: { id: string; slug: string }[] = await (await request.get(`${fixture()}/rest/v1/categories`)).json();
  return { rows: rows.filter((row) => row.stock_quantity > 0), slugOf: (id: string) => categories.find((c) => c.id === id)!.slug };
}

test("the Home Solutions menu link appears with a real Home product and leads to it", async ({ page, request }) => {
  test.skip(process.env.E2E_ISOLATED !== "1", "Catalog changes run only against the disposable local database.");
  test.setTimeout(300_000);
  const { rows, slugOf } = await catalog(request);
  const home = rows.sort((a, b) => a.slug.localeCompare(b.slug))[0];
  const menu = page.getByTestId("main-menu");
  try {
    await setCategory(request, "home-solutions", true);
    await setCategory(request, "home-kitchen", true);
    await update(request, home.slug, [["category", "home-kitchen"]]);
    await expect.poll(async () => {
      await page.goto("/");
      return menu.getByRole("link", { name: "সংসারের সমাধান" }).count();
    }, { timeout: 150_000, intervals: [3_000] }).toBe(1);
    await expect(page.getByTestId("site-footer").getByRole("link", { name: "সংসারের সমাধান" })).toBeVisible();
    await menu.getByRole("link", { name: "সংসারের সমাধান" }).click();
    await expect(page).toHaveURL(/\/products\?section=home$/);
    await expect(page.getByTestId("menu-section-title")).toHaveText("সংসারের সমাধান");
    await expect(page.getByTestId("product-card")).toHaveCount(1);
    await expect(page.getByTestId("product-card")).toContainText(home.name);
  } finally {
    await update(request, home.slug, [["category", slugOf(home.category_id)]]);
    await setCategory(request, "home-kitchen", false);
    await setCategory(request, "home-solutions", false);
  }
});

test("the price filter keeps only matching in-stock prices and leaves out coming soon", async ({ page, request }) => {
  test.skip(process.env.E2E_ISOLATED !== "1", "Catalog changes run only against the disposable local database.");
  const { rows } = await catalog(request);
  const cheapest = [...rows].sort((a, b) => Number(a.price) - Number(b.price))[0];
  const priceOf = new Map(rows.map((row) => [row.id, Number(row.price)]));
  try {
    // A coming-soon product has no confirmed price, so a price filter must not show it.
    await update(request, cheapest.slug, [["stock", "0"], ["availability", "coming_soon"]]);
    for (const [key, test_] of [["under-1500", (p: number) => p < 1500], ["1500-3000", (p: number) => p >= 1500 && p <= 3000], ["over-3000", (p: number) => p > 3000]] as const) {
      await page.goto(`/products?price=${key}`);
      const ids = await page.getByTestId("product-card").evaluateAll((cards) => cards.map((card) => card.getAttribute("data-product-id")!));
      expect(ids, key).not.toContain(cheapest.id);
      for (const id of ids) expect(test_(priceOf.get(id)!), `${key}: ${id}`).toBe(true);
      const expected = rows.filter((row) => row.id !== cheapest.id && test_(Number(row.price))).length;
      expect(ids.length, key).toBe(expected);
    }
  } finally {
    await update(request, cheapest.slug, [["availability", "available"], ["stock", String(cheapest.stock_quantity)]]);
  }
});

test("checkout refuses a cart that holds a coming-soon product", async ({ page, request }) => {
  test.skip(process.env.E2E_ISOLATED !== "1", "Catalog changes run only against the disposable local database.");
  const { rows } = await catalog(request);
  const [soon, buyable] = rows.sort((a, b) => b.slug.localeCompare(a.slug));
  try {
    await update(request, soon.slug, [["stock", "0"], ["availability", "coming_soon"]]);
    await page.goto("/");
    // The cart provider writes its (empty) cart once it has hydrated; seeding before that
    // gets overwritten, so wait for that first write.
    await page.waitForFunction((key) => window.localStorage.getItem(key) !== null, "shoppilot-cart-v1");
    await page.evaluate(([key, a, b]) => window.localStorage.setItem(key, JSON.stringify([{ productId: a, quantity: 1 }, { productId: b, quantity: 1 }])),
      ["shoppilot-cart-v1", soon.id, buyable.id]);
    await page.goto("/checkout");
    await expect(page.getByText("কার্টের কিছু পণ্য এখন পাওয়া যাচ্ছে না। কার্ট থেকে সেগুলো সরিয়ে তারপর অর্ডার করুন।")).toBeVisible();
    await expect(page.getByRole("button", { name: "অর্ডার নিশ্চিত করুন" })).toBeDisabled();
  } finally {
    await page.evaluate((key) => window.localStorage.removeItem(key), "shoppilot-cart-v1").catch(() => {});
    await update(request, soon.slug, [["availability", "available"], ["stock", String(soon.stock_quantity)]]);
  }
});
