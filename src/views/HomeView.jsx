import { useApp } from '../context/AppContext.jsx';
import { CHAPTERS } from '../data/chapters.js';
import { BADGES, allSections, getLevel } from '../utils/storage.js';
import { chapterProgress } from '../utils/helpers.js';
import { Icon } from '../components/Icon.jsx';

function findNextLesson(readMap) {
  for (const chapter of CHAPTERS) {
    for (const section of chapter.sections) {
      if (!readMap[`${chapter.id}-${section.id}`]) {
        return [chapter, section];
      }
    }
  }
  return null;
}

export function HomeView() {
  const { state } = useApp();
  const level = getLevel(state.xp);
  const next = findNextLesson(state.read);
  const accuracy = state.answered ? Math.round((state.correct / state.answered) * 100) : 0;
  const readCount = Object.keys(state.read).length;

  return (
    <div className="wrap">
      <header className="home-head">
        <h1>Réviser le Deep Learning, une notion à la fois.</h1>
        <p>
          Quatre chapitres fidèles au cours de M2 : formules annotées, schémas interactifs et quiz corrigés option par option.
        </p>
        <div className="home-actions">
          {next ? (
            <a className="btn primary" href={`#${next[0].id}-${next[1].id}`}>
              {readCount ? 'Reprendre' : 'Commencer'} : {next[1].title}
            </a>
          ) : (
            <a className="btn primary" href="#quiz-exam">Passer un examen blanc</a>
          )}
          <a className="btn" href="#quiz">Lancer un quiz</a>
          <a className="btn ghost" href="#bases">Rappels de maths</a>
        </div>
      </header>

      <div className="kpi-strip">
        <div className="kpi">
          <b>{level.name}</b>
          <span>Niveau {level.index + 1} · {state.xp} XP</span>
        </div>
        <div className="kpi">
          <b>{readCount} / {allSections().length}</b>
          <span>Leçons lues</span>
        </div>
        <div className="kpi">
          <b>{state.answered ? `${accuracy} %` : '—'}</b>
          <span>{state.answered} question{state.answered > 1 ? 's' : ''}</span>
        </div>
        <div className="kpi">
          <b>{Object.keys(state.badges).length} / {BADGES.length}</b>
          <span>Badges obtenus</span>
        </div>
      </div>

      <div className="sect-head">
        <h2>Table des matières</h2>
        {state.review.length > 0 && (
          <a className="btn small-btn" href="#quiz-review">
            <Icon name="repeat" size={14} /> Revoir {state.review.length} erreur{state.review.length > 1 ? 's' : ''}
          </a>
        )}
      </div>

      <div className="ch-list">
        {CHAPTERS.map(chapter => {
          const pct = Math.round(chapterProgress(chapter, state.read) * 100);
          const bestScore = state.best[chapter.id];
          const firstUnread = chapter.sections.find(s => !state.read[`${chapter.id}-${s.id}`]) || chapter.sections[0];

          return (
            <article key={chapter.id} className="ch-card">
              <div>
                <div className="ch-card-top">
                  <span className="ch-num">Chapitre 0{chapter.n}</span>
                  <span className="small muted">{chapter.sections.length} leçons</span>
                </div>
                <h3><a href={`#${chapter.id}`}>{chapter.title}</a></h3>
              </div>
              <p className="intro">{chapter.intro}</p>
              <div className="ch-meta">
                <div className="mrow">
                  <span>Lecture</span>
                  <div className="meter"><i style={{ width: `${pct}%` }} /></div>
                  <span>{pct} %</span>
                </div>
                <div className="mrow">
                  <span>Quiz</span>
                  <div className="meter alt"><i style={{ width: `${bestScore || 0}%` }} /></div>
                  <span>{bestScore !== undefined ? `${bestScore} %` : '—'}</span>
                </div>
                <div className="ch-links">
                  <a className="btn small-btn" href={`#${chapter.id}-${firstUnread.id}`}>
                    {pct > 0 && pct < 100 ? 'Reprendre' : 'Ouvrir'}
                  </a>
                  <a className="btn small-btn ghost" href={`#${chapter.id}`}>Sommaire</a>
                  <a className="btn small-btn ghost" href={`#quiz-${chapter.id}`}>Quiz</a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
