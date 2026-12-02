import Link from "next/link";
import LogoBall from "./LogoBall";
import NavLinks, { type NavItem } from "./NavLinks";
import PushButton from "./PushButton";
import ScrollState from "./ScrollState";
import SearchOverlay from "./SearchOverlay";
import SearchTrigger from "./SearchTrigger";
import CleanMenu from "./CleanMenu";
import ThemeToggle from "./ThemeToggle";
import Ticker from "./Ticker";
import { getCategories, getLatestPublished } from "@/lib/data";
import { scoresEnabled } from "@/lib/scores";
import { getSettings } from "@/lib/settings";
import { HIDDEN_CATEGORIES, TEAM_COLORS } from "@/lib/teams";

// categorie importate dal vecchio sito che non riguardano il calcio
const NOT_FOOTBALL = new Set(["technology"]);

const dateFmt = new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", weekday: "long", day: "numeric", month: "long", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", hour: "2-digit", minute: "2-digit" });

export default async function SiteHeader() {
  const [allCats, settings, latest] = await Promise.all([getCategories(), getSettings(), getLatestPublished()]);
  const mode = settings.logo_spin === "kick" ? "kick" : settings.logo_spin === "spin" || settings.logo_spin === "1" ? "spin" : "";
  const items: NavItem[] = [
    ...(scoresEnabled ? [{ href: "/risultati", label: "Risultati" }] : []),
    ...allCats.filter((c) => c.in_menu).map((c) => ({ href: `/category/${c.slug}`, label: c.name })),
  ];
  // menu a tutto schermo (tre linee): dopo le categorie in primo piano, tutte le altre sul calcio
  const menuItems: NavItem[] = [
    ...items,
    ...allCats.filter((c) => !c.in_menu && !HIDDEN_CATEGORIES.has(c.slug) && !NOT_FOOTBALL.has(c.slug)).map((c) => ({ href: `/category/${c.slug}`, label: c.name })),
  ];
  return (
    <>
      <ScrollState />
      <header className="site-hdr">
        {/* testata da giornale: visibile solo nello stile "Nuovo" */}
        <div className="mast only-new">
          <div className="wrap">
            <span>Edizione di {dateFmt.format(new Date())}</span>
            <span>{latest ? `Aggiornato alle ${timeFmt.format(new Date(latest))}` : "Il calcio, ogni giorno"}</span>
          </div>
        </div>
        {/* barra verde in alto: solo stile "Diretta" */}
        <div className="live-bar only-live">
          <div className="wrap">
            <span className="lb-l"><Link href="/mercato" className="lb-live">Mercato live</Link><Link href="/category/news">News</Link><Link href="/category/esclusiva">Esclusive</Link></span>
            <span className="lb-r">{[["facebook", "Facebook"], ["x", "X"], ["instagram", "Instagram"], ["youtube", "YouTube"], ["telegram", "Telegram"]].filter(([k]) => settings[k]).map(([k, l]) => <a key={k} href={settings[k]} target="_blank" rel="noopener noreferrer">{l}</a>)}</span>
          </div>
        </div>
        <div className="hdr-top">
          <div className="wrap hdr-in">
            <Link href="/" className="logo" aria-label={`${settings.site_title} – home`}>
              <LogoBall mode={mode} />
              {settings.site_title}
            </Link>
            <CleanMenu items={menuItems} />
            <div className="tools no-clean">
              <SearchTrigger />
              {process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && <PushButton vapid={process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY} />}
              <ThemeToggle />
            </div>
          </div>
        </div>
        <p className="live-date only-live">{dateFmt.format(new Date())} ore {timeFmt.format(new Date())}</p>
        <p className="tagline">{settings.tagline}</p>
      </header>
      {/* barra fissa: sibling dell'header, altrimenti "sticky" si fermerebbe con lui */}
      <nav className="nav" aria-label="Categorie">
        <div className="wrap nav-in">
          <Link href="/" className="nav-logo" aria-label="Home" tabIndex={-1}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ball.svg" alt="" width={22} height={22} />
            <span>{settings.site_title}</span>
          </Link>
          <NavLinks items={items} />
        </div>
      </nav>
      <div className="live-teams only-live" aria-label="Squadre">
        <div className="wrap">
          {Object.keys(TEAM_COLORS).map((slug) => (
            <Link key={slug} href={`/tag/${slug}`} title={slug}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <i><img src={`/crests/${slug}.webp`} alt="" width={30} height={30} loading="lazy" /></i><span>{slug}</span>
            </Link>
          ))}
        </div>
      </div>
      <Ticker />
      <SearchOverlay />
    </>
  );
}
