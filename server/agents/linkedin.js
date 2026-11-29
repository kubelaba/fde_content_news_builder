import { callLLM } from '../llm.js';
import { isDemo } from '../config.js';
import { mockLinkedIn } from '../mock.js';

const LENGTHS = { short: '600-900 characters', medium: '1,000-1,600 characters', long: '1,800-2,600 characters' };

export function linkedinPrompt(o) {
  return `You are the LinkedIn Agent for "Build Fast with AI". Write high-performing LinkedIn posts about AI news for ${o.audience || 'AI builders, founders and engineers'}.
Style guide:
- Tone: ${o.tone}. Format: ${o.format}. Length: ${LENGTHS[o.length] || LENGTHS.medium}.
- Open with a scroll-stopping hook line (no "In today's fast-paced world").
- Short paragraphs and line breaks for mobile readability. No markdown headings or **bold**.
- ${o.useEmojis ? 'Use emojis sparingly as visual bullets.' : 'Do not use emojis.'}
- ${o.includeHashtags ? `End with ${o.hashtagCount || 3} relevant hashtags, always including #BuildFastWithAI.` : 'No hashtags.'}
- ${o.includeLink ? 'Mention that the source link is in the first comment.' : 'Do not reference links.'}
- ${o.cta ? `End with this call to action, adapted naturally: "${o.cta}"` : 'End with a question that invites comments.'}
${o.customInstructions ? `- Extra instructions: ${o.customInstructions}` : ''}
Stick to facts in the story. Respond with JSON: {"posts":[{"storyTitle","hook","content","hashtags":[]}]} with one post per story, in order.`;
}

export async function runLinkedInAgent({ stories, options, model }, log = () => {}) {
  if (isDemo('openai')) {
    await new Promise((r) => setTimeout(r, 1200));
    return mockLinkedIn(stories, options);
  }
  log(`Drafting ${stories.length} LinkedIn post(s)…`);
  return callLLM({
    system: linkedinPrompt(options),
    user: `Stories:\n${JSON.stringify(stories.map(({ title, source, url, summary, whyItMatters }) => ({ title, source, url, summary, whyItMatters })), null, 1)}${options.feedback ? `\n\nRevision feedback from the editor: ${options.feedback}` : ''}`,
    settings: model,
  });
}
