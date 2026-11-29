export const MODEL_PRESETS = ['gpt-6.1-sol', 'gpt-6.1-sol-mini', 'gpt-6.1', 'gpt-5.1'];

export const DEFAULT_MODEL = {
  model: 'gpt-6.1-sol',
  temperature: 0.7,
  topP: 1,
  maxTokens: 4000,
  reasoningEffort: 'medium',
  presencePenalty: 0,
  frequencyPenalty: 0,
};

export const DEFAULT_RESEARCH = {
  count: 6,
  topics: ['AI news', 'LLM release', 'AI agents', 'AI startup funding'],
  keywords: '',
  timeRange: 'week',
  engine: 'google_news',
  region: 'us',
  excludeSources: '',
};

export const DEFAULT_LINKEDIN = {
  tone: 'insightful',
  format: 'insight',
  length: 'medium',
  audience: 'AI builders, founders and engineers',
  useEmojis: true,
  includeHashtags: true,
  hashtagCount: 3,
  includeLink: true,
  cta: 'Follow Build Fast with AI for daily AI updates.',
  customInstructions: '',
};

export const DEFAULT_TWITTER = {
  tone: 'punchy',
  format: 'thread',
  threadLength: 4,
  maxChars: 280,
  numbering: true,
  audience: 'AI builders',
  useEmojis: true,
  includeHashtags: true,
  includeLink: true,
  customInstructions: '',
};

export const TONES = ['insightful', 'punchy', 'professional', 'conversational', 'witty', 'contrarian', 'educational'];
export const LINKEDIN_FORMATS = [
  ['insight', 'Insight / commentary'],
  ['story', 'Storytelling'],
  ['listicle', 'Listicle (key takeaways)'],
  ['news-brief', 'News brief'],
  ['how-to', 'How builders can use this'],
];
export const APPROVE_COUNT = 3;
