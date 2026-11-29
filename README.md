# Build Fast with AI — Content Agents

A multi-agent content studio built with **Vite + React** and a small **Express** API.

```
 ┌───────────────┐    ┌──────────────────┐    ┌─────────────────┐
 │ Research Agent│ →  │ Human-in-the-loop│ →  │ LinkedIn Agent  │ ─┐
 │ SerpAPI + LLM │    │ approve 3 stories│    ├─────────────────┤  ├→ review / edit / publish (MCP placeholder)
 │ 5–8 articles  │    │                  │    │ Twitter Agent   │ ─┘
 └───────────────┘    └──────────────────┘    └─────────────────┘
                                                 (run in parallel)
```

1. **Research agent** runs one SerpAPI query per topic (Google News or Google Web, 24h / 7d / 30d), de-dupes the results, and asks the LLM to pick and rank the 5–8 most popular, builder-relevant AI stories.
2. **Human in the loop**: you choose exactly 3 stories to approve.
3. **LinkedIn + Twitter agents** run **in parallel** (`Promise.allSettled` in `server/orchestrator.js`), and each one streams its own status to the UI over Server-Sent Events. You can edit drafts inline, copy them, or regenerate one agent with feedback.

## Customization

- **Left sidebar, model settings** (shared by all agents): model (`gpt-6.1-sol` by default, or a custom ID), reasoning effort, temperature, top-p, max output tokens, presence and frequency penalty.
- **Research**: topics, extra keywords, excluded sources, article count (5–8), time range, engine, region.
- **LinkedIn**: tone, format (insight / story / listicle / news brief / how-to), length, audience, CTA, emojis, hashtags (and how many), "link in comments", extra instructions.
- **Twitter**: tone, single tweet or thread (2–10 tweets), character limit (280 / 1,000 / 4,000), numbering, emojis, hashtags, source link, extra instructions.

All settings are saved in `localStorage`.

## Run

```bash
cp .env.example .env   # add OPENAI_API_KEY and SERPAPI_API_KEY
npm install
npm run dev            # API on :8787, UI on http://localhost:5173
```

Without keys, the app runs in **demo mode** with sample data, so you can try the whole flow right away.

Production: `npm run build && npm start` (Express serves `dist/`).

## Project layout

```
server/
  index.js            API routes (/api/research, /api/generate [SSE], /api/publish/:platform)
  orchestrator.js     parallel fan-out of the LinkedIn and Twitter agents
  llm.js              OpenAI Chat Completions client (drops params a model rejects)
  tools/serpapi.js    search tool
  agents/             research.js · linkedin.js · twitter.js (prompts live here)
  mcp/                linkedin.js · twitter.js ← MCP placeholders to wire up later
src/
  App.jsx             workflow state machine
  components/         Sidebar, Stepper, ResearchStep, ApproveStep, CustomizeStep, DraftsStep
```

## Wiring the MCPs later

Replace the stubs in `server/mcp/linkedin.js` and `server/mcp/twitter.js`. They receive the edited post (`{ content, hashtags }` for LinkedIn, `{ tweets: [] }` for Twitter). Then set `mcp.linkedin` / `mcp.twitter` to true in `/api/health` so the sidebar shows them as connected.
