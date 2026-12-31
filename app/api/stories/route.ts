import { NextResponse } from "next/server";

type Feed = { name: string; category: string; url: string };
type Story = { headline: string; url: string; published: string; source: string; category: string; summary: string; id: string };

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
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]*>/g, "").trim();
}
function getTag(block: string, name: string): string {
  const expression = new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + name + ">", "i");
  return cleanText(block.match(expression)?.[1] || "");
}
function getLink(block: string): string {
  const link = getTag(block, "link");
  if (link) return link;
  return block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?\s*>/i)?.[1] || getTag(block, "guid");
}

// Normalize headline words for a lightweight topic similarity check.
// This is intentionally conservative: clusters only when overlap is substantial.
function tokens(text: string): Set<string> {
  const stop = new Set(["the","a","an","and","or","to","of","in","on","at","for","with","as","by","from","after","amid","over","under","into","is","are","was","were","be","been","being","this","that","these","those","it","its","their","his","her","they","he","she","says","said","report","reports","latest","update","news"]);
  return new Set(text.toLowerCase().replace(/&amp;/g, "&").replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(word => word.length > 2 && !stop.has(word)));
}
function similarity(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let intersection = 0;
  for (const word of a) if (b.has(word)) intersection++;
  return intersection / Math.min(a.size, b.size);
}
function clusterStories(stories: Story[]) {
  const groups: { key: string; lead: Story; stories: Story[]; words: Set<string> }[] = [];
  for (const story of stories) {
    const wordSet = tokens(story.headline);
    let best: typeof groups[number] | undefined;
    let bestScore = 0;
    for (const group of groups) {
      const score = similarity(wordSet, group.words);
      if (score > bestScore) { bestScore = score; best = group; }
    }
    if (best && bestScore >= 0.62) {
      best.stories.push(story);
      // Union terms gently, helping recognize further reports on this same headline.
      for (const word of wordSet) best.words.add(word);
      if (Date.parse(story.published || "") > Date.parse(best.lead.published || "")) best.lead = story;
    } else {
      groups.push({ key: story.id, lead: story, stories: [story], words: wordSet });
    }
  }
  return groups.map(group => ({
    ...group.lead,
    id: group.key,
    relatedReports: group.stories.filter(story => story.id !== group.lead.id),
    sourceCount: new Set(group.stories.map(story => story.source)).size,
    reportCount: group.stories.length
  }));
}

export async function GET() {
  const results = await Promise.allSettled(feeds.map(async feed => {
    const response = await fetch(feed.url, {
      headers: { "User-Agent": "GujaratSamacharNewsRadar/0.3 RSS reader" },
      signal: AbortSignal.timeout(9000), cache: "no-store"
    });
    if (!response.ok) throw new Error(feed.name + " returned " + response.status);
    const xml = await response.text();
    const blocks = Array.from(xml.matchAll(/<(?:item|entry)\b[^>]*>([\s\S]*?)<\/(?:item|entry)>/gi)).slice(0, 20).map(match => match[1]);
    return blocks.map(block => {
      const headline = getTag(block, "title");
      const url = getLink(block);
      const published = getTag(block, "pubDate") || getTag(block, "published") || getTag(block, "updated") || getTag(block, "dc:date");
      const summary = getTag(block, "description") || getTag(block, "summary") || getTag(block, "content");
      return { headline, url, published, source: feed.name, category: feed.category, summary, id: url };
    }).filter(story => story.headline && story.url) as Story[];
  }));

  const stories = results.flatMap(result => result.status === "fulfilled" ? result.value : []);
  const errors = results.filter(result => result.status === "rejected").map(result => String(result.reason));
  const exactUnique = Array.from(new Map(stories.map(story => [story.url, story])).values());
  exactUnique.sort((a,b) => Date.parse(b.published || "") - Date.parse(a.published || ""));
  const clustered = clusterStories(exactUnique);

  return NextResponse.json(
    { stories: clustered, fetchedAt: new Date().toISOString(), errors },
    { headers: { "Cache-Control": "no-store" } }
  );
}
