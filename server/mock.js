// Mock data used when API keys are missing (or DEMO_MODE=true) so the full flow can be demoed.
export const mockArticles = [
  { title: 'OpenAI ships agentic workflows to all ChatGPT Enterprise seats', source: 'The Verge', url: 'https://example.com/openai-agents', date: '2 hours ago', summary: 'Enterprise customers can now chain multi-step agents across internal tools with admin-level guardrails.', whyItMatters: 'Agents are moving from demos to default enterprise tooling.', category: 'Product Launch', popularityScore: 94 },
  { title: 'Open-weights model tops coding benchmark, beating closed rivals', source: 'TechCrunch', url: 'https://example.com/open-weights-coding', date: '6 hours ago', summary: 'A new open-weights release posts state-of-the-art results on SWE-style coding evals at a fraction of inference cost.', whyItMatters: 'Builders get frontier-grade coding help they can self-host.', category: 'Open Source', popularityScore: 90 },
  { title: 'EU publishes first enforcement guidance under the AI Act', source: 'Reuters', url: 'https://example.com/eu-ai-act', date: '1 day ago', summary: 'Regulators detail documentation and transparency expectations for general-purpose AI providers.', whyItMatters: 'Compliance now shapes product roadmaps for anyone selling AI in Europe.', category: 'Policy', popularityScore: 85 },
  { title: 'Startup raises $200M to build AI-native chip interconnects', source: 'Bloomberg', url: 'https://example.com/ai-chips', date: '1 day ago', summary: 'The company claims 3x bandwidth improvements for large training clusters.', whyItMatters: 'Compute bottlenecks are shifting from GPUs to networking.', category: 'Funding', popularityScore: 78 },
  { title: 'Study: AI pair programmers cut onboarding time by 40%', source: 'MIT Technology Review', url: 'https://example.com/ai-onboarding', date: '2 days ago', summary: 'A multi-company study finds new engineers ship their first PR significantly faster with AI assistants.', whyItMatters: 'Hard data for teams justifying AI tooling budgets.', category: 'Research', popularityScore: 74 },
  { title: 'Google adds real-time voice agents to its developer platform', source: 'Ars Technica', url: 'https://example.com/voice-agents', date: '2 days ago', summary: 'Developers can deploy low-latency voice agents with tool calling and interruption handling.', whyItMatters: 'Voice becomes a first-class interface for AI products.', category: 'Developer Tools', popularityScore: 72 },
];

export const mockLinkedIn = (stories, opts) => ({
  posts: stories.map((s) => ({
    storyTitle: s.title,
    hook: `${s.title.split(' ').slice(0, 6).join(' ')}… here's why it matters.`,
    content: `${opts.useEmojis ? '🚀 ' : ''}${s.title}\n\n${s.summary}\n\nWhy this matters for builders:\n→ ${s.whyItMatters}\n→ The gap between idea and shipped product keeps shrinking.\n→ The winners will be teams who experiment this week, not next quarter.\n\n${opts.cta ? opts.cta : 'What would you build with this?'}\n\n${opts.includeHashtags ? '#AI #BuildFastWithAI #GenAI' : ''}`.trim(),
    hashtags: opts.includeHashtags ? ['#AI', '#BuildFastWithAI', '#GenAI'] : [],
  })),
});

export const mockTwitter = (stories, opts) => ({
  posts: stories.map((s) => {
    const n = opts.format === 'thread' ? Number(opts.threadLength || 4) : 1;
    const tweets = [`${opts.useEmojis ? '⚡ ' : ''}${s.title}`];
    if (n > 1) tweets.push(s.summary, `Why it matters: ${s.whyItMatters}`);
    while (tweets.length < n) tweets.push(`Takeaway #${tweets.length}: ship small, learn fast.`);
    if (opts.includeHashtags) tweets[tweets.length - 1] += ' #AI #BuildFastWithAI';
    return { storyTitle: s.title, tweets: tweets.slice(0, n) };
  }),
});
