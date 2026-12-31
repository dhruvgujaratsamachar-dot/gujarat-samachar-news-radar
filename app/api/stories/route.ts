import { NextResponse } from "next/server";
// Starter RSS endpoint. Add vetted feeds and robust parsing/rate-limit handling before production.
const FEEDS = [
  { name: "BBC News", url: "https://feeds.bbci.co.uk/news/rss.xml" },
  { name: "The Guardian", url: "https://www.theguardian.com/world/rss" }
];
export async function GET() {
  const results = await Promise.allSettled(FEEDS.map(async feed => {
    const res = await fetch(feed.url, { headers: { "User-Agent": "GujaratSamacharNewsRadar/0.1 newsroom RSS reader" }, next: { revalidate: 300 } });
    if (!res.ok) throw new Error(`${feed.name} RSS returned ${res.status}`);
    const xml = await res.text();
    // Lightweight extraction for starter only; replace with a proper RSS/Atom parser for production.
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].slice(0, 15).map(match => {
      const block = match[1];
      const read = (tag:string) => (block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"))?.[1] || "").replace(/<!\[CDATA\[|\]\]>/g,"").replace(/<[^>]+>/g,"").trim();
      return { headline: read("title"), url: read("link"), published: read("pubDate"), source: feed.name, category: "World" };
    }).filter(item => item.headline && item.url);
    return items;
  }));
  const stories = results.flatMap(r => r.status === "fulfilled" ? r.value : []);
  return NextResponse.json({ stories, fetchedAt: new Date().toISOString(), note: "Starter feed set; expand and validate sources before newsroom production." });
}
