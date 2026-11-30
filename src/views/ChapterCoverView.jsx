import { useApp } from '../context/AppContext.jsx';
import { chapterProgress } from '../utils/helpers.js';
import { Icon } from '../components/Icon.jsx';

export function ChapterCoverView({ chapter }) {
  const { state } = useApp();
  const pct = Math.round(chapterProgress(chapter, state.read) * 100);
  const firstUnread = chapter.sections.find(s => !state.read[`${chapter.id}-${s.id}`]) || chapter.sections[0];

  return (
    <div className="lesson-wrap">
      <header className="ch-cover-head">
        <div className="kicker">Chapitre 0{chapter.n} · {chapter.sections.length} leçons</div>
        <h1>{chapter.title}</h1>
        <p>{chapter.intro}</p>
        <div className="home-actions">
          <a className="btn primary" href={`#${chapter.id}-${firstUnread.id}`}>
            {pct > 0 && pct < 100 ? `Reprendre : ${firstUnread.title}` : 'Commencer le chapitre'}
          </a>
          <a className="btn" href={`#quiz-${chapter.id}`}>Quiz du chapitre</a>
        </div>
      </header>

      <div className="syllabus">
        {chapter.sections.map((section, idx) => {
          const key = `${chapter.id}-${section.id}`;
          const done = Boolean(state.read[key]);
          return (
            <a key={key} className="syl-item" href={`#${key}`}>
              <span className="syl-idx">{String(idx + 1).padStart(2, '0')}</span>
              <span>
                <span className="syl-title">{section.title}</span>
                <span className="syl-lead">{section.lead}</span>
              </span>
              <span className={`syl-status ${done ? 'done' : ''}`}>
                {done ? <><Icon name="check" size={15} /> Lue</> : 'Lire'}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
