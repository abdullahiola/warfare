import { NextResponse } from 'next/server';

// Free public RSS/JSON feeds about Israel-Iran-USA conflict — no API key needed
const FEEDS = [
  // BBC World News JSON feed (public)
  'https://feeds.bbci.co.uk/news/world/middle_east/rss.xml',
  // Reuters world news RSS
  'https://feeds.reuters.com/Reuters/worldNews',
  // Al Jazeera Middle East RSS
  'https://www.aljazeera.com/xml/rss/all.xml',
];

// Keywords to filter relevant stories
const KEYWORDS = ['israel', 'iran', 'usa', 'united states', 'middle east', 'hezbollah', 'hamas', 'gaza', 'idf', 'irgc', 'airstrike', 'missile', 'military', 'pentagon', 'tehran', 'tel aviv'];

function scoreArticle(text: string): number {
  const lower = text.toLowerCase();
  return KEYWORDS.reduce((score, kw) => score + (lower.includes(kw) ? 1 : 0), 0);
}

interface ParsedItem {
  id: string;
  title: string;
  source: string;
  date: string;
  link: string;
  summary: string;
}

function parseRSS(xml: string, sourceName: string): ParsedItem[] {
  const items: ParsedItem[] = [];
  const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g);

  for (const match of itemMatches) {
    const chunk = match[1];
    const title = (chunk.match(/<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/)?.[1] ?? '').trim();
    const link = (chunk.match(/<link>([^<]+)<\/link>/)?.[1] ?? '').trim()
      || (chunk.match(/<link[^>]*\shref="([^"]+)"/)?.[1] ?? '').trim();
    const pubDate = (chunk.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] ?? '').trim();
    const desc = (chunk.match(/<description>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/)
      ?.[1] ?? '').replace(/<[^>]+>/g, '').trim().slice(0, 200);

    if (!title) continue;
    const score = scoreArticle(title + ' ' + desc);
    if (score === 0) continue;

    let dateStr = '';
    if (pubDate) {
      try { dateStr = new Date(pubDate).toISOString().slice(0, 10); } catch { }
    }
    if (!dateStr) dateStr = new Date().toISOString().slice(0, 10);

    items.push({
      id: `${sourceName}-${items.length}`,
      title: title.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'),
      source: sourceName,
      date: dateStr,
      link: link || '#',
      summary: desc || title,
    });
  }
  return items;
}

const SOURCE_NAMES: Record<string, string> = {
  'feeds.bbci.co.uk': 'BBC News',
  'feeds.reuters.com': 'Reuters',
  'www.aljazeera.com': 'Al Jazeera',
};

// Cache for 10 mins
let cache: { items: ParsedItem[]; ts: number } | null = null;
const CACHE_MS = 10 * 60 * 1000;

export async function GET() {
  try {
    // Serve from cache if fresh
    if (cache && Date.now() - cache.ts < CACHE_MS) {
      return NextResponse.json(cache.items);
    }

    const results = await Promise.allSettled(
      FEEDS.map(async (url) => {
        const host = new URL(url).hostname;
        const name = SOURCE_NAMES[host] ?? host;
        const res = await fetch(url, {
          headers: { 'User-Agent': 'Mozilla/5.0 (WarfareTracker/1.0)' },
          next: { revalidate: 600 },
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) throw new Error(`${res.status}`);
        const xml = await res.text();
        return parseRSS(xml, name);
      })
    );

    let items: ParsedItem[] = [];
    for (const r of results) {
      if (r.status === 'fulfilled') items.push(...r.value);
    }

    // Sort by relevance, then date, keep top 20
    items = items
      .sort((a, b) => {
        const scoreA = scoreArticle(a.title + ' ' + a.summary);
        const scoreB = scoreArticle(b.title + ' ' + b.summary);
        if (scoreB !== scoreA) return scoreB - scoreA;
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      })
      .slice(0, 20);

    // Fallback to static seed if all feeds failed
    if (items.length === 0) {
      const { news } = await import('@/lib/db');
      return NextResponse.json(news);
    }

    cache = { items, ts: Date.now() };
    return NextResponse.json(items);
  } catch (err) {
    console.error('News fetch error:', err);
    const { news } = await import('@/lib/db');
    return NextResponse.json(news);
  }
}
