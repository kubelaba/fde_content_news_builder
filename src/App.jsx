import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Stepper from './components/Stepper.jsx';
import ResearchStep from './components/ResearchStep.jsx';
import ApproveStep from './components/ApproveStep.jsx';
import CustomizeStep from './components/CustomizeStep.jsx';
import DraftsStep from './components/DraftsStep.jsx';
import { DEFAULT_LINKEDIN, DEFAULT_MODEL, DEFAULT_RESEARCH, DEFAULT_TWITTER } from './defaults.js';
import { usePersistentState } from './usePersistentState.js';
import { generatePosts, getHealth, runResearch } from './api.js';

const freshAgent = () => ({ status: 'idle', posts: [], logs: [], error: '', ms: 0 });

export default function App() {
  const [model, setModel] = usePersistentState('contentAgents.model', DEFAULT_MODEL);
  const [research, setResearch] = usePersistentState('contentAgents.research', DEFAULT_RESEARCH);
  const [linkedin, setLinkedin] = usePersistentState('contentAgents.linkedin', DEFAULT_LINKEDIN);
  const [twitter, setTwitter] = usePersistentState('contentAgents.twitter', DEFAULT_TWITTER);

  const [health, setHealth] = useState(null);
  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  const [researching, setResearching] = useState(false);
  const [researchLogs, setResearchLogs] = useState([]);
  const [researchError, setResearchError] = useState('');
  const [articles, setArticles] = useState([]);
  const [selected, setSelected] = useState([]);
  const [agents, setAgents] = useState({ linkedin: freshAgent(), twitter: freshAgent() });

  useEffect(() => { getHealth().then(setHealth).catch(() => setHealth({ demo: true })); }, []);

  const go = (s) => { setStep(s); setMaxStep((m) => Math.max(m, s)); };
  const stories = selected.map((id) => articles.find((a) => a.id === id)).filter(Boolean);

  async function doResearch() {
    setResearching(true);
    setResearchError('');
    setResearchLogs(['Research agent started…']);
    try {
      const out = await runResearch({ research, model });
      const withIds = out.articles.map((a, i) => ({ ...a, id: a.id || `a${i}` }));
      setResearchLogs((l) => [...l, ...out.logs]);
      setArticles(withIds);
      setSelected([]);
      setMaxStep(1);
      go(1);
    } catch (e) {
      setResearchError(e.message);
    } finally {
      setResearching(false);
    }
  }

  async function doGenerate(platforms = ['linkedin', 'twitter'], feedback = '') {
    setAgents((a) => ({ ...a, ...Object.fromEntries(platforms.map((p) => [p, { ...freshAgent(), status: 'running' }])) }));
    setMaxStep(3);
    go(3);
    try {
      await generatePosts(
        { stories, model, platforms, linkedin: { ...linkedin, feedback }, twitter: { ...twitter, feedback } },
        (evt) => {
          if (!evt.agent) return;
          setAgents((a) => {
            const cur = a[evt.agent];
            if (evt.type === 'log') return { ...a, [evt.agent]: { ...cur, logs: [...cur.logs, evt.message] } };
            if (evt.type === 'done') return { ...a, [evt.agent]: { ...cur, status: 'done', ms: evt.ms, posts: evt.result.posts || [] } };
            if (evt.type === 'error') return { ...a, [evt.agent]: { ...cur, status: 'error', error: evt.message } };
            return a;
          });
        },
      );
    } catch (e) {
      setAgents((a) => ({ ...a, ...Object.fromEntries(platforms.map((p) => [p, { ...a[p], status: 'error', error: e.message }])) }));
    }
  }

  const setPosts = (agent, idx, post) =>
    setAgents((a) => ({ ...a, [agent]: { ...a[agent], posts: a[agent].posts.map((p, i) => (i === idx ? post : p)) } }));

  return (
    <div className="layout">
      <Sidebar model={model} setModel={setModel} health={health} />
      <main className="main">
        <header className="topbar">
          <Stepper step={step} maxStep={maxStep} onJump={setStep} />
          <span className="model-pill">{model.model || 'no model'}</span>
        </header>

        {step === 0 && (
          <ResearchStep research={research} setResearch={setResearch} onRun={doResearch} running={researching} logs={researchLogs} error={researchError} />
        )}
        {step === 1 && (
          <ApproveStep articles={articles} selected={selected} setSelected={setSelected} onApprove={() => go(2)} onBack={() => setStep(0)} onRerun={() => { setStep(0); doResearch(); }} />
        )}
        {step === 2 && (
          <CustomizeStep stories={stories} linkedin={linkedin} setLinkedin={setLinkedin} twitter={twitter} setTwitter={setTwitter} onGenerate={() => doGenerate()} onBack={() => setStep(1)} />
        )}
        {step === 3 && (
          <DraftsStep agents={agents} setPosts={setPosts} onRegenerate={(p, fb) => doGenerate([p], fb)} onBack={() => setStep(2)} onRestart={() => { setStep(0); setMaxStep(0); setArticles([]); setSelected([]); }} />
        )}
      </main>
    </div>
  );
}
