import { useState, useMemo } from 'preact/hooks';
import { FORMULAS } from '../math/formulas.js';
import { CHAPTERS } from '../data/chapters.js';
import { FormulaBlock } from '../components/FormulaBlock.jsx';

export function FormulaireView() {
  const [query, setQuery] = useState('');

  const formulaLocations = useMemo(() => {
    const map = {};
    CHAPTERS.forEach(chapter => {
      chapter.sections.forEach(section => {
        const matches = section.html.match(/\{\{F:([\w-]+)\}\}/g) || [];
        matches.forEach(tag => {
          map[tag.slice(4, -2)] = [chapter, section];
        });
      });
    });
    return map;
  }, []);

  const normalized = query.trim().toLowerCase();
  const groups = CHAPTERS.map(chapter => {
    const formulas = Object.values(FORMULAS).filter(formula => {
      if (formula.ch !== chapter.n) return false;
      if (!normalized) return true;
      const text = `${formula.name} ${Object.values(formula.legend).map(l => `${l[1]} ${l[2]}`).join(' ')}`.toLowerCase();
      return text.includes(normalized);
    });
    return { chapter, formulas };
  }).filter(group => group.formulas.length > 0);

  return (
    <div className="lesson-wrap">
      <header className="lesson-head">
        <div className="kicker">Référence</div>
        <h1>Formulaire du cours</h1>
        <p className="lead">
          Toutes les équations avec les notations exactes du cours. Survolez ou touchez un symbole pour afficher son rôle.
        </p>
      </header>

      <div className="fsearch">
        <input
          type="search"
          id="fq"
          placeholder="Filtrer par notion (gradient, attention, KL, softmax…)"
          aria-label="Rechercher une formule"
          value={query}
          onInput={e => setQuery(e.target.value)}
        />
      </div>

      <div id="flist">
        {groups.length === 0 ? (
          <p className="muted">Aucune formule ne correspond. Essayez « gradient », « attention » ou « KL ».</p>
        ) : (
          groups.map(({ chapter, formulas }) => (
            <div key={chapter.id} className="fgroup">
              <h2>Chapitre {chapter.n} — {chapter.short}</h2>
              {formulas.map(formula => {
                const loc = formulaLocations[formula.id];
                return (
                  <div key={formula.id}>
                    <FormulaBlock id={formula.id} />
                    {loc && (
                      <p className="small muted" style={{ margin: '-16px 0 28px 2px' }}>
                        <a href={`#${loc[0].id}-${loc[1].id}`}>Voir dans la leçon : {loc[1].title}</a>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
