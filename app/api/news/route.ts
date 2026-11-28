import { fmtStamp, fmtTime, getArticles } from "@/lib/data";

/** Pagine successive dell'elenco notizie per lo scorrimento continuo (home e categorie). */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const page = Math.min(500, Math.max(1, parseInt(u.searchParams.get("page") ?? "1", 10) || 1));
  const cat = u.searchParams.get("cat") ?? "";
  if (cat && !/^[a-z0-9-]{1,80}$/.test(cat)) return Response.json({ items: [] }, { status: 400 });
  const list = await getArticles({ category: cat || undefined, limit: 30, page });
  const items = list.map((a) => ({ slug: a.slug, title: a.title, image: a.image_url, at: a.published_at, stamp: fmtStamp(a.published_at), time: fmtTime(a.published_at) }));
  return Response.json({ items, more: list.length === 30 }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
