import { useState } from 'react';
import { publish } from '../api.js';

export default function DraftsStep({ agents, setPosts, onRegenerate, onBack, onRestart }) {
  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <span className="agent-badge human">Review drafts</span>
          <h2>Your posts</h2>
          <p className="muted">Edit inline, copy, or regenerate with feedback. Publishing is wired to MCP placeholders.</p>
        </div>
      </div>

      <div className="grid-2 drafts">
        <AgentColumn id="linkedin" title="LinkedIn Agent" badge="in" agent={agents.linkedin} setPosts={setPosts} onRegenerate={onRegenerate} />
        <AgentColumn id="twitter" title="Twitter Agent" badge="𝕏" agent={agents.twitter} setPosts={setPosts} onRegenerate={onRegenerate} />
      </div>

      <div className="actions">
        <button className="btn ghost" onClick={onBack}>← Tweak options</button>
        <button className="btn ghost push" onClick={onRestart}>Start new batch</button>
      </div>
    </div>
  );
}

function AgentColumn({ id, title, badge, agent, setPosts, onRegenerate }) {
  const [feedback, setFeedback] = useState('');
  const busy = agent.status === 'running';

  return (
    <div className="agent-card">
      <div className="agent-card-head">
        <span className={`agent-badge ${id}`}>{badge}</span>
        <h3>{title}</h3>
        <span className={`run-status ${agent.status}`}>
          {busy && <span className="spinner" />}
          {{ idle: 'Idle', running: 'Writing…', done: `Done${agent.ms ? ` · ${(agent.ms / 1000).toFixed(1)}s` : ''}`, error: 'Failed' }[agent.status]}
        </span>
      </div>

      {agent.logs.length > 0 && busy && <div className="log small">{agent.logs.map((l, i) => <div key={i}>› {l}</div>)}</div>}
      {agent.error && <div className="log"><div className="err">✕ {agent.error}</div></div>}
      {busy && !agent.posts.length && <Skeleton />}

      {agent.posts.map((p, i) =>
        id === 'linkedin'
          ? <LinkedInPost key={i} post={p} onChange={(np) => setPosts(id, i, np)} />
          : <Thread key={i} post={p} onChange={(np) => setPosts(id, i, np)} />,
      )}

      {agent.status !== 'running' && (
        <div className="regen">
          <input value={feedback} placeholder="Feedback, e.g. 'make hooks bolder, less jargon'" onChange={(e) => setFeedback(e.target.value)} />
          <button className="btn small" onClick={() => onRegenerate(id, feedback)}>↻ Regenerate</button>
        </div>
      )}
    </div>
  );
}

function LinkedInPost({ post, onChange }) {
  const len = post.content?.length || 0;
  return (
    <div className="post">
      <div className="post-title">{post.storyTitle}</div>
      <textarea rows={10} value={post.content} onChange={(e) => onChange({ ...post, content: e.target.value })} />
      <PostActions platform="linkedin" text={post.content} payload={post} meta={<span className={len > 3000 ? 'over' : ''}>{len.toLocaleString()} / 3,000</span>} />
    </div>
  );
}

function Thread({ post, onChange }) {
  const tweets = post.tweets || [];
  const update = (i, v) => onChange({ ...post, tweets: tweets.map((t, j) => (j === i ? v : t)) });
  return (
    <div className="post">
      <div className="post-title">{post.storyTitle}</div>
      <div className="thread">
        {tweets.map((t, i) => (
          <div className="tweet" key={i}>
            <textarea rows={3} value={t} onChange={(e) => update(i, e.target.value)} />
            <span className={`tweet-count ${t.length > 280 ? 'over' : ''}`}>{t.length}</span>
          </div>
        ))}
      </div>
      <PostActions platform="twitter" text={tweets.join('\n\n')} payload={post} meta={<span>{tweets.length} tweet{tweets.length === 1 ? '' : 's'}</span>} />
    </div>
  );
}

function PostActions({ platform, text, payload, meta }) {
  const [msg, setMsg] = useState('');
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3500); };
  return (
    <div className="post-actions">
      <span className="muted small">{meta}</span>
      {msg && <span className="flash">{msg}</span>}
      <button className="btn ghost small push" onClick={() => navigator.clipboard.writeText(text).then(() => flash('Copied'))}>Copy</button>
      <button className="btn small" title="MCP placeholder" onClick={async () => flash((await publish(platform, payload)).message)}>Publish</button>
    </div>
  );
}

function Skeleton() {
  return <div className="post skeleton"><div /><div /><div /><div /></div>;
}
