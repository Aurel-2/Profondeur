const SYMBOLS = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', epsilon: 'ϵ', eta: 'η',
  theta: 'θ', lambda: 'λ', mu: 'μ', nu: 'ν', pi: 'π', sigma: 'σ', Sigma: 'Σ',
  phi: 'ϕ', psi: 'ψ', ell: 'ℓ', nabla: '∇', partial: '∂', in: '∈', sim: '∼',
  to: '→', gets: '←', approx: '≈', cdot: '·', times: '×', odot: '⊙', otimes: '⊗',
  star: '⋆', infty: '∞', dots: '…', cdots: '⋯', vdots: '⋮', le: '≤', ge: '≥',
  neq: '≠', top: '⊤', lbrace: '{', rbrace: '}', vert: '|', Vert: '‖', quad: ' ',
  prime: '′', ast: '∗', circ: '∘', mapsto: '↦', Rightarrow: '⇒', sqcup: '⊔',
  emptyset: '∅', forall: '∀', R: 'ℝ', N: '𝒩', E: '𝔼', pm: '±', lt: '<', gt: '>'
};

const OPERATORS = [
  'log', 'exp', 'tanh', 'softmax', 'max', 'min', 'arg', 'sin', 'cos', 'ReLU',
  'Attention', 'Concat', 'MultiHead', 'ceil', 'KL', 'TV', 'JS', 'sign', 'argmax', 'argmin'
];

const RELATIONS = '=+−←→≈<>≤≥∼∈⇒×·';
const GREEK_ITALIC = 'αβγδϵηθλμνπσϕψ';

function escapeMathChar(ch) {
  if (ch === '<') return '&lt;';
  if (ch === '>') return '&gt;';
  if (ch === '&') return '&amp;';
  return ch;
}

function applyAccent(innerHtml, mark) {
  const plainText = innerHtml.replace(/<[^>]+>/g, '');
  if (plainText.length === 1) {
    return innerHtml.replace(plainText, plainText + mark);
  }
  return `<span class="acc" style="text-decoration:overline">${innerHtml}</span>`;
}

