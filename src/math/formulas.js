import { escapeHtml } from '../utils/helpers.js';
import { texToHtml, mathHtml } from './tex.js';
import { READ } from '../data/pedagogy.js';

/** @type {Record<string, import('../types.js').Formula>} */
export const FORMULAS = {};

export function defineFormula(id, chapter, name, tex, legend) {
  FORMULAS[id] = { id, ch: chapter, name, tex, legend };
}

export function readBlock(id) {
  const formula = FORMULAS[id];
  const reading = READ[id];
  if (!formula) return '';

  const rows = Object.values(formula.legend)
    .map(([sym, name, role]) => (
      `<li><span class="dsym m">${texToHtml(sym)}</span><span><b>${escapeHtml(name)}</b><br><span class="muted">${escapeHtml(role)}</span></span></li>`
    ))
    .join('');

  const plainExplanation = reading
    ? `<div class="clair"><b>En clair</b><p>${escapeHtml(reading.c)}</p>${reading.ex ? `<p class="ex"><span>Exemple :</span>${escapeHtml(reading.ex)}</p>` : ''}</div>`
    : '';

  return `${plainExplanation}<details class="decode"><summary>Afficher la légende des symboles</summary><ul>${rows}</ul></details>`;
}

export function formulaBlock(id, opts = {}) {
  const formula = FORMULAS[id];
  if (!formula) return `<div class="eq">Formule ${escapeHtml(id)} introuvable</div>`;

  return `<figure class="eq" data-fid="${id}"><figcaption class="eq-top"><span class="eq-name">${escapeHtml(formula.name)}</span><span class="eq-hint">Survolez un symbole</span></figcaption><div class="eq-math">${mathHtml(formula.tex)}</div>${opts.bare ? '' : readBlock(id)}</figure>`;
}
