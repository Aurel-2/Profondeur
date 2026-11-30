import { formatLocalDate } from './helpers.js';
import { CHAPTERS } from '../data/chapters.js';

export const STORAGE_KEY = 'dl-revision-v1';

export const LEVELS = [
  ['Perceptron', 0],
  ['MLP', 150],
  ['ConvNet', 400],
  ['LSTM', 800],
  ['ResNet', 1300],
  ['Transformer', 2000],
  ['Modèle de fondation', 3000]
];

export const VIZ_NAMES = [
  'splits', 'curves', 'landscape', 'biasvar', 'activations', 'separability',
  'softmax', 'backprop', 'conv', 'pool', 'dropout', 'kl', 'latent', 'gan1d',
  'gansat', 'modecollapse', 'rnn', 'vanish', 'align', 'selfattn', 'stack',
  'pe', 'mask', 'vit'
];

/** @returns {import('../types.js').AppState} */
export function createEmptyState() {
  return {
    xp: 0,
    read: {},
    viz: {},
    best: {},
    answered: 0,
    correct: 0,
    streak: { last: '', days: 0 },
    review: [],
    badges: {},
    bestCombo: 0,
    sessions: 0,
    checks: {},
    theme: '',
    vol: 0.45,
    gloss: true
  };
}

export function loadState() {
  const initial = createEmptyState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return Object.assign(initial, JSON.parse(raw));
    }
  } catch {
    // Ignore unavailable or invalid localStorage
  }
  return initial;
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function getLevel(xp) {
  let index = 0;
  while (index < LEVELS.length - 1 && xp >= LEVELS[index + 1][1]) {
    index++;
  }
  const currentThreshold = LEVELS[index][1];
  const nextThreshold = LEVELS[index + 1] ? LEVELS[index + 1][1] : currentThreshold;
  const pct = nextThreshold > currentThreshold
    ? (xp - currentThreshold) / (nextThreshold - currentThreshold)
    : 1;

  return {
    index,
    name: LEVELS[index][0],
    cur: currentThreshold,
    nxt: nextThreshold,
    pct
  };
}

export function allLessons() {
  return CHAPTERS.flatMap(chapter =>
    chapter.sections.map((section, index) => ({
      chapter,
      section,
      index,
      key: `${chapter.id}-${section.id}`
    }))
  );
}

export function allSections() {
  return allLessons().map(item => item.key);
}

export const BADGES = [
  ['first', 'Premier pas', 'Répondre à une première question', s => s.answered >= 1, 'star'],
  ['reader1', 'Lecteur assidu', 'Lire tout un chapitre', s => CHAPTERS.some(c => c.sections.every(sec => s.read[`${c.id}-${sec.id}`])), 'book'],
  ['reader', 'Cours complet', 'Lire les 4 chapitres', s => allSections().every(k => s.read[k]), 'layers'],
  ['explorer', 'Expérimentateur', 'Manipuler 10 visualisations', s => Object.keys(s.viz).length >= 10, 'eye'],
  ['allviz', 'Laborantin', 'Manipuler toutes les visualisations', s => VIZ_NAMES.every(v => s.viz[v]), 'eye'],
  ['combo5', 'Série de 5', '5 bonnes réponses d\'affilée', s => s.bestCombo >= 5, 'bolt'],
  ['combo12', 'Inarrêtable', '12 bonnes réponses d\'affilée', s => s.bestCombo >= 12, 'bolt'],
  ['ch1', 'Optimiseur', '80 % ou plus au quiz du chapitre 1', s => (s.best.ch1 || 0) >= 80, 'trophy'],
  ['ch2', 'Rétropropagateur', '80 % ou plus au quiz du chapitre 2', s => (s.best.ch2 || 0) >= 80, 'trophy'],
  ['ch3', 'Adversaire', '80 % ou plus au quiz du chapitre 3', s => (s.best.ch3 || 0) >= 80, 'trophy'],
  ['ch4', 'Attentif', '80 % ou plus au quiz du chapitre 4', s => (s.best.ch4 || 0) >= 80, 'trophy'],
  ['formules', 'Lecteur de formules', '80 % ou plus au quiz « Lecture de formules »', s => (s.best['th-formules'] || 0) >= 80, 'sigma'],
  ['exam', 'Prêt pour l\'examen', '80 % ou plus à un examen blanc', s => (s.best.exam || 0) >= 80, 'trophy'],
  ['fifty', 'Endurant', 'Répondre à 50 questions', s => s.answered >= 50, 'repeat'],
  ['streak3', 'Régulier', 'Réviser 3 jours de suite', s => s.streak.days >= 3, 'flame']
];

export function applyStreak(streak) {
  const today = formatLocalDate();
  if (streak.last === today) return streak;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatLocalDate(yesterday);

  return {
    days: streak.last === yesterdayStr ? streak.days + 1 : 1,
    last: today
  };
}

export function unlockBadges(state) {
  const today = formatLocalDate();
  const nextBadges = { ...state.badges };
  const unlockedNames = [];

  BADGES.forEach(([id, name, , test]) => {
    if (!nextBadges[id] && test(state)) {
      nextBadges[id] = today;
      unlockedNames.push(name);
    }
  });

  return { nextBadges, unlockedNames };
}
