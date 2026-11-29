import { useState } from 'react';
import { Field, Segmented, Slider } from './Field.jsx';

export default function ResearchStep({ research, setResearch, onRun, running, logs, error }) {
  const [topicDraft, setTopicDraft] = useState('');
  const set = (k) => (v) => setResearch((r) => ({ ...r, [k]: v }));
  const addTopic = () => {
    const t = topicDraft.trim();
    if (t && !research.topics.includes(t)) set('topics')([...research.topics, t]);
    setTopicDraft('');
  };

  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <span className="agent-badge research">Research Agent</span>
          <h2>Find what's trending in AI</h2>
          <p className="muted">Searches the web with SerpAPI, de-duplicates and ranks the most popular stories.</p>
        </div>
      </div>

      <div className="grid-2">
        <div>
          <Field label="Search topics" hint="one query per topic">
            <div className="chips">
              {research.topics.map((t) => (
                <span className="chip" key={t}>
                  {t}
                  <button onClick={() => set('topics')(research.topics.filter((x) => x !== t))} aria-label={`Remove ${t}`}>×</button>
                </span>
              ))}
              <input
                className="chip-input"
                placeholder="Add topic + Enter"
                value={topicDraft}
                onChange={(e) => setTopicDraft(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTopic())}
              />
            </div>
          </Field>
          <Field label="Extra keywords" hint="appended to every query">
            <input value={research.keywords} placeholder="e.g. OpenAI OR Anthropic OR Google" onChange={(e) => set('keywords')(e.target.value)} />
          </Field>
          <Field label="Exclude sources">
            <input value={research.excludeSources} placeholder="e.g. medium.com, forbes.com" onChange={(e) => set('excludeSources')(e.target.value)} />
          </Field>
        </div>
        <div>
          <Slider label="Articles to find" min={5} max={8} step={1} value={research.count} onChange={set('count')} />
          <Field label="Time range">
            <Segmented value={research.timeRange} onChange={set('timeRange')} options={[['day', '24h'], ['week', '7 days'], ['month', '30 days']]} />
          </Field>
          <Field label="Search engine">
            <Segmented value={research.engine} onChange={set('engine')} options={[['google_news', 'Google News'], ['google', 'Google Web']]} />
          </Field>
          <Field label="Region">
            <select value={research.region} onChange={(e) => set('region')(e.target.value)}>
              <option value="us">United States</option>
              <option value="in">India</option>
              <option value="uk">United Kingdom</option>
              <option value="ca">Canada</option>
              <option value="au">Australia</option>
            </select>
          </Field>
        </div>
      </div>

      <div className="actions">
        <button className="btn primary" onClick={onRun} disabled={running || !research.topics.length}>
          {running ? <><span className="spinner" /> Researching…</> : '🔎 Run research agent'}
        </button>
      </div>

      {(logs.length > 0 || error) && (
        <div className="log">
          {logs.map((l, i) => <div key={i}>› {l}</div>)}
          {error && <div className="err">✕ {error}</div>}
        </div>
      )}
    </div>
  );
}
