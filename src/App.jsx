import { useState, useEffect } from 'preact/hooks';
import { AppProvider } from './context/AppContext.jsx';
import { CHAPTERS } from './data/chapters.js';
import { QUIZ_THEMES } from './data/quizzes.js';
import { Layout } from './components/Layout.jsx';
import { HomeView } from './views/HomeView.jsx';
import { ChapterCoverView } from './views/ChapterCoverView.jsx';
import { LessonView } from './views/LessonView.jsx';
import { BasesView } from './views/BasesView.jsx';
import { FormulaireView } from './views/FormulaireView.jsx';
import { ProgressView } from './views/ProgressView.jsx';
import { QuizSetupView, QuizSessionView } from './views/QuizView.jsx';

function readHashRoute() {
  return (location.hash || '#accueil').slice(1) || 'accueil';
}

function resolveQuizTitle(mode) {
  if (mode === 'review') return 'Revoir mes erreurs';
  if (mode === 'exam') return 'Examen blanc';
  if (mode.startsWith('th-')) return QUIZ_THEMES[mode.slice(3)] || 'Quiz';
  const chapter = CHAPTERS.find(c => c.id === mode);
  return chapter ? `Chapitre ${chapter.n} · ${chapter.short}` : 'Quiz';
}

function RouterContent() {
  const [route, setRoute] = useState(readHashRoute);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readHashRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  let crumb = <b>Accueil</b>;
  let view = <HomeView />;

  if (route === 'quiz') {
    crumb = <b>Quiz</b>;
    view = <QuizSetupView />;
  } else if (route.startsWith('quiz-')) {
    const mode = route.slice(5);
    crumb = (
      <>
        <a href="#quiz" style={{ color: 'inherit', textDecoration: 'none' }}>Quiz</a> / <b>{resolveQuizTitle(mode)}</b>
      </>
    );
    view = <QuizSessionView mode={mode} key={mode} />;
  } else if (route === 'formulaire') {
    crumb = <b>Formulaire</b>;
    view = <FormulaireView />;
  } else if (route === 'bases') {
    crumb = <b>Rappels de maths</b>;
    view = <BasesView />;
  } else if (route === 'progression') {
    crumb = <b>Progression</b>;
    view = <ProgressView />;
  } else {
    const match = route.match(/^(ch\d)(?:-(.+))?$/);
    if (match) {
      const chapter = CHAPTERS.find(c => c.id === match[1]);
      if (chapter) {
        if (match[2]) {
          const section = chapter.sections.find(s => s.id === match[2]);
          if (section) {
            crumb = (
              <>
                <a href={`#${chapter.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                  Chapitre {chapter.n}
                </a> / <b>{section.title}</b>
              </>
            );
            view = <LessonView chapter={chapter} section={section} key={`${chapter.id}-${section.id}`} />;
          } else {
            crumb = <><b>Chapitre {chapter.n}</b> · {chapter.short}</>;
            view = <ChapterCoverView chapter={chapter} />;
          }
        } else {
          crumb = <><b>Chapitre {chapter.n}</b> · {chapter.short}</>;
          view = <ChapterCoverView chapter={chapter} />;
        }
      }
    }
  }

  return (
    <Layout route={route} crumb={crumb}>
      {view}
    </Layout>
  );
}

export function App() {
  return (
    <AppProvider>
      <RouterContent />
    </AppProvider>
  );
}
