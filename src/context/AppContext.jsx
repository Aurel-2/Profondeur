import { createContext } from 'preact';
import { useContext, useState, useEffect, useCallback } from 'preact/hooks';
import {
  createEmptyState,
  loadState,
  saveState,
  getLevel,
  applyStreak,
  unlockBadges
} from '../utils/storage.js';
import { setVizSeenHandler } from '../viz/helpers.js';

const AppContext = createContext(null);

let toastSeq = 0;

export function AppProvider({ children }) {
  const [state, setState] = useState(() => {
    const initial = loadState();
    const nextStreak = applyStreak(initial.streak);
    if (nextStreak !== initial.streak) {
      const updated = { ...initial, streak: nextStreak };
      saveState(updated);
      return updated;
    }
    return initial;
  });

  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((text, icon = null) => {
    const id = ++toastSeq;
    setToasts(prev => [...prev.slice(-2), { id, text, icon }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(item => item.id !== id));
    }, 3300);
  }, []);

  const updateState = useCallback((updater, xpGrant = 0, xpReason = '') => {
    setState(prev => {
      let next = updater(prev);
      const roundedXp = Math.round(xpGrant);

      if (roundedXp > 0) {
        const prevLevel = getLevel(prev.xp).index;
        next = {
          ...next,
          xp: next.xp + roundedXp,
          streak: applyStreak(next.streak)
        };
        if (xpReason) {
          addToast(`+${roundedXp} XP · ${xpReason}`);
        }
        const nextLevel = getLevel(next.xp);
        if (nextLevel.index > prevLevel) {
          addToast(`Niveau atteint : ${nextLevel.name}`, 'star');
        }
      }

      const { nextBadges, unlockedNames } = unlockBadges(next);
      if (unlockedNames.length) {
        next = { ...next, badges: nextBadges };
        unlockedNames.forEach(name => addToast(`Badge obtenu : ${name}`, 'trophy'));
      }

      saveState(next);
      return next;
    });
  }, [addToast]);

  const addXp = useCallback((amount, reason = '') => {
    if (amount > 0) updateState(prev => prev, amount, reason);
  }, [updateState]);

  const markLessonRead = useCallback(lessonKey => {
    updateState(
      prev => (prev.read[lessonKey] ? prev : { ...prev, read: { ...prev.read, [lessonKey]: 1 } }),
      15,
      'leçon terminée'
    );
  }, [updateState]);

  const markCheckPassed = useCallback(questionId => {
    updateState(
      prev => (prev.checks[questionId] ? prev : { ...prev, checks: { ...prev.checks, [questionId]: 1 } }),
      5,
      'vérification réussie'
    );
  }, [updateState]);

  const markVizSeen = useCallback(vizName => {
    setState(prev => {
      if (prev.viz[vizName]) return prev;
      const nextBase = { ...prev, viz: { ...prev.viz, [vizName]: 1 } };
      const prevLevel = getLevel(prev.xp).index;
      let next = {
        ...nextBase,
        xp: nextBase.xp + 5,
        streak: applyStreak(nextBase.streak)
      };
      addToast('+5 XP · visualisation explorée');
      if (getLevel(next.xp).index > prevLevel) {
        addToast(`Niveau atteint : ${getLevel(next.xp).name}`, 'star');
      }
      const { nextBadges, unlockedNames } = unlockBadges(next);
      if (unlockedNames.length) {
        next = { ...next, badges: nextBadges };
        unlockedNames.forEach(name => addToast(`Badge obtenu : ${name}`, 'trophy'));
      }
      saveState(next);
      return next;
    });
  }, [addToast]);

  useEffect(() => {
    setVizSeenHandler(markVizSeen);
  }, [markVizSeen]);

  const recordQuizAnswer = useCallback(({ questionId, isCorrect, combo, gainedXp }) => {
    updateState(prev => ({
      ...prev,
      answered: prev.answered + 1,
      correct: prev.correct + (isCorrect ? 1 : 0),
      bestCombo: isCorrect ? Math.max(prev.bestCombo, combo) : prev.bestCombo,
      review: isCorrect
        ? prev.review.filter(id => id !== questionId)
        : (prev.review.includes(questionId) ? prev.review : [...prev.review, questionId])
    }), isCorrect ? gainedXp : 0);
  }, [updateState]);

  const finishQuizSession = useCallback(({ mode, pct, perfect }) => {
    updateState(prev => ({
      ...prev,
      sessions: prev.sessions + 1,
      best: mode === 'review'
        ? prev.best
        : { ...prev.best, [mode]: Math.max(prev.best[mode] || 0, pct) }
    }), perfect ? 30 : 0, perfect ? 'session sans faute' : '');
  }, [updateState]);

  const setTheme = useCallback(theme => {
    document.documentElement.dataset.theme = theme;
    updateState(prev => ({ ...prev, theme }));
    document.dispatchEvent(new Event('themechange'));
  }, [updateState]);

  const setGloss = useCallback(gloss => {
    updateState(prev => ({ ...prev, gloss }));
  }, [updateState]);

  const setVolume = useCallback(vol => {
    updateState(prev => ({ ...prev, vol }));
  }, [updateState]);

  const resetProgress = useCallback(() => {
    updateState(prev => ({
      ...createEmptyState(),
      theme: prev.theme,
      vol: prev.vol,
      gloss: prev.gloss
    }));
  }, [updateState]);

  useEffect(() => {
    if (state.theme === 'dark' || state.theme === 'light') {
      document.documentElement.dataset.theme = state.theme;
    }
  }, [state.theme]);

  useEffect(() => {
    document.body.classList.toggle('no-gloss', state.gloss === false);
  }, [state.gloss]);

  return (
    <AppContext.Provider value={{
      state,
      toasts,
      addToast,
      addXp,
      markLessonRead,
      markCheckPassed,
      markVizSeen,
      recordQuizAnswer,
      finishQuizSession,
      setTheme,
      setGloss,
      setVolume,
      resetProgress
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
