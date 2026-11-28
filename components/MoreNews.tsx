"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { imgSrcSet, imgUrl } from "@/lib/img";

type Item = { slug: string; title: string; image: string | null; at: string; stamp: string; time: string };

/** Scorrimento continuo come alfredopedulla.com: arrivati in fondo si caricano le notizie successive. */
export default function MoreNews({ startPage, cat, seen }: { startPage: number; cat?: string; seen: string[] }) {
  const [items, setItems] = useState<Item[]>([]);
  const [done, setDone] = useState(false);
  const page = useRef(startPage);
  const busy = useRef(false);
  const known = useRef(new Set(seen));
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // senza JavaScript resta la paginazione classica; con JavaScript la si nasconde
    document.querySelectorAll<HTMLElement>(".js-pager").forEach((el) => (el.hidden = true));
    const el = end.current;
    if (!el || done) return;
    const load = async () => {
      if (busy.current) return;
      busy.current = true;
      try {
        const r = await fetch(`/api/news?page=${page.current}${cat ? `&cat=${cat}` : ""}`);
        const j: { items: Item[]; more: boolean } = await r.json();
        page.current += 1;
        const fresh = j.items.filter((a) => !known.current.has(a.slug));
        fresh.forEach((a) => known.current.add(a.slug));
        setItems((l) => [...l, ...fresh]);
        if (!j.more) setDone(true);
      } catch {
        setDone(true);
      } finally {
        busy.current = false;
      }
    };
    const io = new IntersectionObserver((e) => e[0].isIntersecting && load(), { rootMargin: "1200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [cat, done]);

  return (
    <>
      {items.length > 0 && (
        <div className="nl-list nl-more">
          {items.map((a) => {
            const set = a.image ? imgSrcSet(a.image, [320, 640]) : undefined;
            return (
              <Link key={a.slug} href={`/${a.slug}`} className="nl-item">
                <time className="nl-time" dateTime={a.at}>{a.time}</time>
                <div className="nl-thumb">
                  {a.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={set ? imgUrl(a.image, 640) : a.image} srcSet={set} sizes={set ? "(max-width: 720px) 152px, 300px" : undefined} alt="" loading="lazy" decoding="async" />
                  ) : <div className="ph" aria-hidden />}
                </div>
                <div className="nl-body">
                  <h3 className="nl-title">{a.title}</h3>
                  <div className="nl-meta">{a.stamp}</div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
      {!done && <div ref={end} className="more-end" aria-hidden />}
    </>
  );
}
