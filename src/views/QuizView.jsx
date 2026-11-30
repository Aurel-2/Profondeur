import { useState, useEffect, useRef, useMemo } from 'preact/hooks';
import { useApp } from '../context/AppContext.jsx';
import { CHAPTERS } from '../data/chapters.js';
import { QUIZ_THEMES, QUESTIONS } from '../data/quizzes.js';
import { shuffle } from '../utils/helpers.js';
import { Icon } from '../components/Icon.jsx';
import { FormulaBlock } from '../components/FormulaBlock.jsx';
import { MathText } from '../components/MathText.jsx';
import { ChoiceQuestion } from '../components/quiz/ChoiceQuestion.jsx';
import { OrderQuestion } from '../components/quiz/OrderQuestion.jsx';
import { AssocQuestion } from '../components/quiz/AssocQuestion.jsx';
import { QuizSummary } from '../components/quiz/QuizSummary.jsx';

const TYPE_LABELS = {
  qcm: 'Choix unique',
  multi: 'Choix multiple',
  vf: 'Vrai ou faux',
  ordre: 'Remise en ordre',
  assoc: 'Association'
};

function buildSession(mode, reviewIds) {
  let pool;
  let title;
  let limit = 12;

  if (mode === 'review') {
    pool = QUESTIONS.filter(q => reviewIds.includes(q.id));
    title = 'Revoir mes erreurs';
    limit = 15;
  } else if (mode === 'exam') {
    pool = QUESTIONS;
    title = 'Examen blanc';
    limit = 20;
  } else if (mode.startsWith('th-')) {
    const themeKey = mode.slice(3);
    pool = QUESTIONS.filter(q => q.th.includes(themeKey));
    title = QUIZ_THEMES[themeKey];
  } else {
    const chapter = CHAPTERS.find(c => c.id === mode);
    if (!chapter) return null;
    pool = QUESTIONS.filter(q => q.ch === chapter.n);
    title = `Chapitre ${chapter.n} · ${chapter.short}`;
  }

  if (!pool || !pool.length) return null;
  return { mode, title, qs: shuffle(pool).slice(0, limit) };
}

function prepareQuestionState(question) {
  if (question.type === 'ordre') {
    const ord = shuffle(question.items.map((_, i) => i));
    if (ord.every((val, idx) => val === idx)) ord.reverse();
    return { ord };
  }
  if (question.type === 'assoc') {
    return { right: shuffle(question.pairs.map((_, i) => i)), pair: {}, pick: null };
  }
  const options = question.type === 'vf'
    ? [['Vrai', question.ans === true, ''], ['Faux', question.ans === false, '']]
    : question.opts;
  const order = question.type === 'vf' ? [0, 1] : shuffle(options.map((_, i) => i));
  return { options, order, sel: new Set() };
}

