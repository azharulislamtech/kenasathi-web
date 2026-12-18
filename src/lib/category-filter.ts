// A section root (Kids & Baby, সংসারের সমাধান) holds no products itself; its products sit
// in sub-categories. So "/products?category=<root>" filters by the root's section, the
// same way the category page does, instead of matching no product at all.
type CategoryLike = { slug: string; section?: "kids" | "home"; parentSlug?: string };
type FilterLike = { category?: string; section?: string };

export function resolveCategoryFilter<T extends FilterLike>(filters: T, categories: CategoryLike[]): T {
  const slug = filters.category?.trim().toLowerCase();
  if (!slug) return filters;
  const root = categories.find((item) => item.slug === slug && item.section && !item.parentSlug);
  if (!root) return filters;
  return { ...filters, category: undefined, section: root.section };
}
