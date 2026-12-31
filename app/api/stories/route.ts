import { NextResponse } from "next/server";

type Feed = { name: string; category: string; url: string };

const feeds: Feed[] = [
  { name: "Google News · Gujarat", category: "Gujarat", url: "https://news.google.com/rss/search?q=Gujarat&hl=en-IN&gl=IN&ceid=IN:en" },
  { name: "Google News · Ahmedabad", category: "Ahmedabad", url: "https://news.google.com/rss/search?q=Ahmedabad&hl=en-IN&gl=IN&ceid=IN:en" },
  { name: "Google News · India", category: "India", url: "https://news.google.com/rss/search?q=India+news&hl=en-IN&gl=IN&ceid=IN:en" },
  { name: "Google News · World", category: "World", url: "https://news.google.com/rss/search?q=world+news&hl=en-IN&gl=IN&ceid=IN:en" },
  { name: "Google News · Politics", category: "Politics", url: "https://news.google.com/rss/search?q=India+politics&hl=en-IN&gl=IN&ceid=IN:en" },
  { name: "Google News · Business", category: "Business", url: "https://news.google.com/rss/search?q=India+business&hl=en-IN&gl=IN&ceid=IN:en" },
  { name: "Google News · Crime", category: "Crime", url: "https://news.google.com/rss/search?q=Gujarat+crime&hl=en-IN&gl=IN&ceid=IN:en" },
  { name: "Google News · Sports", category: "Sports", url: "https://news.google.com/rss/search?q=India+sports&hl=en-IN&gl=IN&ceid=IN:en" },
  { name: "Google News · Health", category: "Health", url: "https://news.google.com/rss/search?q=India+health&hl=en-IN&gl=IN&ceid=IN:en" },
  { name: "Google News · Technology", category: "Technology", url: "https://news.google.com/rss/search?q=India+technology&hl=en-IN&gl=IN&ceid=IN:en" },
  { name: "BBC News", category: "World", url: "https://feeds.bbci.co.uk/news/rss.xml" },
  { name: "The Guardian · World", category: "World", url: "https://www.theguardian.com/world/rss" }
];

function cleanText(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]*>/g, "")
    .trim();
}

function getTag(block: string, name: string): string {
  const expression = new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + name + ">", "i");
  return cleanText(block.match(expression)?.[1] || "");
}

function getLink(block: string): string {
  const regular = getTag(block, "link");
  if (regular) return regular;
  const atom = block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?\s*>/i);
  return atom?.[1] || getTag(block, "guid");
}

export async function GET() {
  const results = await Promise.allSettled(
    feeds.map(async (feed) => {
      const response = await fetch(feed.url, {
        headers: { "User-Agent": "GujaratSamacharNewsRadar/0.2 RSS reader" },
        signal: AbortSignal.timeout(9000),
        cache: "no-store"
      });

      if (!response.ok) throw new Error(feed.name + " returned " + response.status);

      const xml = await response.text();
      const itemMatches = Array.from(xml.matchAll(/<(?:item|entry)\b[^>]*>([\s\S]*?)<\/(?:item|entry)>/gi));
      const blocks = itemMatches.slice(0, 20).map((match) => match[1]);

      return blocks.map((block) => {
        const headline = getTag(block, "title");
        const url = getLink(block);
        const published = getTag(block, "pubDate") || getTag(block, "published") || getTag(block, "updated") || getTag(block, "dc:date");
        const summary = getTag(block, "description") || getTag(block, "summary") || getTag(block, "content");
        return { headline, url, published, source: feed.name, category: feed.category, summary };
      }).filter((story) => story.headline && story.url);
    })
  );

  const stories = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  const errors = results.filter((result) => result.status === "rejected").map((result) => String(result.reason));
  const seen = new Set<string>();
  const unique = stories.filter((story) => {
    if (seen.has(story.url)) return false;
    seen.add(story.url);
    return true;
  }).map((story) => ({ ...story, id: story.url }));

  return NextResponse.json(
    { stories: unique, fetchedAt: new Date().toISOString(), errors },
    { headers: { "Cache-Control": "no-store" } }
  );
}
