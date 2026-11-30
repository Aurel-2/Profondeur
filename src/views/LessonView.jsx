import { useEffect, useMemo, useRef } from 'preact/hooks';
import { useApp } from '../context/AppContext.jsx';
import { allLessons } from '../utils/storage.js';
import { inlineMath } from '../math/tex.js';
import { glossifyElement } from '../utils/glossify.js';
import { FormulaBlock } from '../components/FormulaBlock.jsx';
import { VizEmbed } from '../components/VizEmbed.jsx';
import { QuickCheck } from '../components/QuickCheck.jsx';
import { Icon } from '../components/Icon.jsx';

function parseLessonChunks(rawHtml) {
  const withMath = inlineMath(rawHtml);
  const parts = withMath.split(/(\{\{(?:F|V):[\w-]+\}\})/g);

  return parts
    .filter(Boolean)
    .map((part, idx) => {
      const formulaMatch = part.match(/^\{\{F:([\w-]+)\}\}$/);
      if (formulaMatch) return { type: 'formula', id: formulaMatch[1], key: `f-${idx}` };

      const vizMatch = part.match(/^\{\{V:([\w-]+)\}\}$/);
      if (vizMatch) return { type: 'viz', name: vizMatch[1], key: `v-${idx}` };

      return { type: 'html', content: part, key: `h-${idx}` };
    });
}

export function LessonView({ chapter, section }) {
  const { state, markLessonRead } = useApp();
  const proseRef = useRef(null);

  const lessons = useMemo(() => allLessons(), []);
  const lessonKey = `${chapter.id}-${section.id}`;
  const globalIndex = lessons.findIndex(item => item.key === lessonKey);
  const prevLesson = lessons[globalIndex - 1];
  const nextLesson = lessons[globalIndex + 1];
  const sectionNum = chapter.sections.indexOf(section) + 1;
  const pct = Math.round((sectionNum / chapter.sections.length) * 100);
  const chunks = useMemo(() => parseLessonChunks(section.html), [section.html]);
  const isRead = Boolean(state.read[lessonKey]);

  useEffect(() => {
    if (proseRef.current) {
      glossifyElement(proseRef.current);
    }
  }, [lessonKey]);

  return (
    <article className="lesson-wrap">
      <div className="lesson-progress">
        <a href={`#${chapter.id}`}>Chapitre {chapter.n} · {chapter.short}</a>
        <span>·</span>
        <span>Leçon {sectionNum} / {chapter.sections.length}</span>
        <span className="bar"><i style={{ width: `${pct}%` }} /></span>
      </div>

      <header className="lesson-head">
        <h1>{section.title}</h1>
        <p className="lead">{section.lead}</p>
      </header>

      <div className="prose" ref={proseRef}>
        {chunks.map(chunk => {
          if (chunk.type === 'formula') {
            return <FormulaBlock key={chunk.key} id={chunk.id} />;
          }
          if (chunk.type === 'viz') {
            return <VizEmbed key={chunk.key} name={chunk.name} />;
          }
          return <div key={chunk.key} dangerouslySetInnerHTML={{ __html: chunk.content }} />;
        })}
      </div>

      <QuickCheck lessonKey={lessonKey} key={lessonKey} />

      <div className="lesson-done-bar">
        <div id="read-slot">
          {isRead ? (
            <span className="done-badge">
              <Icon name="check" size={16} /> Leçon marquée comme lue
            </span>
          ) : (
            <button
              type="button"
              className="btn primary"
              id="mark-read"
              onClick={() => markLessonRead(lessonKey)}
            >
              <Icon name="check" size={16} /> Marquer comme lue (+15 XP)
            </button>
          )}
        </div>
        <a className="btn ghost" href={`#quiz-${chapter.id}`}>Quiz du chapitre {chapter.n}</a>
      </div>

      <nav className="lesson-pager" aria-label="Navigation entre les leçons">
        {prevLesson ? (
          <a className="pager-link prev" href={`#${prevLesson.key}`}>
            <span>Leçon précédente</span>
            <b>{prevLesson.section.title}</b>
          </a>
        ) : (
          <a className="pager-link prev" href={`#${chapter.id}`}>
            <span>Retour</span>
            <b>Sommaire du chapitre {chapter.n}</b>
          </a>
        )}
        {nextLesson ? (
          <a className="pager-link next" href={`#${nextLesson.key}`}>
            <span>
              {nextLesson.chapter.id !== chapter.id
                ? `Chapitre ${nextLesson.chapter.n} · Suivant`
                : 'Leçon suivante'}
            </span>
            <b>{nextLesson.section.title}</b>
          </a>
        ) : (
          <a className="pager-link next" href="#quiz-exam">
            <span>Fin du cours</span>
            <b>Passer un examen blanc</b>
          </a>
        )}
      </nav>
    </article>
  );
}
