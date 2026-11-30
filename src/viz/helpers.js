import { createRng } from '../utils/helpers.js';

let vizSeenHandler = () => {};
let isBindingViz = false;

export function setVizSeenHandler(handler) {
  vizSeenHandler = handler || (() => {});
}

export function markVizSeen(name) {
  if (!isBindingViz) vizSeenHandler(name);
}

const colorProbe = document.createElement('i');
colorProbe.style.display = 'none';

let cachedPalette = null;
const themeHooks = new Set();

function readCssColor(variableName) {
  if (!colorProbe.isConnected) document.body.appendChild(colorProbe);
  colorProbe.style.color = `var(${variableName})`;
  return getComputedStyle(colorProbe).color;
}

function parseRgb(color) {
  return (color.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
}

export function rgba(color, alpha) {
  const [r, g, b] = parseRgb(color);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function mixColor(colorA, colorB, t) {
  const a = parseRgb(colorA);
  const b = parseRgb(colorB);
  const channels = a.map((val, idx) => Math.round(val + (b[idx] - val) * t));
  return `rgb(${channels.join(',')})`;
}

export function getPalette() {
  if (cachedPalette) return cachedPalette;
  const keys = ['bg', 'bg2', 'ink', 'ink2', 'ink3', 'acc', 'acc2', 'ok', 'ko', 'lo', 'hi'];
  cachedPalette = {};
  keys.forEach(name => {
    cachedPalette[name] = readCssColor(`--${name}`);
  });
  cachedPalette.bg = readCssColor('--surface');
  return cachedPalette;
}

export function onTheme(element, callback) {
  const hook = { element, callback };
  themeHooks.add(hook);
  return () => themeHooks.delete(hook);
}

document.addEventListener('themechange', () => {
  cachedPalette = null;
  for (const hook of [...themeHooks]) {
    if (!hook.element.isConnected) {
      themeHooks.delete(hook);
    } else {
      hook.callback();
    }
  }
});

export function setupCanvas(canvas) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = Math.max(1, width * dpr);
  canvas.height = Math.max(1, height * dpr);

  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

export function watchElement(element, callback) {
  const observer = new ResizeObserver(() => {
    if (element.isConnected) {
      callback();
    } else {
      observer.disconnect();
    }
  });
  observer.observe(element);
  const stopTheme = onTheme(element, callback);
  return () => {
    observer.disconnect();
    stopTheme();
  };
}

export { createRng };

export function gaussianRandom(rng) {
  let u = 0;
  while (u === 0) u = rng();
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function vizHeader(title, hint) {
  return `<div class="viz-head"><h4>${title}</h4><span>${hint}</span></div>`;
}

export function rangeInput(id, label, min, max, step, value) {
  return `<div class="ctrl"><label for="${id}">${label}<output id="${id}-o"></output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></div>`;
}

export function bindRange(root, id, format, onChange) {
  const input = root.querySelector(`#${id}`);
  const output = root.querySelector(`#${id}-o`);
  const update = () => {
    const num = +input.value;
    output.textContent = format(num);
    onChange(num);
  };

  input.addEventListener('input', update);
  isBindingViz = true;
  try {
    update();
  } finally {
    isBindingViz = false;
  }
  return input;
}

export function segmentedControl(name, items, current) {
  const buttons = items
    .map(([value, label]) => `<button type="button" data-v="${value}" aria-pressed="${value === current}">${label}</button>`)
    .join('');
  return `<div class="seg" role="group" data-seg="${name}">${buttons}</div>`;
}

export function bindSegmented(root, name, onSelect) {
  const group = root.querySelector(`[data-seg="${name}"]`);
  group.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    group.querySelectorAll('button').forEach(btn => btn.setAttribute('aria-pressed', btn === button));
    onSelect(button.dataset.v);
  });
}

export function drawAxes(ctx, width, height, pad, xRange, yRange, opts = {}) {
  const palette = getPalette();
  const mapX = x => pad + ((x - xRange[0]) / (xRange[1] - xRange[0])) * (width - 2 * pad);
  const mapY = y => height - pad - ((y - yRange[0]) / (yRange[1] - yRange[0])) * (height - 2 * pad);

  ctx.strokeStyle = rgba(palette.ink3, 0.45);
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (yRange[0] <= 0 && yRange[1] >= 0) {
    ctx.moveTo(pad, mapY(0));
    ctx.lineTo(width - pad, mapY(0));
  }
  if (xRange[0] <= 0 && xRange[1] >= 0) {
    ctx.moveTo(mapX(0), pad);
    ctx.lineTo(mapX(0), height - pad);
  }
  ctx.stroke();

  ctx.fillStyle = palette.ink2;
  ctx.font = '12.5px Inter, system-ui, sans-serif';
  if (opts.xlabel) {
    ctx.textAlign = 'right';
    const yPos = height - pad + 18 > height - 4 ? height - 6 : height - pad + 18;
    ctx.fillText(opts.xlabel, width - pad, yPos);
  }
  if (opts.ylabel) {
    ctx.textAlign = 'left';
    const yPos = pad - 6 < 12 ? 14 : pad - 6;
    ctx.fillText(opts.ylabel, pad + 4, yPos);
  }

  return { X: mapX, Y: mapY };
}
