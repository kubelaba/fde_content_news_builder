import { callLLM } from '../llm.js';
import { isDemo } from '../config.js';
import { mockTwitter } from '../mock.js';

export function twitterPrompt(o) {
  const thread = o.format === 'thread';
  return `You are the X/Twitter Agent for "Build Fast with AI". Write ${thread ? `a ${o.threadLength}-tweet thread` : 'a single tweet'} per story for ${o.audience || 'AI builders'}.
Rules:
- Tone: ${o.tone}. Every tweet MUST be <= ${o.maxChars || 280} characters.
- ${thread ? 'Tweet 1 is the hook and must make people want to read on. Number tweets like "1/" only if numbering is on. Last tweet wraps up with a takeaway.' : 'Pack the news plus one sharp insight into one tweet.'}
- Numbering: ${o.numbering ? 'on' : 'off'}.
- ${o.useEmojis ? 'Emojis allowed, max 2 per tweet.' : 'No emojis.'}
- ${o.includeHashtags ? 'Use at most 2 hashtags total, in the final tweet (e.g. #AI #BuildFastWithAI).' : 'No hashtags.'}
- ${o.includeLink ? 'Include the source URL in the final tweet (counts as 23 chars).' : 'No links.'}
${o.customInstructions ? `- Extra instructions: ${o.customInstructions}` : ''}
Stick to facts in the story. Respond with JSON: {"posts":[{"storyTitle","tweets":["..."]}]} one entry per story, in order.`;
}

export async function runTwitterAgent({ stories, options, model }, log = () => {}) {
  if (isDemo('openai')) {
    await new Promise((r) => setTimeout(r, 900));
    return mockTwitter(stories, options);
  }
  log(`Drafting ${stories.length} ${options.format === 'thread' ? 'thread(s)' : 'tweet(s)'}…`);
  return callLLM({
    system: twitterPrompt(options),
    user: `Stories:\n${JSON.stringify(stories.map(({ title, source, url, summary, whyItMatters }) => ({ title, source, url, summary, whyItMatters })), null, 1)}${options.feedback ? `\n\nRevision feedback from the editor: ${options.feedback}` : ''}`,
    settings: model,
  });
}
