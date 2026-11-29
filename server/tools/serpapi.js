import { config } from '../config.js';

const WHEN = { day: 'qdr:d', week: 'qdr:w', month: 'qdr:m' };

/**
 * Search tool for the research agent. Uses SerpAPI's Google News engine by default,
 * or Google web search with a time filter.
 */
export async function serpSearch({ query, engine = 'google_news', timeRange = 'week', num = 10, region = 'us' }) {
  const params = new URLSearchParams({ api_key: config.serpapi.apiKey, q: query, gl: region, hl: 'en' });
  if (engine === 'google_news') {
    params.set('engine', 'google_news');
    // Google News supports "when:" operators in the query string
    params.set('q', `${query} when:${{ day: '1d', week: '7d', month: '30d' }[timeRange] || '7d'}`);
  } else {
    params.set('engine', 'google');
    params.set('num', String(num));
    if (WHEN[timeRange]) params.set('tbs', WHEN[timeRange]);
  }

  const res = await fetch(`https://serpapi.com/search.json?${params}`);
  const data = await res.json();
  if (!res.ok || data.error) throw new Error(`SerpAPI: ${data.error || res.status}`);

  const raw = engine === 'google_news'
    ? (data.news_results || []).flatMap((r) => (r.stories ? r.stories : [r]))
    : data.organic_results || [];

  return raw
    .filter((r) => r.link && r.title)
    .slice(0, num)
    .map((r) => ({
      title: r.title,
      url: r.link,
      source: r.source?.name || r.source || r.displayed_link || new URL(r.link).hostname,
      date: r.date || '',
      snippet: r.snippet || '',
      thumbnail: r.thumbnail || r.source?.icon || '',
    }));
}