export function QuizSetupView() {
  const { state } = useApp();
  const countQuestions = predicate => QUESTIONS.filter(predicate).length;

  return (
    <div className="wrap">
      <header className="home-head" style={{ marginBottom: '36px' }}>
        <div className="kicker">Entraînement</div>
        <h1>Quiz</h1>
        <p>
          Questions conceptuelles sans calcul : QCM, réponses multiples, lecture de formules, remise en ordre et associations. Raccourcis clavier : A–F ou 1–6, puis Entrée.
        </p>
      </header>

      <div className="sect-head"><h2>Par chapitre</h2></div>
      <div className="qsetup" style={{ marginBottom: '44px' }}>
        {CHAPTERS.map(chapter => (
          <button
            key={chapter.id}
            type="button"
            className="qmode"
            onClick={() => { location.hash = `quiz-${chapter.id}`; }}
          >
            <h3>Chapitre {chapter.n} · {chapter.short}</h3>
            <p>{chapter.title}</p>
            <span className="cnt">
              {countQuestions(q => q.ch === chapter.n)} questions
              {state.best[chapter.id] !== undefined ? ` · meilleur ${state.best[chapter.id]} %` : ''}
            </span>
          </button>
        ))}

        <button type="button" className="qmode" onClick={() => { location.hash = 'quiz-exam'; }}>
          <h3>Examen blanc</h3>
          <p>20 questions tirées dans les quatre chapitres.</p>
          <span className="cnt">
            {QUESTIONS.length} questions au total
            {state.best.exam !== undefined ? ` · meilleur ${state.best.exam} %` : ''}
          </span>
        </button>

        <button
          type="button"
          className="qmode"
          disabled={!state.review.length}
          onClick={() => { location.hash = 'quiz-review'; }}
        >
          <h3>Revoir mes erreurs</h3>
          <p>Les questions ratées reviennent jusqu'à validation.</p>
          <span className="cnt">
            {state.review.length ? `${state.review.length} en attente` : 'Aucune erreur en attente'}
          </span>
        </button>
      </div>

      <div className="sect-head"><h2>Par thème</h2></div>
      <div className="qsetup">
        {Object.entries(QUIZ_THEMES).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className="qmode"
            onClick={() => { location.hash = `quiz-th-${key}`; }}
          >
            <h3>{label}</h3>
            <span className="cnt">
              {countQuestions(q => q.th.includes(key))} questions
              {state.best[`th-${key}`] !== undefined ? ` · meilleur ${state.best[`th-${key}`]} %` : ''}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function QuizSessionView({ mode }) {
  const { state, recordQuizAnswer, finishQuizSession } = useApp();
  const [runId, setRunId] = useState(0);

  const session = useMemo(() => buildSession(mode, state.review), [mode, runId]);
  const [index, setIndex] = useState(0);
  const [okCount, setOkCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [wrongList, setWrongList] = useState([]);
  const [finished, setFinished] = useState(false);

  const [qState, setQState] = useState(() => (session ? prepareQuestionState(session.qs[0]) : null));
  const [validated, setValidated] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);
  const validateBtnRef = useRef(null);

  useEffect(() => {
    setIndex(0);
    setOkCount(0);
    setCombo(0);
    setXpEarned(0);
    setWrongList([]);
    setFinished(false);
    setValidated(false);
    setLastCorrect(false);
    setQState(session ? prepareQuestionState(session.qs[0]) : null);
  }, [session]);

  useEffect(() => {
    if (!session || finished) return;
    const onKeyDown = event => {
      if (event.target.matches('input,textarea,select')) return;
      const letterIdx = 'ABCDEF'.indexOf(event.key.toUpperCase());
      const numIdx = '123456'.indexOf(event.key);
      const pick = letterIdx >= 0 ? letterIdx : numIdx;

      if (pick >= 0) {
        const opts = document.querySelectorAll('.opt');
        if (opts[pick] && !opts[pick].disabled) opts[pick].click();
      } else if (event.key === 'Enter' && !event.target.closest('button,a')) {
        const btn = validateBtnRef.current;
        if (btn && !btn.disabled) {
          event.preventDefault();
          btn.click();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [session, finished, index, validated]);

  if (!session) return <QuizSetupView />;

  if (finished) {
    return (
      <QuizSummary
        title={session.title}
        mode={mode}
        total={session.qs.length}
        okCount={okCount}
        xpEarned={xpEarned}
        bestScore={state.best[mode]}
        reviewCount={state.review.length}
        wrongList={wrongList}
        onReplay={() => setRunId(r => r + 1)}
      />
    );
  }

  const question = session.qs[index];
  const canValidate = validated
    || question.type === 'ordre'
    || (question.type === 'assoc' ? Object.keys(qState.pair).length >= question.pairs.length : qState.sel.size > 0);

  function toggleChoice(optIdx) {
    if (validated) return;
    setQState(prev => {
      const nextSel = question.type === 'multi' ? new Set(prev.sel) : new Set();
      if (question.type === 'multi') {
        if (nextSel.has(optIdx)) nextSel.delete(optIdx);
        else nextSel.add(optIdx);
      } else {
        nextSel.add(optIdx);
      }
      return { ...prev, sel: nextSel };
    });
  }

  function moveOrder(pos, delta) {
    if (validated) return;
    setQState(prev => {
      const nextOrd = prev.ord.slice();
      const target = pos + delta;
      [nextOrd[pos], nextOrd[target]] = [nextOrd[target], nextOrd[pos]];
      return { ...prev, ord: nextOrd };
    });
  }

  function pickLeftAssoc(leftIdx) {
    if (validated) return;
    setQState(prev => {
      const nextPair = { ...prev.pair };
      if (nextPair[leftIdx] !== undefined) {
        delete nextPair[leftIdx];
        return { ...prev, pair: nextPair, pick: leftIdx };
      }
      return { ...prev, pick: prev.pick === leftIdx ? null : leftIdx };
    });
  }

  function pickRightAssoc(rightIdx) {
    if (validated) return;
    setQState(prev => {
      const nextPair = { ...prev.pair };
      const owner = Object.keys(nextPair).find(l => nextPair[l] === rightIdx);
      if (owner !== undefined) {
        delete nextPair[owner];
        return { ...prev, pair: nextPair };
      }
      if (prev.pick !== null) {
        nextPair[prev.pick] = rightIdx;
        return { ...prev, pair: nextPair, pick: null };
      }
      return prev;
    });
  }

  function handleValidateOrNext() {
    if (!validated) {
      let isCorrect;
      if (question.type === 'ordre') {
        isCorrect = qState.ord.every((val, idx) => val === idx);
      } else if (question.type === 'assoc') {
        isCorrect = question.pairs.every((_, idx) => qState.pair[idx] === idx);
      } else {
        isCorrect = qState.options.every((opt, idx) => opt[1] === qState.sel.has(idx));
      }

      const nextCombo = isCorrect ? combo + 1 : 0;
      const gainedXp = isCorrect ? Math.round(10 * (1 + 0.25 * Math.min(nextCombo - 1, 4))) : 0;

      if (isCorrect) {
        setOkCount(c => c + 1);
        setXpEarned(x => x + gainedXp);
      } else {
        setWrongList(list => [...list, question]);
      }
      setCombo(nextCombo);
      setLastCorrect(isCorrect);
      setValidated(true);
      recordQuizAnswer({ questionId: question.id, isCorrect, combo: nextCombo, gainedXp });
      return;
    }

    if (index < session.qs.length - 1) {
      const nextIndex = index + 1;
      setIndex(nextIndex);
      setValidated(false);
      setLastCorrect(false);
      setQState(prepareQuestionState(session.qs[nextIndex]));
      window.scrollTo(0, 0);
    } else {
      const pct = Math.round((okCount / session.qs.length) * 100);
      finishQuizSession({ mode, pct, perfect: okCount === session.qs.length && session.qs.length >= 5 });
      setFinished(true);
      window.scrollTo(0, 0);
    }
  }

  const refParts = question.ref ? question.ref.split('-') : null;
  const refChapter = refParts && CHAPTERS.find(c => c.id === refParts[0]);
  const refSection = refChapter && refChapter.sections.find(s => s.id === refParts.slice(1).join('-'));

  return (
    <div className="qcard">
      <div className="qtop">
        <span className="chip">{index + 1} / {session.qs.length}</span>
        <div className="qprog meter"><i style={{ width: `${(index / session.qs.length) * 100}%` }} /></div>
        {combo >= 2 && (
          <span className="combo">
            <Icon name="bolt" size={13} /> Série ×{combo}
          </span>
        )}
        <a className="btn small-btn ghost" href="#quiz">Quitter</a>
      </div>

      <div className="qtype">
        {TYPE_LABELS[question.type]}
        {question.f ? ' · formule' : ''}
      </div>

      <div className="qtext"><MathText text={question.q} /></div>
      {question.f && <FormulaBlock id={question.f} bare highlightKey={question.hl} />}

      {(question.type === 'qcm' || question.type === 'multi' || question.type === 'vf') && (
        <ChoiceQuestion
          question={question}
          order={qState.order}
          options={qState.options}
          selected={qState.sel}
          validated={validated}
          onToggle={toggleChoice}
        />
      )}

      {question.type === 'ordre' && (
        <OrderQuestion
          items={question.items}
          order={qState.ord}
          validated={validated}
          onMove={moveOrder}
        />
      )}

      {question.type === 'assoc' && (
        <AssocQuestion
          pairs={question.pairs}
          rightOrder={qState.right}
          pairMap={qState.pair}
          activePick={qState.pick}
          validated={validated}
          onPickLeft={pickLeftAssoc}
          onPickRight={pickRightAssoc}
        />
      )}

      {validated && (
        <div id="fb">
          <div className={`feedback ${lastCorrect ? 'good' : 'bad'}`}>
            <h4>
              <Icon name={lastCorrect ? 'check' : 'x'} size={16} />{' '}
              {lastCorrect ? `Bonne réponse${combo >= 2 ? ` · série de ${combo}` : ''}` : 'Pas tout à fait'}
            </h4>
            <p><MathText text={question.expl} /></p>
            {refSection && (
              <p className="small" style={{ marginTop: '8px' }}>
                <a href={`#${question.ref}`}>Revoir la leçon : {refSection.title}</a>
              </p>
            )}
          </div>
        </div>
      )}

      <div className="qfoot">
        <span className="small muted">{question.th.map(t => QUIZ_THEMES[t]).join(' · ')}</span>
        <button
          ref={validateBtnRef}
          type="button"
          className="btn primary"
          id="validate"
          disabled={!canValidate}
          onClick={handleValidateOrNext}
        >
          {validated
            ? (index < session.qs.length - 1 ? 'Question suivante' : 'Voir le bilan')
            : 'Valider'}
        </button>
      </div>
    </div>
  );
}
