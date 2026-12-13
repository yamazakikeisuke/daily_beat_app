// Writes public/news.json from the Asahi Shimbun Digital RSS. Run by the Pages workflow every morning
// at 04:00 JST and on every deploy; the file goes into the published site only and is never committed.
//
// Only what the game needs is kept for each article:
//   t    headline
//   url  link to the article on asahi.com
//   cat  section name (used to pick light sections and to skip obituaries)
//   date publication time (used to judge "last 24 hours" for the pause on disaster days)
// Summaries, bodies, images and every other field of the feed are dropped.
//
// Usage: node scripts/fetch-news.mjs [output path]   (Node 18 or later, no packages)
// If the feed cannot be read, no file is written and the script still exits 0,
// so the site is published anyway and shows its sample articles.
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

const FEED = 'https://www.asahi.com/rss/asahi/newsheadlines.rdf';
const OUT = process.argv[2] || 'public/news.json';
const MAX = 40;

const decode = s => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')
  .trim();
const tag = (xml, name) => { const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`)); return m ? decode(m[1]) : '' };

async function main() {
  let xml;
  try {
    const r = await fetch(FEED, { headers: { 'User-Agent': 'daily-beat-news' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    xml = await r.text();
  } catch (e) {
    console.warn(`::warning::news not fetched (${e.message}); the site will show sample articles`);
    return;
  }
  const items = [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/g)].map(([it]) => {
    const url = tag(it, 'link').replace(/^http:/, 'https:');
    return { t: tag(it, 'title'), url, cat: tag(it, 'dc:subject'), date: tag(it, 'dc:date') };
  }).filter(a => a.t && /^https:\/\/www\.asahi\.com\//.test(a.url)).slice(0, MAX);
  if (!items.length) {
    console.warn('::warning::the feed had no usable items; the site will show sample articles');
    return;
  }
  const out = { fetchedAt: new Date().toISOString(), source: '朝日新聞デジタル', items };
  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(out));
  console.log(`wrote ${items.length} headlines to ${OUT}`);
}
main();
