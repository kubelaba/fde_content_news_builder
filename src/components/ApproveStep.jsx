import { APPROVE_COUNT } from '../defaults.js';

export default function ApproveStep({ articles, selected, setSelected, onApprove, onBack, onRerun }) {
  const toggle = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= APPROVE_COUNT ? s : [...s, id]));
  const ready = selected.length === APPROVE_COUNT;

  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <span className="agent-badge human">Human in the loop</span>
          <h2>Approve {APPROVE_COUNT} stories</h2>
          <p className="muted">The research agent found {articles.length} stories. Pick the {APPROVE_COUNT} worth posting about.</p>
        </div>
        <div className="counter">{selected.length}/{APPROVE_COUNT}</div>
      </div>

      <div className="articles">
        {articles.map((a) => {
          const isSel = selected.includes(a.id);
          const order = selected.indexOf(a.id) + 1;
          const disabled = !isSel && selected.length >= APPROVE_COUNT;
          return (
            <article key={a.id} className={`article ${isSel ? 'selected' : ''} ${disabled ? 'dim' : ''}`} onClick={() => !disabled && toggle(a.id)}>
              <div className="article-top">
                <span className="tag">{a.category}</span>
                <span className="score" title="Estimated popularity">🔥 {a.popularityScore}</span>
                <span className={`check ${isSel ? 'on' : ''}`}>{isSel ? order : ''}</span>
              </div>
              <h4>{a.title}</h4>
              <p>{a.summary}</p>
              <p className="why"><b>Why it matters:</b> {a.whyItMatters}</p>
              <div className="article-foot">
                <span>{a.source}{a.date ? ` · ${a.date}` : ''}</span>
                <a href={a.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>Source ↗</a>
              </div>
            </article>
          );
        })}
      </div>

      <div className="actions">
        <button className="btn ghost" onClick={onBack}>← Edit search</button>
        <button className="btn ghost" onClick={onRerun}>↻ Re-run research</button>
        <button className="btn primary push" disabled={!ready} onClick={onApprove}>
          {ready ? 'Approve & continue →' : `Select ${APPROVE_COUNT - selected.length} more`}
        </button>
      </div>
    </div>
  );
}
