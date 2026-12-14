export const BUCKET = "anchor-photos";

/** Public URL for a stored photo. `thumb` picks the small variant saved next to the full one. */
export function photoUrl(path: string | null | undefined, thumb = false): string | null {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const p = thumb ? path.replace(/\.webp$/, ".thumb.webp") : path;
  return `${base}/storage/v1/object/public/${BUCKET}/${p}`;
}
