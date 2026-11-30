import { useMemo } from 'preact/hooks';
import { escapeHtml } from '../utils/helpers.js';
import { inlineMath } from '../math/tex.js';

export function MathText({ text }) {
  const html = useMemo(() => inlineMath(escapeHtml(text)), [text]);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
