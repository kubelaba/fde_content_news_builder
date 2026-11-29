import { config } from './config.js';

/**
 * Thin OpenAI Chat Completions client shared by all agents.
 * `settings` comes from the UI sidebar (model, temperature, topP, maxTokens, reasoningEffort, ...).
 * Returns parsed JSON — every agent asks for a JSON object.
 */
export async function callLLM({ system, user, settings = {} }) {
  const body = {
    model: settings.model || config.openai.defaultModel,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    response_format: { type: 'json_object' },
  };
  if (settings.temperature != null) body.temperature = Number(settings.temperature);
  if (settings.topP != null) body.top_p = Number(settings.topP);
  if (settings.maxTokens) body.max_completion_tokens = Number(settings.maxTokens);
  if (settings.presencePenalty) body.presence_penalty = Number(settings.presencePenalty);
  if (settings.frequencyPenalty) body.frequency_penalty = Number(settings.frequencyPenalty);
  if (settings.reasoningEffort && settings.reasoningEffort !== 'none') {
    body.reasoning_effort = settings.reasoningEffort;
  }

  // Some models reject sampling params (e.g. reasoning models reject temperature).
  // Retry, dropping whichever param the API complains about.
  const droppable = ['temperature', 'top_p', 'presence_penalty', 'frequency_penalty', 'reasoning_effort'];
  for (let attempt = 0; attempt < droppable.length + 1; attempt++) {
    const res = await fetch(`${config.openai.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.openai.apiKey}`,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      const text = data.choices?.[0]?.message?.content ?? '{}';
      try {
        return JSON.parse(text);
      } catch {
        const match = text.match(/\{[\s\S]*\}/);
        if (match) return JSON.parse(match[0]);
        throw new Error('Model did not return valid JSON');
      }
    }
    const msg = data.error?.message || `OpenAI error ${res.status}`;
    const offending = res.status === 400 && droppable.find((p) => p in body && msg.includes(p));
    if (!offending) throw new Error(msg);
    delete body[offending];
  }
  throw new Error('OpenAI request failed after removing unsupported parameters');
}
