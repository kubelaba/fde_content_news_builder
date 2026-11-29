import 'dotenv/config';

export const config = {
  port: Number(process.env.API_PORT || 8787),
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    baseUrl: (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, ''),
    defaultModel: process.env.OPENAI_MODEL || 'gpt-6.1-sol',
  },
  serpapi: {
    apiKey: process.env.SERPAPI_API_KEY || '',
  },
  forceDemo: String(process.env.DEMO_MODE).toLowerCase() === 'true',
};

/** Demo mode kicks in automatically when keys are missing so the UI is always usable. */
export const isDemo = (kind) => {
  if (config.forceDemo) return true;
  if (kind === 'openai') return !config.openai.apiKey;
  if (kind === 'serpapi') return !config.serpapi.apiKey;
  return !config.openai.apiKey || !config.serpapi.apiKey;
};
