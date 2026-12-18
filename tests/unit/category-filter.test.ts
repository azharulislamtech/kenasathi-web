import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveCategoryFilter } from "../../src/lib/category-filter";
import { IMAGE_ALT_MAX, parseImageAlt } from "../../src/lib/admin/image-alt";

const categories = [
  { slug: "kids-baby", section: "kids" as const },
  { slug: "kids-education", section: "kids" as const, parentSlug: "kids-baby" },
  { slug: "home-solutions", section: "home" as const },
  { slug: "home-kitchen", section: "home" as const, parentSlug: "home-solutions" },
  { slug: "fashion" }
];

test("a section root in the category filter becomes its section", () => {
  assert.deepEqual(resolveCategoryFilter({ category: "home-solutions", sort: "latest" }, categories), {
    category: undefined,
    section: "home",
    sort: "latest"
  });
  assert.deepEqual(resolveCategoryFilter({ category: " Kids-Baby " }, categories), { category: undefined, section: "kids" });
});

test("sub-categories, plain categories and unknown slugs are left as they are", () => {
  assert.deepEqual(resolveCategoryFilter({ category: "home-kitchen" }, categories), { category: "home-kitchen" });
  assert.deepEqual(resolveCategoryFilter({ category: "fashion" }, categories), { category: "fashion" });
  assert.deepEqual(resolveCategoryFilter({ category: "nope" }, categories), { category: "nope" });
  assert.deepEqual(resolveCategoryFilter({ q: "পাত্র" }, categories), { q: "পাত্র" });
});

test("image alt text is trimmed, empty clears it, and too long is refused", () => {
  assert.deepEqual(parseImageAlt("  ৪ মাপের   কার্ড "), { value: "৪ মাপের কার্ড" });
  assert.deepEqual(parseImageAlt(""), { value: null });
  assert.deepEqual(parseImageAlt(null), { value: null });
  assert.ok("error" in parseImageAlt("ক".repeat(IMAGE_ALT_MAX + 1)));
  assert.deepEqual(parseImageAlt("ক".repeat(IMAGE_ALT_MAX)), { value: "ক".repeat(IMAGE_ALT_MAX) });
});
