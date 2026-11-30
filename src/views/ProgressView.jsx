import { useState } from 'preact/hooks';
import { useApp } from '../context/AppContext.jsx';
import { CHAPTERS } from '../data/chapters.js';
import { LEVELS, BADGES, VIZ_NAMES, getLevel } from '../utils/storage.js';
import { chapterProgress } from '../utils/helpers.js';
import { Icon } from '../components/Icon.jsx';

export function ProgressView() {
  const { state, resetProgress } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);

  const level = getLevel(state.xp);
  const accuracy = state.answered ? `${Math.round((state.correct / state.answered) * 100)} %` : '—';

  return (
    <div className="wrap">
      <header className="home-head" style={{ marginBottom: '32px' }}>
        <div className="kicker">Parcours</div>
        <h1>Progression</h1>
      </header>

      <div className="panel-grid">
        <div className="panel">
          <div className="kicker" style={{ marginBottom: '6px' }}>Niveau {level.index + 1}</div>
          <h2 style={{ marginBottom: '8px' }}>{level.name}</h2>
          <p className="small muted" style={{ marginBottom: '14px' }}>
            {state.xp} XP
            {level.nxt > level.cur
              ? ` · encore ${level.nxt - state.xp} XP avant ${LEVELS[level.index + 1][0]}`
              : ' · niveau maximal atteint'}
          </p>
          <div className="meter"><i style={{ width: `${level.pct * 100}%` }} /></div>
          <p className="small muted" style={{ margin: '14px 0 0' }}>
            XP : leçon lue (+15), visualisation (+5), bonne réponse (+10, jusqu'à ×2 en série), session sans faute (+30).
          </p>
        </div>

        <div className="panel">
          <h3 style={{ marginBottom: '14px' }}>Maîtrise par chapitre</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {CHAPTERS.map(chapter => {
              const pct = Math.round(chapterProgress(chapter, state.read) * 100);
              const best = state.best[chapter.id];
              return (
                <div key={chapter.id} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div className="mrow" style={{ gridTemplateColumns: '108px minmax(0,1fr) 40px' }}>
                    <span>Chap. {chapter.n} · cours</span>
                    <div className="meter"><i style={{ width: `${pct}%` }} /></div>
                    <span>{pct} %</span>
                  </div>
                  <div className="mrow" style={{ gridTemplateColumns: '108px minmax(0,1fr) 40px' }}>
                    <span>Chap. {chapter.n} · quiz</span>
                    <div className="meter alt"><i style={{ width: `${best || 0}%` }} /></div>
                    <span>{best !== undefined ? `${best} %` : '—'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="kpi-strip">
        <div className="kpi"><b>{state.answered}</b><span>Questions répondues</span></div>
        <div className="kpi"><b>{accuracy}</b><span>Taux de réussite</span></div>
        <div className="kpi"><b>{state.bestCombo}</b><span>Meilleure série</span></div>
        <div className="kpi"><b>{Object.keys(state.viz).length} / {VIZ_NAMES.length}</b><span>Visualisations explorées</span></div>
      </div>

      <div className="sect-head">
        <h2>Badges</h2>
        <span className="small muted">{Object.keys(state.badges).length} sur {BADGES.length}</span>
      </div>
      <div className="badges" style={{ marginBottom: '44px' }}>
        {BADGES.map(([id, name, desc, , iconName]) => (
          <div key={id} className={`badge ${state.badges[id] ? 'got' : ''}`}>
            <span className="ic"><Icon name={iconName} size={18} /></span>
            <div><b>{name}</b><span>{desc}</span></div>
          </div>
        ))}
      </div>

      <div className="panel">
        <h3 style={{ marginBottom: '6px' }}>Réinitialiser les données locales</h3>
        <p className="small muted" style={{ marginBottom: '14px' }}>
          Efface l'XP, les badges, les leçons lues et les erreurs enregistrées sur ce navigateur.
        </p>
        <div>
          {!confirmReset ? (
            <button type="button" className="btn small-btn" onClick={() => setConfirmReset(true)}>
              Réinitialiser ma progression
            </button>
          ) : (
            <>
              <span className="small" style={{ marginRight: '10px' }}>Confirmer l'effacement ?</span>
              <button
                type="button"
                className="btn small-btn"
                style={{ color: 'var(--ko)', borderColor: 'var(--ko)', marginRight: '6px' }}
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
              >
                Oui, effacer
              </button>
              <button type="button" className="btn small-btn ghost" onClick={() => setConfirmReset(false)}>
                Annuler
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
