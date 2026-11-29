import { callLLM } from '../llm.js';
import { serpSearch } from '../tools/serpapi.js';
import { isDemo } from '../config.js';
import { mockArticles } from '../mock.js';

const SYSTEM = `You are the Research Agent for "Build Fast with AI", a community that helps builders, founders and engineers ship with AI.
Given raw search results, pick the most popular, newsworthy and builder-relevant AI stories.
Rules:
- De-duplicate: if several results cover the same story, merge them into one and keep the most authoritative source.
- Prefer concrete news (launches, releases, research, funding, policy) over listicles, SEO pages or opinion fluff.
- Only use facts present in the results. Never invent URLs.
Respond with JSON: {"articles":[{"title","source","url","date","summary","whyItMatters","category","popularityScore"}]}
- summary: 2-3 sentences. whyItMatters: 1 sentence aimed at AI builders.
- category: one of Product Launch, Research, Open Source, Funding, Policy, Developer Tools, Industry.
- popularityScore: 0-100 estimate of how much attention/engagement the story is getting.
Sort by popularityScore descending.`;

/**
 * Research Agent: plans queries → searches with SerpAPI → asks the LLM to dedupe, rank and summarize.
 * `log` streams progress events to the UI.
 */
export async function runResearchAgent({ research, model }, log = () => {}) {
  const count = Math.min(8, Math.max(5, Number(research.count) || 6));

  if (isDemo()) {
    log('Demo mode: API keys not configured, returning sample articles.');
    await new Promise((r) => setTimeout(r, 900));
    return { articles: mockArticles.slice(0, count), demo: true };
  }

  const base = (research.topics?.length ? research.topics : ['artificial intelligence']).slice(0, 5);
  const queries = base.map((t) => `${t} ${research.keywords || ''}`.trim());
  log(`Searching ${queries.length} queries via SerpAPI (${research.engine}, past ${research.timeRange})…`);

  const settled = await Promise.allSettled(
    queries.map((q) => serpSearch({ query: q, engine: research.engine, timeRange: research.timeRange, region: research.region, num: 10 })),
  );
  const results = settled.flatMap((s) => (s.status === 'fulfilled' ? s.value : []));
  settled.filter((s) => s.status === 'rejected').forEach((s) => log(`Search warning: ${s.reason.message}`));

  // URL-level dedupe before handing to the model
  const seen = new Set();
  const unique = results.filter((r) => (seen.has(r.url) ? false : seen.add(r.url)));
  if (!unique.length) throw new Error('No search results found. Try broader topics or a longer time range.');
  log(`Found ${unique.length} unique results. Ranking with ${model.model}…`);

  const excluded = research.excludeSources ? `\nExclude these sources: ${research.excludeSources}` : '';
  const out = await callLLM({
    system: SYSTEM,
    user: `Select exactly ${count} stories.${excluded}\n\nSearch results:\n${JSON.stringify(unique.slice(0, 50), null, 1)}`,
    settings: model,
  });

  const byUrl = Object.fromEntries(unique.map((r) => [r.url, r]));
  const articles = (out.articles || []).slice(0, count).map((a, i) => ({
    ...a,
    id: `a${i}`,
    thumbnail: byUrl[a.url]?.thumbnail || '',
  }));
  log(`Selected ${articles.length} stories.`);
  return { articles };
}
