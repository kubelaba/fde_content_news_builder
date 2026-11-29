const STEPS = ['Research', 'Approve', 'Customize', 'Drafts'];

export default function Stepper({ step, maxStep, onJump }) {
  return (
    <ol className="stepper">
      {STEPS.map((s, i) => (
        <li key={s} className={i === step ? 'current' : i < step ? 'done' : ''}>
          <button disabled={i > maxStep} onClick={() => onJump(i)}>
            <span className="step-num">{i < step ? '✓' : i + 1}</span>
            {s}
          </button>
        </li>
      ))}
    </ol>
  );
}
