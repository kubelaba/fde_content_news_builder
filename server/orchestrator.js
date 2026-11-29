import { runLinkedInAgent } from './agents/linkedin.js';
import { runTwitterAgent } from './agents/twitter.js';

/**
 * Fan-out step: after human approval, the LinkedIn and Twitter agents run in parallel.
 * Each agent reports its own lifecycle via `emit` so the UI can show live per-agent status.
 */
export async function runContentAgents({ stories, linkedin, twitter, model, platforms = ['linkedin', 'twitter'] }, emit) {
  const agents = {
    linkedin: () => runLinkedInAgent({ stories, options: linkedin, model }, (m) => emit({ agent: 'linkedin', type: 'log', message: m })),
    twitter: () => runTwitterAgent({ stories, options: twitter, model }, (m) => emit({ agent: 'twitter', type: 'log', message: m })),
  };

  await Promise.allSettled(
    platforms.filter((p) => agents[p]).map(async (agent) => {
      const started = Date.now();
      emit({ agent, type: 'start' });
      try {
        const result = await agents[agent]();
        emit({ agent, type: 'done', result, ms: Date.now() - started });
      } catch (err) {
        emit({ agent, type: 'error', message: err.message });
      }
    }),
  );
}
