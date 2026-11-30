import { useState, useEffect } from 'preact/hooks';
import { useApp } from '../context/AppContext.jsx';
import { CHAPTERS } from '../data/chapters.js';
import { getLevel } from '../utils/storage.js';
import { chapterProgress } from '../utils/helpers.js';
import { AmbientMusic } from '../utils/music.js';
import { Icon } from './Icon.jsx';
import { ToastList } from './ToastList.jsx';
import { Tooltip } from './Tooltip.jsx';

function getCurrentTheme(explicitTheme) {
  if (explicitTheme === 'dark' || explicitTheme === 'light') return explicitTheme;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function Layout({ route, crumb, children }) {
  const { state, addToast, setTheme, setGloss, setVolume } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopFocus, setDesktopFocus] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);
  const [musicOn, setMusicOn] = useState(AmbientMusic.on);

  const level = getLevel(state.xp);
  const activeTheme = getCurrentTheme(state.theme);
  const currentChapterMatch = route.match(/^ch(\d)/);
  const currentChapterNum = currentChapterMatch ? currentChapterMatch[1] : null;

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [route]);

  useEffect(() => {
    const onDocClick = event => {
      if (!event.target.closest('#musicpop') && !event.target.closest('#music')) {
        setMusicOpen(false);
      }
    };
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setMusicOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  function handleMenuToggle() {
    if (window.innerWidth <= 880) {
      setMobileMenuOpen(prev => !prev);
    } else {
      setDesktopFocus(prev => !prev);
    }
  }

  function handleMusicToggle() {
    if (AmbientMusic.on) {
      AmbientMusic.stop();
      setMusicOn(false);
    } else {
      const started = AmbientMusic.start(state.vol, msg => addToast(msg));
      setMusicOn(started);
    }
  }

  function handleVolumeChange(event) {
    const vol = +event.target.value;
    setVolume(vol);
    AmbientMusic.setVolume(vol);
  }

  const streakDays = state.streak.days;
  const streakLabel = streakDays
    ? `${streakDays} jour${streakDays > 1 ? 's' : ''} de suite`
    : 'Série : 0 jour';

  return (
    <>
      <div className={`shell ${desktopFocus ? 'focus-mode' : ''}`} id="shell">
        <aside className={`rail ${mobileMenuOpen ? 'open' : ''}`} aria-label="Navigation principale">
          <a className="brand" href="#accueil">
            <span className="brand-mark">P</span>
            <span className="brand-text">
              <b>Profondeur</b>
              <span>Deep Learning · M2</span>
            </span>
          </a>

          <nav className="nav" id="nav">
            <a href="#accueil" className={route === 'accueil' ? 'on' : ''}>
              <span className="ico"><Icon name="home" size={16} /></span>
              Accueil
            </a>
            <a href="#bases" className={route === 'bases' ? 'on' : ''}>
              <span className="ico"><Icon name="book" size={16} /></span>
              Rappels de maths
            </a>

            <div className="navlabel">Cours</div>
            {CHAPTERS.map(chapter => {
              const pct = Math.round(chapterProgress(chapter, state.read) * 100);
              const isChapterActive = currentChapterNum == chapter.n;
              return (
                <div key={chapter.id}>
                  <a href={`#${chapter.id}`} className={isChapterActive ? 'on' : ''}>
                    <span className="ico">0{chapter.n}</span>
                    {chapter.short}
                    <span className="pct">{pct}%</span>
                  </a>
                  {isChapterActive && (
                    <div className="nav-sub">
                      {chapter.sections.map(section => {
                        const key = `${chapter.id}-${section.id}`;
                        const classes = `${route === key ? 'on' : ''} ${state.read[key] ? 'read' : ''}`;
                        return (
                          <a key={key} href={`#${key}`} className={classes}>
                            <span>{section.title}</span>
                            <i className="dot" aria-hidden="true" />
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="navlabel">Pratique</div>
            <a href="#quiz" className={route.startsWith('quiz') ? 'on' : ''}>
              <span className="ico"><Icon name="quiz" size={16} /></span>
              Quiz
              {state.review.length > 0 && <span className="badge-cnt">{state.review.length}</span>}
            </a>
            <a href="#formulaire" className={route === 'formulaire' ? 'on' : ''}>
              <span className="ico"><Icon name="sigma" size={16} /></span>
              Formulaire
            </a>
            <a href="#progression" className={route === 'progression' ? 'on' : ''}>
              <span className="ico"><Icon name="trophy" size={16} /></span>
              Progression
            </a>
          </nav>

          <div className="rail-foot">
            <div className="streak-row" id="streak">
              <Icon name="flame" size={15} />
              <span>{streakLabel}</span>
            </div>
            <label className="gloss-toggle">
              <span>Définitions au survol</span>
              <input
                type="checkbox"
                id="gloss-cb"
                checked={state.gloss !== false}
                onChange={e => setGloss(e.target.checked)}
              />
            </label>
            <p className="credit">
              Cours <em>Machine &amp; Deep Learning</em>, Prof. Renato Martins (ICB, UBE).
            </p>
          </div>
        </aside>

        <div
          className={`scrim ${mobileMenuOpen ? 'open' : ''}`}
          id="scrim"
          onClick={() => setMobileMenuOpen(false)}
        />

        <main className="main">
          <header className="topbar">
            <button
              type="button"
              className="btn icon-btn"
              id="menu"
              aria-label="Afficher ou masquer le sommaire"
              title="Afficher / masquer le sommaire"
              onClick={handleMenuToggle}
            >
              <Icon name="sidebar" />
            </button>
            <div className="crumb" id="crumb">{crumb}</div>
            <span className="sp" />
            <a className="xp-pill" href="#progression" aria-label="Voir la progression">
              <span className="lvl-tag">Niv. {level.index + 1}</span>
              <span className="xp-mini"><i style={{ width: `${(level.pct * 100).toFixed(1)}%` }} /></span>
              <span className="xp-label">{state.xp} XP</span>
            </a>

            <div className="relative">
              <button
                type="button"
                className="btn icon-btn"
                id="music"
                aria-label="Musique d'ambiance"
                aria-pressed={musicOn}
                title="Musique d'ambiance"
                onClick={e => {
                  e.stopPropagation();
                  setMusicOpen(prev => !prev);
                }}
              >
                <Icon name={musicOn ? 'music' : 'mute'} />
              </button>
              <div className={`pop ${musicOpen ? 'open' : ''}`} id="musicpop">
                <h4 style={{ marginBottom: '4px' }}>Ambiance calme</h4>
                <p className="small muted" style={{ margin: '0 0 12px' }}>
                  Nappes et carillons générés en direct, sans voix.
                </p>
                <div className="ctrl">
                  <label htmlFor="vol">
                    Volume
                    <output>{Math.round(state.vol * 100)} %</output>
                  </label>
                  <input
                    type="range"
                    id="vol"
                    min="0"
                    max="1"
                    step="0.05"
                    value={state.vol}
                    onInput={handleVolumeChange}
                  />
                </div>
                <button
                  type="button"
                  className="btn primary"
                  id="musictoggle"
                  style={{ marginTop: '12px', width: '100%' }}
                  onClick={handleMusicToggle}
                >
                  {musicOn ? 'Arrêter' : 'Lancer'}
                </button>
              </div>
            </div>

            <button
              type="button"
              className="btn icon-btn"
              id="theme"
              aria-label="Basculer thème clair ou sombre"
              title="Changer de thème"
              onClick={() => setTheme(activeTheme === 'dark' ? 'light' : 'dark')}
            >
              <Icon name={activeTheme === 'dark' ? 'sun' : 'moon'} />
            </button>
          </header>

          <div className="content" id="view">{children}</div>
        </main>
      </div>
      <ToastList />
      <Tooltip />
    </>
  );
}
