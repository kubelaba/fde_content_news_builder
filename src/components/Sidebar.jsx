import { Field, Slider, Segmented } from './Field.jsx';
import { DEFAULT_MODEL, MODEL_PRESETS } from '../defaults.js';

export default function Sidebar({ model, setModel, health }) {
  const set = (k) => (v) => setModel((m) => ({ ...m, [k]: v }));
  const custom = !MODEL_PRESETS.includes(model.model);

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">⚡</div>
        <div>
          <div className="brand-name">AI Content Agents</div>
          <div className="brand-sub">Research → LinkedIn &amp; X</div>
        </div>
      </div>

      <section className="side-section">
        <h3>Model settings</h3>
        <p className="muted small">Shared by the Research, LinkedIn and Twitter agents.</p>

        <Field label="Model">
          <select value={custom ? '__custom' : model.model} onChange={(e) => set('model')(e.target.value === '__custom' ? '' : e.target.value)}>
            {MODEL_PRESETS.map((m) => <option key={m} value={m}>{m}</option>)}
            <option value="__custom">Custom…</option>
          </select>
        </Field>
        {custom && (
          <Field label="Custom model ID">
            <input value={model.model} placeholder="e.g. gpt-6.1-sol-2026-10-01" onChange={(e) => set('model')(e.target.value)} />
          </Field>
        )}

        <Field label="Reasoning effort">
          <Segmented value={model.reasoningEffort} onChange={set('reasoningEffort')}
            options={[['none', 'Off'], ['low', 'Low'], ['medium', 'Med'], ['high', 'High']]} />
        </Field>

        <Slider label="Temperature" hint="creativity" min={0} max={2} step={0.1} value={model.temperature} onChange={set('temperature')} />
        <Slider label="Top P" min={0} max={1} step={0.05} value={model.topP} onChange={set('topP')} />
        <Slider label="Max output tokens" min={500} max={16000} step={500} value={model.maxTokens} onChange={set('maxTokens')} />
        <Slider label="Presence penalty" min={-2} max={2} step={0.1} value={model.presencePenalty} onChange={set('presencePenalty')} />
        <Slider label="Frequency penalty" min={-2} max={2} step={0.1} value={model.frequencyPenalty} onChange={set('frequencyPenalty')} />

        <button className="btn ghost small full" onClick={() => setModel(DEFAULT_MODEL)}>Reset to defaults</button>
      </section>

      <section className="side-section">
        <h3>Connections</h3>
        <Status ok={health?.openai} label="OpenAI" />
        <Status ok={health?.serpapi} label="SerpAPI" />
        <Status ok={false} pending label="LinkedIn MCP" />
        <Status ok={false} pending label="Twitter MCP" />
        {health?.demo && <p className="demo-note">Demo mode — add keys to <code>.env</code> for live results.</p>}
      </section>
    </aside>
  );
}

function Status({ ok, label, pending }) {
  return (
    <div className="status-row">
      <span className={`dot ${ok ? 'ok' : pending ? 'pending' : 'off'}`} />
      <span>{label}</span>
      <span className="muted small push">{ok ? 'connected' : pending ? 'coming soon' : 'not set'}</span>
    </div>
  );
}
