import { useState, useMemo } from 'preact/hooks';
import { useApp } from '../context/AppContext.jsx';
import { createRng } from '../utils/helpers.js';
import { QUESTIONS } from '../data/quizzes.js';
import { FormulaBlock } from './FormulaBlock.jsx';
import { MathText } from './MathText.jsx';

function getCheckOptions(question) {
  if (question.type === 'vf') {
    return [['Vrai', question.ans === true, ''], ['Faux', question.ans === false, '']];
  }

  let hash = 0;
  for (const ch of question.id) {
    hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  }

  const rng = createRng(hash);
  const options = question.opts.slice();
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}

export function QuickCheck({ lessonKey }) {
  const { markCheckPassed } = useApp();
  const question = useMemo(
    () => QUESTIONS.find(q => q.ref === lessonKey && (q.type === 'qcm' || q.type === 'vf')) || null,
    [lessonKey]
  );

  const options = useMemo(() => (question ? getCheckOptions(question) : []), [question]);
  const [pickedIndex, setPickedIndex] = useState(null);

  if (!question) return null;

  const isAnswered = pickedIndex !== null;
  const isCorrect = isAnswered && options[pickedIndex][1];

  function handlePick(idx) {
    setPickedIndex(idx);
    if (options[idx][1]) {
      markCheckPassed(question.id);
    }
  }

  return (
    <section className="check" data-qid={question.id}>
      <div className="check-head">
        <b>Vérification rapide</b>
        <span className="muted small">Compréhension, sans calcul</span>
      </div>
      <p className="check-q">
        <MathText text={question.q} />
      </p>
      {question.f && <FormulaBlock id={question.f} bare highlightKey={question.hl} />}
      <div className="check-opts">
        {options.map((opt, idx) => {
          let className = 'copt';
          if (isAnswered) {
            if (opt[1]) className += ' right';
            else if (idx === pickedIndex) className += ' wrong';
          }
          return (
            <button
              key={idx}
              type="button"
              className={className}
              disabled={isAnswered}
              onClick={() => handlePick(idx)}
            >
              <MathText text={opt[0]} />
            </button>
          );
        })}
      </div>
      {isAnswered && (
        <div className={`check-fb ${isCorrect ? 'good' : 'bad'}`}>
          <b>{isCorrect ? 'Exact.' : 'Pas tout à fait.'}</b>
          {options[pickedIndex][2] && (
            <p><MathText text={options[pickedIndex][2]} /></p>
          )}
          {question.expl && (
            <p><MathText text={question.expl} /></p>
          )}
          <button
            type="button"
            className="btn small-btn"
            onClick={() => setPickedIndex(null)}
          >
            Réessayer
          </button>
        </div>
      )}
    </section>
  );
}
