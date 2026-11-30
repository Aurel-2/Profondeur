import { GLOSSARY } from '../data/pedagogy.js';

const GLOSSARY_INDEX = (() => {
  const entries = [];
  GLOSSARY.forEach(([forms], idx) => {
    forms.forEach(form => entries.push([form, idx]));
  });
  return entries.sort((a, b) => b[0].length - a[0].length);
})();

const glossaryRegex = new RegExp(
  `(^|[^\\p{L}-])(${GLOSSARY_INDEX.map(([form]) => form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}-])`,
  'iu'
);

export function glossifyElement(root) {
  if (!root) return;

  const seen = new Set();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: node => (
      node.parentElement.closest('.m,.eq,h2,h3,h4,summary,a,button,.viz,.gl,.check,.clair,.decode,.flow')
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT
    )
  });

  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  textNodes.forEach(node => {
    let text = node.nodeValue;
    let match;
    let guard = 0;

    while ((match = glossaryRegex.exec(text)) && guard++ < 6) {
      const word = match[2];
      const hit = GLOSSARY_INDEX.find(([form]) => form.toLowerCase() === word.toLowerCase());
      if (!hit) break;

      const glossaryIdx = hit[1];
      const start = match.index + match[1].length;

      if (seen.has(glossaryIdx)) {
        const rest = document.createTextNode(text.slice(start + word.length));
        node.nodeValue = text.slice(0, start + word.length);
        node.after(rest);
        node = rest;
        text = rest.nodeValue;
        continue;
      }

      seen.add(glossaryIdx);
      const before = text.slice(0, start);
      const after = text.slice(start + word.length);

      const span = document.createElement('span');
      span.className = 'gl';
      span.tabIndex = 0;
      span.dataset.g = glossaryIdx;
      span.textContent = word;

      const rest = document.createTextNode(after);
      node.nodeValue = before;
      node.after(span);
      span.after(rest);
      node = rest;
      text = after;
    }
  });
}
