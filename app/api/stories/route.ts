import {NextResponse} from "next/server";
type Feed={name:string;category:string;url:string};
const feeds:Feed[]=[
{name:"Google News · Gujarat",category:"Gujarat",url:"https://news.google.com/rss/search?q=Gujarat&hl=en-IN&gl=IN&ceid=IN:en"},
{name:"Google News · Ahmedabad",category:"Ahmedabad",url:"https://news.google.com/rss/search?q=Ahmedabad&hl=en-IN&gl=IN&ceid=IN:en"},
{name:"Google News · India",category:"India",url:"https://news.google.com/rss/search?q=India+news&hl=en-IN&gl=IN&ceid=IN:en"},
{name:"Google News · World",category:"World",url:"https://news.google.com/rss/search?q=world+news&hl=en-IN&gl=IN&ceid=IN:en"},
{name:"Google News · Politics",category:"Politics",url:"https://news.google.com/rss/search?q=India+politics&hl=en-IN&gl=IN&ceid=IN:en"},
{name:"Google News · Business",category:"Business",url:"https://news.google.com/rss/search?q=India+business&hl=en-IN&gl=IN&ceid=IN:en"},
{name:"Google News · Crime",category:"Crime",url:"https://news.google.com/rss/search?q=Gujarat+crime&hl=en-IN&gl=IN&ceid=IN:en"},
{name:"Google News · Sports",category:"Sports",url:"https://news.google.com/rss/search?q=India+sports&hl=en-IN&gl=IN&ceid=IN:en"},
{name:"Google News · Health",category:"Health",url:"https://news.google.com/rss/search?q=India+health&hl=en-IN&gl=IN&ceid=IN:en"},
{name:"Google News · Technology",category:"Technology",url:"https://news.google.com/rss/search?q=India+technology&hl=en-IN&gl=IN&ceid=IN:en"},
{name:"BBC News",category:"World",url:"https://feeds.bbci.co.uk/news/rss.xml"},
{name:"The Guardian · World",category:"World",url:"https://www.theguardian.com/world/rss"}];
const decode=(s:string)=>s.replace(/<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>/g,"$1").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/<[^>]*>/g,"").trim();
function getTag(b:string,n:string){return decode(b.match(new RegExp(`<${n}(?:\\\\s[^>]*)?>([\\\\s\\\\S]*?)<\\\\/${n}>`,"i"))?.[1]||"");}
export async function GET(){const settled=await Promise.allSettled(feeds.map(async f=>{const r=await fetch(f.url,{headers:{"User-Agent":"GujaratSamacharNewsRadar/0.2 RSS reader"},signal:AbortSignal.timeout(9000),cache:"no-store"});if(!r.ok)throw Error(f.name+" status "+r.status);const xml=await r.text();const blocks=[...xml.matchAll(/<(?:item|entry)\\b[^>]*>([\\s\\S]*?)<\\/(?:item|entry)>/gi)].map(m=>m[1]).slice(0,20);return blocks.map(b=>{const headline=getTag(b,"title"),href=b.match(/<link\\b[^>]*href=["']([^"']+)["'][^>]*\\/?\\s*>/i)?.[1],url=getTag(b,"link")||href||getTag(b,"guid"),published=getTag(b,"pubDate")||getTag(b,"published")||getTag(b,"updated"),summary=getTag(b,"description")||getTag(b,"summary")||getTag(b,"content");return{headline,url,published,source:f.name,category:f.category,summary}}).filter(s=>s.headline&&s.url)}));
const stories=settled.flatMap(x=>x.status==="fulfilled"?x.value:[]),errors=settled.filter(x=>x.status==="rejected").map(x=>String(x.reason)),seen=new Set<string>(),unique=stories.filter(s=>{if(seen.has(s.url))return false;seen.add(s.url);return true}).map(s=>({...s,id:s.url}));return NextResponse.json({stories:unique,fetchedAt:new Date().toISOString(),errors},{headers:{"Cache-Control":"no-store"}})}
