import Link from "next/link";
import { FilterIcon, SearchIcon } from "@/components/ui/icons";
import { ProductCard } from "@/components/modules/product-card";
import { SectionHeading } from "@/components/modules/section-heading";
import { getStoreCategories, getStoreNav, getStoreProducts, type CatalogFilters, type StoreCategory } from "@/lib/catalog";
import { problemByTag } from "@/lib/problems";

export const revalidate = 60;

const listingMetadata = {
  title: "সব পণ্য",
  description:
    "কেনা সাথীর সব পণ্য — Kids & Baby আর সংসারের সমাধান। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।",
  alternates: { canonical: "/products" }
};

export async function generateMetadata({ searchParams }: ProductListingPageProps) {
  const filters = await searchParams;
  const category = firstValue(filters?.category);
  const hasFilters = Boolean(filters?.q || filters?.price || filters?.sort || filters?.section || filters?.availability || filters?.tag);
  const knownCategory = category && (await getStoreCategories()).some((item) => item.slug === category);
  return { ...listingMetadata,
    alternates: { canonical: knownCategory && !hasFilters ? `/categories/${category}` : "/products" },
    ...(hasFilters ? { robots: { index: false, follow: true } } : {})
  };
}

type ProductListingPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

type FilterPanelProps = {
  categories: StoreCategory[];
  filters: CatalogFilters;
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function FilterPanel({ categories, filters }: FilterPanelProps) {
  return (
    <div className="space-y-5">
      {filters.q ? <input name="q" type="hidden" value={filters.q} /> : null}
      {filters.section ? <input name="section" type="hidden" value={filters.section} /> : null}
      {filters.availability ? <input name="availability" type="hidden" value={filters.availability} /> : null}
      {filters.tag ? <input name="tag" type="hidden" value={filters.tag} /> : null}
      <div>
        <label className="text-sm font-semibold text-slate-950" htmlFor="category">
          ক্যাটাগরি
        </label>
        <select
          className="focus-ring mt-2 h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
          defaultValue={filters.category ?? ""}
          id="category"
          name="category"
        >
          <option value="">সব ক্যাটাগরি</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-sm font-semibold text-slate-950" htmlFor="price">
          দাম
        </label>
        <select
          className="focus-ring mt-2 h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
          defaultValue={filters.price ?? ""}
          id="price"
          name="price"
        >
          <option value="">যেকোনো দাম</option>
          <option value="under-1500">৳1,500-এর কম</option>
          <option value="1500-3000">৳1,500 – ৳3,000</option>
          <option value="over-3000">৳3,000-এর বেশি</option>
        </select>
      </div>
      <div>
        <label className="text-sm font-semibold text-slate-950" htmlFor="sort">
          সাজান
        </label>
        <select
          className="focus-ring mt-2 h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
          defaultValue={filters.sort ?? "latest"}
          id="sort"
          name="sort"
        >
          <option value="latest">প্রথমে স্টকে থাকা</option>
          <option value="offers">প্রথমে ছাড়ের পণ্য</option>
          <option value="price-asc">দাম: কম থেকে বেশি</option>
          <option value="price-desc">দাম: বেশি থেকে কম</option>
        </select>
      </div>
      <button className="focus-ring min-h-11 w-full rounded-md bg-slate-950 px-4 text-sm font-semibold text-white hover:bg-blue-700">
        ফিল্টার দেখুন
      </button>
    </div>
  );
}

export default async function ProductListingPage({ searchParams }: ProductListingPageProps) {
  const resolvedSearchParams = await searchParams;
  const filters: CatalogFilters = {
    q: firstValue(resolvedSearchParams?.q),
    category: firstValue(resolvedSearchParams?.category),
    price: firstValue(resolvedSearchParams?.price),
    sort: firstValue(resolvedSearchParams?.sort),
    section: firstValue(resolvedSearchParams?.section),
    availability: firstValue(resolvedSearchParams?.availability),
    tag: firstValue(resolvedSearchParams?.tag)
  };
  // R2.1: the header menu lands here with a section or "শীঘ্রই আসছে" filter.
  const menuTitle =
    filters.section === "kids" ? "Kids & Baby"
      : filters.section === "home" ? "সংসারের সমাধান"
        : filters.availability === "coming_soon" ? "শীঘ্রই আসছে"
          : filters.tag ? problemByTag(filters.tag)?.question ?? null : null;

  const [categories, products, nav] = await Promise.all([
    getStoreCategories(),
    getStoreProducts(filters),
    getStoreNav()
  ]);
  // R2.10: when a search finds nothing, offer popular in-stock products instead of a dead end.
  const popular = filters.q && !products.length
    ? (await getStoreProducts())
        .filter((product) => product.state === "in_stock")
        .sort((left, right) => Number(right.featured) - Number(left.featured))
        .slice(0, 4)
    : [];

  return (
    <section className="py-8 md:py-10">
      <div className="container-page">
        <SectionHeading
          description="নাম বা সমস্যা লিখে খুঁজুন, অথবা ক্যাটাগরি আর দাম দিয়ে বাছাই করুন।"
          eyebrow="পণ্য"
          title="সব পণ্য"
        />

        {menuTitle ? (
          <div className="mb-5" lang="bn">
            <h2 className="text-2xl font-bold text-slate-950" data-testid="menu-section-title">{menuTitle}</h2>
            {filters.section === "kids" && nav.kidsCategories.length ? (
              <nav aria-label="Kids & Baby ক্যাটাগরি" className="mt-3 flex flex-wrap gap-2 rounded-lg bg-sky-50 p-2" data-testid="kids-category-menu">
                {nav.kidsCategories.map((item) => (
                  <Link
                    className={`rounded-full px-3 py-2 text-sm font-semibold ${filters.category === item.slug ? "bg-sky-600 text-white" : "bg-white text-sky-800 hover:bg-sky-100"}`}
                    href={`/products?section=kids&category=${encodeURIComponent(item.slug)}`}
                    key={item.slug}
                  >
                    {item.name}
                  </Link>
                ))}
              </nav>
            ) : null}
          </div>
        ) : null}

        <div className="mb-5 grid gap-3 lg:grid-cols-[1fr_auto]">
          <form action="/products" className="relative">
            <label>
              <span className="sr-only">পণ্য খুঁজুন</span>
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className="focus-ring h-12 w-full rounded-md border border-slate-200 bg-white pl-10 pr-4 text-sm"
                defaultValue={filters.q ?? ""}
                name="q"
                placeholder="পণ্য বা সমস্যা লিখে খুঁজুন…"
                type="search"
              />
            </label>
          </form>
          <details className="group rounded-lg border border-slate-200 bg-white p-3 lg:hidden">
            <summary className="menu-summary flex min-h-10 cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-slate-950">
              <span className="inline-flex items-center gap-2">
                <FilterIcon className="h-4 w-4" />
                ফিল্টার
              </span>
              <span className="text-slate-500 group-open:hidden">খুলুন</span>
              <span className="hidden text-slate-500 group-open:inline">বন্ধ করুন</span>
            </summary>
            <form action="/products" className="mt-4 border-t border-slate-200 pt-4">
              <FilterPanel categories={categories} filters={filters} />
            </form>
          </details>
        </div>

        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="hidden rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:block">
            <h2 className="mb-4 text-base font-bold text-slate-950">ফিল্টার</h2>
            <form action="/products">
              <FilterPanel categories={categories} filters={filters} />
            </form>
          </aside>

          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600" lang="bn">{products.length.toLocaleString("bn-BD")}টি পণ্য</p>
              <Link className="focus-ring inline-flex min-h-11 items-center text-sm font-semibold text-blue-700 hover:text-blue-900" href="/cart">
                কার্ট দেখুন
              </Link>
            </div>
            {products.length ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              Object.values(filters).some(Boolean) ? (
              <div className="rounded-lg border border-slate-200 bg-white p-6 text-center shadow-sm" data-testid="search-empty" lang="bn">
                <h2 className="text-lg font-bold text-slate-950">
                  {filters.q ? `“${filters.q}” দিয়ে কোনো পণ্য পাওয়া যায়নি` : "এই বাছাইয়ে কোনো পণ্য নেই"}
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  অন্য শব্দে খুঁজে দেখুন — বাংলা বা ইংরেজি দুটোই চলে, যেমন “পাজল” বা “puzzle”। অথবা বাছাই মুছে সব পণ্য দেখুন।
                </p>
                <Link
                  className="focus-ring mt-5 inline-flex min-h-11 items-center justify-center rounded-md border border-slate-300 px-5 text-sm font-semibold text-slate-950 hover:bg-slate-50"
                  href="/products"
                >
                  বাছাই মুছুন
                </Link>
              </div>
              ) : (
              // Nothing on sale at all (for example right after the V12 cutover): say so plainly.
              <p className="rounded-lg border border-slate-200 bg-white p-6 text-base text-slate-700" data-testid="store-empty" lang="bn">
                এই মুহূর্তে বিক্রির জন্য কোনো পণ্য নেই। পণ্য নিজের হাতে আসার পর তবেই এখানে দেখানো হবে।
              </p>
              )
            )}
            {popular.length ? (
              <section className="mt-8" data-testid="search-popular" lang="bn">
                <h2 className="mb-4 text-xl font-bold text-slate-950">জনপ্রিয় পণ্য</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {popular.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
