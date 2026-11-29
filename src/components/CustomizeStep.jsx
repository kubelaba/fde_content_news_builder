import { Field, Segmented, Slider, Toggle } from './Field.jsx';
import { DEFAULT_LINKEDIN, DEFAULT_TWITTER, LINKEDIN_FORMATS, TONES } from '../defaults.js';

export default function CustomizeStep({ stories, linkedin, setLinkedin, twitter, setTwitter, onGenerate, onBack }) {
  const li = (k) => (v) => setLinkedin((o) => ({ ...o, [k]: v }));
  const tw = (k) => (v) => setTwitter((o) => ({ ...o, [k]: v }));

  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <span className="agent-badge human">Approved</span>
          <h2>Customize your posts</h2>
          <p className="muted">Both agents run in parallel on the same {stories.length} approved stories.</p>
        </div>
      </div>

      <ul className="approved-list">
        {stories.map((s, i) => <li key={s.id}><span>{i + 1}</span>{s.title}</li>)}
      </ul>

      <div className="grid-2">
        <div className="agent-card">
          <div className="agent-card-head">
            <span className="agent-badge linkedin">in</span><h3>LinkedIn Agent</h3>
            <button className="btn ghost small push" onClick={() => setLinkedin(DEFAULT_LINKEDIN)}>Reset</button>
          </div>
          <Field label="Tone"><ToneSelect value={linkedin.tone} onChange={li('tone')} /></Field>
          <Field label="Post format">
            <select value={linkedin.format} onChange={(e) => li('format')(e.target.value)}>
              {LINKEDIN_FORMATS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </Field>
          <Field label="Length">
            <Segmented value={linkedin.length} onChange={li('length')} options={[['short', 'Short'], ['medium', 'Medium'], ['long', 'Long']]} />
          </Field>
          <Field label="Target audience"><input value={linkedin.audience} onChange={(e) => li('audience')(e.target.value)} /></Field>
          <Field label="Call to action"><input value={linkedin.cta} placeholder="Leave blank to end with a question" onChange={(e) => li('cta')(e.target.value)} /></Field>
          <div className="toggles">
            <Toggle label="Emojis" checked={linkedin.useEmojis} onChange={li('useEmojis')} />
            <Toggle label="Hashtags" checked={linkedin.includeHashtags} onChange={li('includeHashtags')} />
            <Toggle label="'Link in comments'" checked={linkedin.includeLink} onChange={li('includeLink')} />
          </div>
          {linkedin.includeHashtags && <Slider label="Hashtag count" min={1} max={6} step={1} value={linkedin.hashtagCount} onChange={li('hashtagCount')} />}
          <Field label="Extra instructions">
            <textarea rows={2} value={linkedin.customInstructions} placeholder="e.g. Mention our upcoming workshop" onChange={(e) => li('customInstructions')(e.target.value)} />
          </Field>
        </div>

        <div className="agent-card">
          <div className="agent-card-head">
            <span className="agent-badge twitter">𝕏</span><h3>Twitter Agent</h3>
            <button className="btn ghost small push" onClick={() => setTwitter(DEFAULT_TWITTER)}>Reset</button>
          </div>
          <Field label="Tone"><ToneSelect value={twitter.tone} onChange={tw('tone')} /></Field>
          <Field label="Format">
            <Segmented value={twitter.format} onChange={tw('format')} options={[['single', 'Single tweet'], ['thread', 'Thread']]} />
          </Field>
          {twitter.format === 'thread' && <Slider label="Tweets per thread" min={2} max={10} step={1} value={twitter.threadLength} onChange={tw('threadLength')} />}
          <Field label="Character limit">
            <Segmented value={twitter.maxChars} onChange={tw('maxChars')} options={[[280, '280 (standard)'], [1000, '1,000'], [4000, '4,000 (Premium)']]} />
          </Field>
          <Field label="Target audience"><input value={twitter.audience} onChange={(e) => tw('audience')(e.target.value)} /></Field>
          <div className="toggles">
            <Toggle label="Emojis" checked={twitter.useEmojis} onChange={tw('useEmojis')} />
            <Toggle label="Hashtags" checked={twitter.includeHashtags} onChange={tw('includeHashtags')} />
            <Toggle label="Source link" checked={twitter.includeLink} onChange={tw('includeLink')} />
            {twitter.format === 'thread' && <Toggle label="Number tweets (1/)" checked={twitter.numbering} onChange={tw('numbering')} />}
          </div>
          <Field label="Extra instructions">
            <textarea rows={2} value={twitter.customInstructions} placeholder="e.g. End with a question" onChange={(e) => tw('customInstructions')(e.target.value)} />
          </Field>
        </div>
      </div>

      <div className="actions">
        <button className="btn ghost" onClick={onBack}>← Change stories</button>
        <button className="btn primary push" onClick={onGenerate}>⚡ Run both agents in parallel</button>
      </div>
    </div>
  );
}

function ToneSelect({ value, onChange }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {TONES.map((t) => <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>)}
    </select>
  );
}