export function texToHtml(source) {
  let cursor = 0;

  function skipSpaces() {
    while (cursor < source.length && source[cursor] === ' ') {
      cursor++;
    }
  }

  function readGroup() {
    skipSpaces();
    if (source[cursor] === '{') {
      cursor++;
      const inner = readSequence('}');
      cursor++;
      return inner;
    }
    return readAtom();
  }

  function readTextBraced() {
    skipSpaces();
    cursor++;
    let text = '';
    while (cursor < source.length && source[cursor] !== '}') {
      text += source[cursor++];
    }
    cursor++;
    return text;
  }

  function readVariable() {
    cursor++;
    let depth = 0;
    let end = cursor;
    let barIndex = -1;

    while (end < source.length) {
      if (source[end] === '[') depth++;
      else if (source[end] === ']') {
        if (depth === 0) break;
        depth--;
      } else if (source[end] === '|' && depth === 0) {
        barIndex = end;
      }
      end++;
    }

    const display = source.slice(cursor, barIndex > -1 ? barIndex : end);
    const key = barIndex > -1 ? source.slice(barIndex + 1, end).trim() : display;
    cursor = end + 1;

    return `<span class="var" data-k="${key}" tabindex="0">${texToHtml(display)}</span>`;
  }

  function readCommand() {
    cursor++;
    let name = '';
    while (cursor < source.length && /[A-Za-z]/.test(source[cursor])) {
      name += source[cursor++];
    }

    if (!name) {
      const ch = source[cursor++];
      if (ch === ';' || ch === ',') return '<span style="margin-right:.25em"></span>';
      if (ch === '|') return '‖';
      return ch;
    }

    switch (name) {
      case 'frac': {
        const num = readGroup();
        const den = readGroup();
        return `<span class="fr"><span class="nu">${num}</span><span class="de">${den}</span></span>`;
      }
      case 'sqrt':
        return `<span class="sq"><span class="rad">√</span><span class="sqc">${readGroup()}</span></span>`;
      case 'hat':
        return applyAccent(readGroup(), '̂');
      case 'tilde':
        return applyAccent(readGroup(), '̃');
      case 'bar':
        return applyAccent(readGroup(), '̄');
      case 'b':
        return `<span class="b">${readGroup()}</span>`;
      case 'bi':
        return `<span class="bi">${readGroup()}</span>`;
      case 't':
        return `<span class="up">${readTextBraced()}</span>`;
      case 'text':
        return `<span class="up txt">${readTextBraced()}</span>`;
      case 'sum':
        return '<span class="bigop"><!--T--><span class="bs">∑</span><!--B--></span>';
      case 'prod':
        return '<span class="bigop"><!--T--><span class="bs">∏</span><!--B--></span>';
      case 'int':
        return '<span class="up" style="font-size:1.35em">∫</span>';
      case 'left':
      case 'right': {
        const bracket = source[cursor++];
        return `<span class="bp">${bracket === '.' ? '' : bracket}</span>`;
      }
      case 'pmat': {
        const top = readGroup();
        const bottom = readGroup();
        return `<span class="bp">(</span><span class="pm"><span>${top}</span><span>${bottom}</span></span><span class="bp">)</span>`;
      }
      default:
        break;
    }

    if (OPERATORS.includes(name)) {
      return `<span class="up mp">${name}</span>`;
    }

    if (SYMBOLS[name] !== undefined) {
      const symbol = SYMBOLS[name];
      if (RELATIONS.includes(symbol)) return `<span class="mo">${escapeMathChar(symbol)}</span>`;
      if (GREEK_ITALIC.includes(symbol)) return `<i>${symbol}</i>`;
      return `<span class="up">${symbol}</span>`;
    }

    return `<span class="up">${name}</span>`;
  }

  function readAtom() {
    const ch = source[cursor];
    if (ch === '{') {
      cursor++;
      const inner = readSequence('}');
      cursor++;
      return inner;
    }
    if (ch === '[') return readVariable();
    if (ch === '\\') return readCommand();

    cursor++;
    if (ch === '-') return '<span class="mo">−</span>';
    if (RELATIONS.includes(ch)) return `<span class="mo">${escapeMathChar(ch)}</span>`;
    if (ch === ',') return '<span class="up" style="margin-right:.2em">,</span>';
    if (/[A-Za-z]/.test(ch)) return `<i>${ch}</i>`;
    if (ch === '~') return '<span style="margin-right:.3em"></span>';
    return `<span class="up">${ch === "'" ? '′' : escapeMathChar(ch)}</span>`;
  }

  function applyScripts(out) {
    let sub = null;
    let sup = null;
    while (source[cursor] === '_' || source[cursor] === '^') {
      const kind = source[cursor++];
      const group = readGroup();
      if (kind === '_') sub = group;
      else sup = group;
      skipSpaces();
    }

    let prev = out.pop() || '';
    if (prev.startsWith('<span class="bigop">')) {
      prev = prev
        .replace('<!--T-->', sup ? `<span class="lim">${sup}</span>` : '')
        .replace('<!--B-->', sub ? `<span class="lim">${sub}</span>` : '');
      out.push(prev);
    } else if (sub && sup) {
      out.push(`${prev}<span class="sx"><span>${sup}</span><span>${sub}</span></span>`);
    } else if (sup) {
      out.push(`${prev}<span class="sup1">${sup}</span>`);
    } else {
      out.push(`${prev}<span class="sub1">${sub}</span>`);
    }
  }

  function readSequence(stopChar) {
    const out = [];
    while (cursor < source.length && source[cursor] !== stopChar) {
      if (source[cursor] === ' ') {
        cursor++;
        continue;
      }
      if (source[cursor] === '_' || source[cursor] === '^') {
        applyScripts(out);
        continue;
      }
      out.push(readAtom());
    }
    return out.join('');
  }

  return readSequence(undefined);
}

export function mathHtml(tex) {
  return `<span class="m">${texToHtml(tex)}</span>`;
}

export function inlineMath(html) {
  return html.replace(/\$([^$]+)\$/g, (_, tex) => `<span class="m m-inline">${texToHtml(tex)}</span>`);
}
