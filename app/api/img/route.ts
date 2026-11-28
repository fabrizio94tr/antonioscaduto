import sharp from "sharp";
import { IMG_WIDTHS } from "@/lib/img";

/** Foto del bucket "media" ridimensionata e convertita in WebP. La CDN di Vercel la tiene in cache per un anno. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const p = u.searchParams.get("p") ?? "";
  const w = Number(u.searchParams.get("w"));
  // solo percorsi del bucket "media" e larghezze previste: niente richieste verso altri siti
  if (!/^[\w\-./%]+\.(jpe?g|png|webp|gif|avif)$/i.test(p) || p.includes("..") || !(IMG_WIDTHS as readonly number[]).includes(w)) {
    return new Response("Richiesta non valida", { status: 400 });
  }
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return new Response("Non configurato", { status: 500 });
  const orig = `${base}/storage/v1/object/public/media/${p.split("/").map(encodeURIComponent).join("/")}`;
  const r = await fetch(orig, { cache: "no-store" });
  if (!r.ok) return Response.redirect(orig, 302);
  try {
    const out = await sharp(Buffer.from(await r.arrayBuffer()), { failOn: "none" })
      .rotate()
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 72 })
      .toBuffer();
    return new Response(new Uint8Array(out), {
      headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable" },
    });
  } catch {
    return Response.redirect(orig, 302);
  }
}
