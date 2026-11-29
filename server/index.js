import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config, isDemo } from './config.js';
import { runResearchAgent } from './agents/research.js';
import { runContentAgents } from './orchestrator.js';
import { publishToLinkedIn } from './mcp/linkedin.js';
import { publishToTwitter } from './mcp/twitter.js';

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    demo: isDemo(),
    openai: !isDemo('openai'),
    serpapi: !isDemo('serpapi'),
    defaultModel: config.openai.defaultModel,
    mcp: { linkedin: false, twitter: false },
  });
});

// Step 1 — Research agent
app.post('/api/research', async (req, res) => {
  const logs = [];
  try {
    const out = await runResearchAgent(req.body, (m) => logs.push(m));
    res.json({ ...out, logs });
  } catch (err) {
    res.status(500).json({ error: err.message, logs });
  }
});

// Step 3 — LinkedIn + Twitter agents in parallel, streamed as Server-Sent Events
app.post('/api/generate', async (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  const emit = (evt) => res.write(`data: ${JSON.stringify(evt)}\n\n`);
  await runContentAgents(req.body, emit);
  emit({ type: 'complete' });
  res.end();
});

// Publishing — MCP placeholders
app.post('/api/publish/:platform', async (req, res) => {
  const fn = { linkedin: publishToLinkedIn, twitter: publishToTwitter }[req.params.platform];
  if (!fn) return res.status(404).json({ error: 'Unknown platform' });
  res.json(await fn(req.body));
});

if (process.env.NODE_ENV === 'production') {
  const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(config.port, () => {
  console.log(`API on http://localhost:${config.port}${isDemo() ? ' (demo mode — add keys in .env)' : ''}`);
});
