export async function getHealth() {
  const r = await fetch('/api/health');
  return r.json();
}

export async function runResearch(payload) {
  const r = await fetch('/api/research', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'Research failed');
  return data;
}

/** POSTs to the SSE endpoint and invokes onEvent for every agent event. */
export async function generatePosts(payload, onEvent) {
  const r = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!r.ok || !r.body) throw new Error('Generation failed to start');
  const reader = r.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const chunks = buf.split('\n\n');
    buf = chunks.pop();
    for (const c of chunks) {
      const line = c.trim();
      if (line.startsWith('data:')) onEvent(JSON.parse(line.slice(5)));
    }
  }
}

export async function publish(platform, post) {
  const r = await fetch(`/api/publish/${platform}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(post),
  });
  return r.json();
}
