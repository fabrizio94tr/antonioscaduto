import { imgSrcSet, imgUrl } from "@/lib/img";

/** Foto di copertina. Con `sizes` usa le versioni ridotte (/api/img): le liste caricano miniature leggere. */
export default function Cover({ src, alt = "", priority = false, sizes, widths = [320, 640] }: { src: string | null; alt?: string; priority?: boolean; sizes?: string; widths?: readonly number[] }) {
  if (!src) return <div className="ph" aria-hidden />;
  const srcSet = sizes ? imgSrcSet(src, widths) : undefined;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={srcSet ? imgUrl(src, widths[widths.length - 1]) : src} srcSet={srcSet} sizes={srcSet ? sizes : undefined} alt={alt} loading={priority ? "eager" : "lazy"} decoding="async" {...(priority ? { fetchPriority: "high" as const } : {})} />;
}
