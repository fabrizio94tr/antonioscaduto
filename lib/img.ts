// Versioni ridotte delle foto caricate su Supabase Storage (bucket "media"), servite da /api/img e messe in cache dalla CDN.
// Le miniature delle liste pesano ~15 KB invece di 150-600 KB dell'originale.
const BASE = `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}/storage/v1/object/public/media/`;
export const IMG_WIDTHS = [320, 480, 640, 800, 1200] as const;

export function imgUrl(src: string, w: number) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !src.startsWith(BASE)) return src;
  return `/api/img?p=${encodeURIComponent(src.slice(BASE.length))}&w=${w}`;
}

export function imgSrcSet(src: string, widths: readonly number[]) {
  if (imgUrl(src, widths[0]) === src) return undefined;
  return widths.map((w) => `${imgUrl(src, w)} ${w}w`).join(", ");
}
