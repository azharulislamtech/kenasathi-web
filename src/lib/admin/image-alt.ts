// Each product image can say what it shows ("৪ মাপের কার্ড", "ড্রয়ারে সাজানো"), for screen
// readers and search. An empty value clears it, and the store then falls back to the
// product name.
export const IMAGE_ALT_MAX = 150;

export function parseImageAlt(raw: unknown): { value: string | null } | { error: string } {
  const value = String(raw ?? "").replace(/\s+/g, " ").trim();
  if (!value) return { value: null };
  if (value.length > IMAGE_ALT_MAX) return { error: `Image description must be ${IMAGE_ALT_MAX} characters or fewer.` };
  return { value };
}
