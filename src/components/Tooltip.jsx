import { useEffect, useRef } from 'preact/hooks';
import { useApp } from '../context/AppContext.jsx';
import { escapeHtml } from '../utils/helpers.js';
import { texToHtml } from '../math/tex.js';
import { FORMULAS } from '../math/formulas.js';
import { GLOSSARY, GLOSS } from '../data/pedagogy.js';

export function Tooltip() {
  const { state } = useApp();
  const tipRef = useRef(null);
  const targetRef = useRef(null);
  const glossEnabledRef = useRef(state.gloss !== false);
  glossEnabledRef.current = state.gloss !== false;

  useEffect(() => {
    const tip = tipRef.current;
    if (!tip) return;

    function getLegendFor(element) {
      if (element.classList.contains('gl')) {
        if (!glossEnabledRef.current) return null;
        const entry = GLOSSARY[+element.dataset.g];
        if (!entry) return null;
        const term = entry[0][0];
        return [`\\t{${element.textContent}}`, term[0].toUpperCase() + term.slice(1), entry[1], true];
      }

      const formulaHost = element.closest('[data-fid]');
      const key = element.dataset.k;
      const formula = formulaHost && FORMULAS[formulaHost.dataset.fid];
      if (formula && formula.legend[key]) return formula.legend[key];
      return GLOSS[key] || null;
    }

    function hide() {
      tip.classList.remove('show');
      targetRef.current = null;
      document.querySelectorAll('.var.hl, .gl.hl').forEach(el => el.classList.remove('hl'));
    }

    function show(element) {
      const legend = getLegendFor(element);
      if (!legend) {
        hide();
        return;
      }

      targetRef.current = element;
      const isGlossary = Boolean(legend[3]);
      tip.innerHTML = isGlossary
        ? `<div><b>${escapeHtml(legend[1])}</b></div><span class="trole">${escapeHtml(legend[2])}</span>`
        : `<div><span class="tsym m" style="font-size:18px">${texToHtml(legend[0])}</span><b>${escapeHtml(legend[1])}</b></div><span class="trole">${escapeHtml(legend[2])}</span>`;

      const rect = element.getBoundingClientRect();
      tip.classList.add('show');

      const tipW = tip.offsetWidth;
      const tipH = tip.offsetHeight;
      let x = rect.left + rect.width / 2 - tipW / 2;
      let y = rect.top - tipH - 10;
      if (y < 8) y = rect.bottom + 10;
      x = Math.max(8, Math.min(window.innerWidth - tipW - 8, x));

      tip.style.left = `${x}px`;
      tip.style.top = `${y}px`;

      document.querySelectorAll('.var.hl, .gl.hl').forEach(el => el.classList.remove('hl'));
      element.classList.add('hl');
    }

    const onPointerOver = event => {
      if (event.pointerType === 'touch') return;
      const target = event.target.closest('.var, .gl');
      if (target && target !== targetRef.current) show(target);
      else if (!target && targetRef.current) hide();
    };

    const onFocusIn = event => {
      const target = event.target.closest('.var, .gl');
      if (target) show(target);
    };

    const onFocusOut = event => {
      if (event.target.closest('.var, .gl')) hide();
    };

    const onClick = event => {
      const target = event.target.closest('.var, .gl');
      if (target) {
        if (targetRef.current === target) hide();
        else show(target);
      } else if (targetRef.current) {
        hide();
      }
    };

    const onScroll = () => {
      if (targetRef.current) hide();
    };

    const onKeyDown = event => {
      if (event.key === 'Escape') hide();
    };

    document.addEventListener('pointerover', onPointerOver);
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', hide);

    return () => {
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', hide);
    };
  }, []);

  useEffect(() => {
    if (!state.gloss && tipRef.current) {
      tipRef.current.classList.remove('show');
    }
  }, [state.gloss]);

  return <div className="tip" role="tooltip" ref={tipRef} />;
}
