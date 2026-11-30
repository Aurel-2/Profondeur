import { MathText } from '../MathText.jsx';

function formatCorrectAnswer(question) {
  if (question.type === 'vf') return `Réponse : ${question.ans ? 'vrai' : 'faux'}`;
  if (question.type === 'ordre') return `Ordre : ${question.items.join(' → ')}`;
  if (question.type === 'assoc') return `Associations : ${question.pairs.map(p => `${p[0]} ↔ ${p[1]}`).join(' ; ')}`;

  const correctOpts = question.opts.filter(o => o[1]).map(o => o[0]);
  return `Réponse${correctOpts.length > 1 ? 's' : ''} : ${correctOpts.join(' ; ')}`;
}

export function QuizSummary({ title, mode, total, okCount, xpEarned, bestScore, reviewCount, wrongList, onReplay }) {
  const pct = Math.round((okCount / total) * 100);
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const verdict = pct >= 80
    ? 'Maîtrise solide.'
    : pct >= 50
      ? 'Bonne base, quelques points à consolider.'
      : 'Ce thème mérite une relecture.';

  return (
    <div className="qcard">
      <div className="summary-box">
        <div className="qtype">{title}</div>
        <h2>{verdict}</h2>
        <div className="score-row">
          <div className="score-dial">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r={radius} fill="none" stroke="var(--rule)" stroke-width="6" />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={pct >= 50 ? 'var(--acc)' : 'var(--acc2)'}
                stroke-width="6"
                stroke-linecap="round"
                stroke-dasharray={`${(circumference * pct) / 100} ${circumference}`}
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div><b>{pct} %</b></div>
          </div>
          <div>
            <p style={{ margin: '0 0 4px', fontWeight: 600 }}>
              {okCount} bonne{okCount > 1 ? 's' : ''} réponse{okCount > 1 ? 's' : ''} sur {total}
            </p>
            <p className="small muted" style={{ margin: 0 }}>
              +{xpEarned} XP sur cette session
              {mode === 'review' ? '' : ` · meilleur score : ${bestScore ?? pct} %`}
            </p>
          </div>
        </div>
        <div className="home-actions">
          <button type="button" className="btn primary" onClick={onReplay}>
            Recommencer
          </button>
          {reviewCount > 0 && (
            <a className="btn" href="#quiz-review">Revoir mes erreurs ({reviewCount})</a>
          )}
          <a className="btn ghost" href="#quiz">Autres quiz</a>
        </div>
      </div>

      {wrongList.length > 0 && (
        <div className="missed">
          <h3 style={{ marginBottom: '8px' }}>Points à retravailler</h3>
          {wrongList.map(q => (
            <div key={q.id} className="missed-item">
              <p style={{ fontWeight: 600, marginBottom: '6px' }}><MathText text={q.q} /></p>
              <p className="small" style={{ color: 'var(--ok)', marginBottom: '4px' }}>{formatCorrectAnswer(q)}</p>
              <p className="small muted" style={{ marginBottom: '6px' }}><MathText text={q.expl} /></p>
              {q.ref && <a className="small" href={`#${q.ref}`}>Revoir la leçon</a>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
