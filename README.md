# Profondeur

Support de révision interactif pour le cours *Machine & Deep Learning* (M2) : leçons structurées, formules annotées, visualisations interactives et quiz corrigés.


https://aurel-2.github.io/Profondeur/

## Prérequis

- Node.js (v20+ recommandé) et npm

## Installation et commandes

```bash
npm install
npm run dev      # Serveur de développement Vite
npm run build    # Build de production dans dist/
npm run preview  # Prévisualisation du build
npm run lint     # Vérification ESLint sur src/
```

## Structure du projet

```text
src/
  components/    Composants Preact réutilisables (layout, formules, quiz, tooltips)
  context/       État global, progression, XP, badges et persistance localStorage
  data/          Contenu des chapitres, formules, glossaire et banque de quiz
  math/          Parseur TeX-lite et blocs de formules
  styles/        Feuilles CSS modulaires importées depuis main.css
  utils/         Utilitaires, stockage local, audio Web Audio et glossaire
  views/         Vues principales (accueil, leçons, rappels, formulaire, progression, quiz)
  viz/           Visualisations interactives Canvas et SVG
```

## Déploiement

Le projet est configuré avec `base: './'` dans `vite.config.js` pour fonctionner à la racine comme en sous-dossier :

- **GitHub Pages** : workflow automatique dans `.github/workflows/deploy.yml` (activer **Settings > Pages > Source : GitHub Actions**).
- **Vercel** : import direct du dépôt (détection automatique de Vite, dossier de sortie `dist`).
