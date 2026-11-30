import { useEffect, useRef } from 'preact/hooks';
import { FORMULAS, readBlock } from '../math/formulas.js';
import { mathHtml } from '../math/tex.js';

export function FormulaBlock({ id, bare = false, highlightKey = null }) {
  const containerRef = useRef(null);
  const formula = FORMULAS[id];

  useEffect(() => {
    if (!highlightKey || !containerRef.current) return;
    const varEl = containerRef.current.querySelector(`.var[data-k="${highlightKey}"]`);
    if (varEl) varEl.classList.add('hl-q');
  }, [id, highlightKey]);

  if (!formula) {
    return <div className="eq">Formule {id} introuvable</div>;
  }

  return (
    <figure className="eq" data-fid={id} ref={containerRef}>
      <figcaption className="eq-top">
        <span className="eq-name">{formula.name}</span>
        <span className="eq-hint">Survolez un symbole</span>
      </figcaption>
      <div className="eq-math" dangerouslySetInnerHTML={{ __html: mathHtml(formula.tex) }} />
      {!bare && <div dangerouslySetInnerHTML={{ __html: readBlock(id) }} />}
    </figure>
  );
}
