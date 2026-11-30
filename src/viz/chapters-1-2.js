import {
  getPalette, rgba, onTheme, setupCanvas, watchElement,
  createRng, gaussianRandom, vizHeader, rangeInput, bindRange,
  segmentedControl, bindSegmented, drawAxes, markVizSeen
} from './helpers.js';

function parseRgbChannels(color) {
  return (color.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
}

function lossValue(x, y) {
  return (x * x - 1) ** 2 + 0.6 * (y - 0.5 * x) ** 2 + 0.25 * x;
}

function lossGradient(x, y) {
  return [
    4 * x * (x * x - 1) - 0.6 * (y - 0.5 * x) + 0.25,
    1.2 * (y - 0.5 * x)
  ];
}

function renderLandscape(el, compact) {
  el.innerHTML =
    vizHeader('Descente de gradient sur un paysage de perte', 'Cliquez pour choisir le point de départ') +
    `<div class="stage ${compact ? 'h360' : 'h420'}"><canvas aria-label="Carte de niveaux de la perte et trajectoire de l'optimisation"></canvas></div>
    <div class="ctrls">${rangeInput('lr', 'Pas η', 0.01, 0.6, 0.01, 0.12)}${segmentedControl('meth', [['gd', 'Batch GD'], ['mb', 'Mini-batch'], ['sgd', 'SGD']], 'gd')}<button class="btn" data-a="run">Lancer</button></div>
    <div class="readout"><span>Itération <b data-r="it">0</b></span><span>Perte <b data-r="loss">—</b></span><span>‖∇L̂‖ <b data-r="gn">—</b></span><span data-r="msg"></span></div>`;

  const canvas = el.querySelector('canvas');
  const bounds = { x: [-2, 2], y: [-2, 2] };
  let start = [1.55, -1.2];
  let path = [];
  let method = 'gd';
  let lr = 0.12;
  let timer = null;
  let bgCanvas = null;
  let bgCacheKey = '';

  const readout = key => el.querySelector(`[data-r="${key}"]`);

  function toPixel(x, y, width, height) {
    const px = ((x - bounds.x[0]) / (bounds.x[1] - bounds.x[0])) * width;
    const py = height - ((y - bounds.y[0]) / (bounds.y[1] - bounds.y[0])) * height;
    return [px, py];
  }

  function drawBackground(ctx, width, height) {
    const palette = getPalette();
    const key = `${width}x${height}${palette.acc}${palette.bg}`;
    if (bgCacheKey !== key) {
      const scale = 2;
      const w = Math.ceil(width / scale);
      const h = Math.ceil(height / scale);
      const img = ctx.createImageData(w, h);
      const accentRgb = parseRgbChannels(palette.acc);
      const bgRgb = parseRgbChannels(palette.bg);
      const inkRgb = parseRgbChannels(palette.ink3);
      const values = new Float32Array(w * h);

      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const x = bounds.x[0] + ((i + 0.5) / w) * (bounds.x[1] - bounds.x[0]);
          const y = bounds.y[1] - ((j + 0.5) / h) * (bounds.y[1] - bounds.y[0]);
          values[j * w + i] = Math.log(1 + lossValue(x, y) + 0.3);
        }
      }

      const levelStep = 0.16;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const val = values[j * w + i];
          const band = Math.floor(val / levelStep);
          const t = Math.max(0, Math.min(1, 1 - (band * levelStep) / 2.4));
          let color = bgRgb.map((b, idx) => b + (accentRgb[idx] - b) * t * 0.42);

          const rightBand = i < w - 1 ? Math.floor(values[j * w + i + 1] / levelStep) : band;
          const downBand = j < h - 1 ? Math.floor(values[(j + 1) * w + i] / levelStep) : band;
          if (rightBand !== band || downBand !== band) {
            color = color.map((c, idx) => c + (inkRgb[idx] - c) * 0.22);
          }

          const offset = (j * w + i) * 4;
          img.data[offset] = color[0];
          img.data[offset + 1] = color[1];
          img.data[offset + 2] = color[2];
          img.data[offset + 3] = 255;
        }
      }

      const offscreen = document.createElement('canvas');
      offscreen.width = w;
      offscreen.height = h;
      offscreen.getContext('2d').putImageData(img, 0, 0);
      bgCanvas = offscreen;
      bgCacheKey = key;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(bgCanvas, 0, 0, width, height);
  }

  function draw() {
    if (!canvas.isConnected || canvas.clientWidth < 4) {
      clearInterval(timer);
      return;
    }
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();
    drawBackground(ctx, width, height);

    ctx.fillStyle = palette.ink2;
    ctx.font = '12.5px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    [[-1.03, -0.515, 'minimum global'], [0.968, 0.484, 'minimum local']].forEach(([x, y, label]) => {
      const [px, py] = toPixel(x, y, width, height);
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText(label, px, py + 24);
    });

    if (path.length) {
      ctx.strokeStyle = palette.acc;
      ctx.lineWidth = 2;
      ctx.beginPath();
      path.forEach(([x, y], index) => {
        const [px, py] = toPixel(x, y, width, height);
        if (index === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      ctx.fillStyle = palette.acc;
      path.forEach(([x, y], index) => {
        if (index % 3 && index !== path.length - 1) return;
        const [px, py] = toPixel(x, y, width, height);
        ctx.beginPath();
        ctx.arc(px, py, 2.4, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    const [sx, sy] = toPixel(start[0], start[1], width, height);
    ctx.fillStyle = palette.bg;
    ctx.strokeStyle = palette.acc2;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sx, sy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (path.length) {
      const [x, y] = path[path.length - 1];
      const [px, py] = toPixel(x, y, width, height);
      ctx.fillStyle = palette.acc;
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function run(fromUser) {
    clearInterval(timer);
    if (fromUser) markVizSeen('landscape');

    path = [start.slice()];
    const rng = createRng(7 + Math.floor(Math.random() * 1000));
    const noise = method === 'gd' ? 0 : method === 'mb' ? 0.9 : 3.0;
    let iter = 0;

    timer = setInterval(() => {
      if (!canvas.isConnected) {
        clearInterval(timer);
        return;
      }

      const [x, y] = path[path.length - 1];
      let [gx, gy] = lossGradient(x, y);
      gx += noise * gaussianRandom(rng);
      gy += noise * gaussianRandom(rng);

      const nx = x - lr * gx;
      const ny = y - lr * gy;
      iter++;

      const diverged = !isFinite(nx) || Math.abs(nx) > 6 || Math.abs(ny) > 6;
      path.push([Math.max(-2.2, Math.min(2.2, nx)), Math.max(-2.2, Math.min(2.2, ny))]);

      const lastPoint = path[path.length - 1];
      const grad = lossGradient(...lastPoint);
      const gradNorm = Math.hypot(...grad);

      readout('it').textContent = iter;
      readout('loss').textContent = lossValue(...lastPoint).toFixed(3);
      readout('gn').textContent = gradNorm.toFixed(3);

      if (diverged) {
        readout('msg').textContent = 'Divergence : le pas est trop grand.';
        clearInterval(timer);
      } else if (iter >= 140) {
        clearInterval(timer);
        if (gradNorm < 0.05) {
          readout('msg').textContent = 'Convergé.';
        } else if (method === 'gd') {
          readout('msg').textContent = 'Oscillations ou convergence lente : ajustez η.';
        } else {
          readout('msg').textContent = 'Le bruit stochastique empêche de s\'arrêter exactement au minimum.';
        }
      } else {
        readout('msg').textContent = '';
      }

      draw();
    }, compact ? 45 : 35);
  }

  canvas.addEventListener('click', event => {
    const rect = canvas.getBoundingClientRect();
    start = [
      bounds.x[0] + ((event.clientX - rect.left) / rect.width) * (bounds.x[1] - bounds.x[0]),
      bounds.y[1] - ((event.clientY - rect.top) / rect.height) * (bounds.y[1] - bounds.y[0])
    ];
    run(true);
  });

  bindRange(el, 'lr', v => v.toFixed(2), v => { lr = v; });
  bindSegmented(el, 'meth', v => { method = v; run(true); });
  el.querySelector('[data-a="run"]').addEventListener('click', () => run(true));

  const unwatch = watchElement(canvas, draw);
  const startTimer = setTimeout(run, 400);

  return () => {
    clearTimeout(startTimer);
    clearInterval(timer);
    unwatch();
  };
}

function fitPolynomial(degree, trainSet, valSet) {
  const n = degree + 1;
  const matrix = Array.from({ length: n }, () => new Float64Array(n));
  const rhs = new Float64Array(n);

  for (const [x, y] of trainSet) {
    const powers = [];
    for (let k = 0; k < n; k++) powers.push(x ** k);
    for (let i = 0; i < n; i++) {
      rhs[i] += powers[i] * y;
      for (let j = 0; j < n; j++) {
        matrix[i][j] += powers[i] * powers[j];
      }
    }
  }

  for (let i = 0; i < n; i++) matrix[i][i] += 1e-5;

  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(matrix[k][i]) > Math.abs(matrix[pivot][i])) pivot = k;
    }
    [matrix[i], matrix[pivot]] = [matrix[pivot], matrix[i]];
    [rhs[i], rhs[pivot]] = [rhs[pivot], rhs[i]];

    for (let k = i + 1; k < n; k++) {
      const factor = matrix[k][i] / matrix[i][i];
      for (let j = i; j < n; j++) matrix[k][j] -= factor * matrix[i][j];
      rhs[k] -= factor * rhs[i];
    }
  }

  const weights = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) {
    let sum = rhs[i];
    for (let j = i + 1; j < n; j++) sum -= matrix[i][j] * weights[j];
    weights[i] = sum / matrix[i][i];
  }

  const predict = x => weights.reduce((acc, w, k) => acc + w * x ** k, 0);
  const mse = set => set.reduce((acc, [x, y]) => acc + (predict(x) - y) ** 2, 0) / set.length;

  return { predict, trainErr: mse(trainSet), valErr: mse(valSet) };
}

function renderBiasVariance(el) {
  el.innerHTML =
    vizHeader('Complexité du modèle et généralisation', 'Faites varier le degré du polynôme') +
    `<div class="duo"><div class="stage h240"><canvas aria-label="Données et modèle ajusté"></canvas></div><div class="stage h240"><canvas aria-label="Erreurs d'entraînement et de validation selon la complexité"></canvas></div></div>
    <div class="ctrls">${rangeInput('deg', 'Degré (complexité)', 1, 12, 1, 3)}<button class="btn" data-a="new">Nouveau tirage</button></div>
    <div class="readout"><span>Erreur d'entraînement <b data-r="tr"></b></span><span>Erreur de validation <b data-r="va"></b></span><span data-r="dx"></span></div>`;

  const [fitCanvas, curveCanvas] = el.querySelectorAll('canvas');
  const truth = x => Math.sin(Math.PI * x * 0.9);
  let degree = 3;
  let seed = 3;
  let dataset;

  function generateDataset() {
    const rng = createRng(seed);
    const makePoints = count => Array.from({ length: count }, () => {
      const x = rng() * 2 - 1;
      return [x, truth(x) + 0.28 * gaussianRandom(rng)];
    });
    const train = makePoints(14);
    const val = makePoints(40);
    const fits = [];
    for (let d = 1; d <= 12; d++) {
      fits[d] = fitPolynomial(d, train, val);
    }
    dataset = { train, val, fits };
  }

  function draw() {
    const palette = getPalette();
    const currentFit = dataset.fits[degree];

    const left = setupCanvas(fitCanvas);
    let ax = drawAxes(left.ctx, left.width, left.height, 26, [-1.05, 1.05], [-2, 2], { xlabel: 'x', ylabel: 'y' });

    left.ctx.setLineDash([4, 4]);
    left.ctx.strokeStyle = rgba(palette.ink3, 0.7);
    left.ctx.lineWidth = 1.2;
    left.ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const x = -1 + i / 50;
      if (i === 0) left.ctx.moveTo(ax.X(x), ax.Y(truth(x)));
      else left.ctx.lineTo(ax.X(x), ax.Y(truth(x)));
    }
    left.ctx.stroke();
    left.ctx.setLineDash([]);

    left.ctx.save();
    left.ctx.beginPath();
    left.ctx.rect(0, 0, left.width, left.height);
    left.ctx.clip();
    left.ctx.strokeStyle = palette.acc;
    left.ctx.lineWidth = 2.4;
    left.ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const x = -1.02 + (i / 200) * 2.04;
      const y = Math.max(-3, Math.min(3, currentFit.predict(x)));
      if (i === 0) left.ctx.moveTo(ax.X(x), ax.Y(y));
      else left.ctx.lineTo(ax.X(x), ax.Y(y));
    }
    left.ctx.stroke();
    left.ctx.restore();

    dataset.val.forEach(([x, y]) => {
      left.ctx.strokeStyle = palette.acc2;
      left.ctx.lineWidth = 1.4;
      left.ctx.beginPath();
      left.ctx.arc(ax.X(x), ax.Y(y), 3, 0, Math.PI * 2);
      left.ctx.stroke();
    });

    dataset.train.forEach(([x, y]) => {
      left.ctx.fillStyle = palette.ink;
      left.ctx.beginPath();
      left.ctx.arc(ax.X(x), ax.Y(y), 3.6, 0, Math.PI * 2);
      left.ctx.fill();
    });

    const right = setupCanvas(curveCanvas);
    const logMin = -2.2;
    const logMax = 1.3;
    const toLog = v => Math.max(logMin, Math.min(logMax, Math.log10(Math.max(v, 1e-6))));
    ax = drawAxes(right.ctx, right.width, right.height, 30, [1, 12], [logMin, logMax], {
      xlabel: 'complexité (degré)',
      ylabel: 'erreur (MSE, échelle log)'
    });

    const drawErrorLine = (key, color) => {
      right.ctx.strokeStyle = color;
      right.ctx.lineWidth = 2.2;
      right.ctx.beginPath();
      for (let d = 1; d <= 12; d++) {
        const y = toLog(dataset.fits[d][key]);
        if (d === 1) right.ctx.moveTo(ax.X(d), ax.Y(y));
        else right.ctx.lineTo(ax.X(d), ax.Y(y));
      }
      right.ctx.stroke();

      right.ctx.fillStyle = color;
      for (let d = 1; d <= 12; d++) {
        right.ctx.beginPath();
        right.ctx.arc(ax.X(d), ax.Y(toLog(dataset.fits[d][key])), d === degree ? 4.5 : 2.2, 0, Math.PI * 2);
        right.ctx.fill();
      }
    };

    drawErrorLine('trainErr', palette.ink);
    drawErrorLine('valErr', palette.acc2);

    right.ctx.strokeStyle = rgba(palette.acc, 0.8);
    right.ctx.setLineDash([3, 4]);
    right.ctx.beginPath();
    right.ctx.moveTo(ax.X(degree), 24);
    right.ctx.lineTo(ax.X(degree), right.height - 30);
    right.ctx.stroke();
    right.ctx.setLineDash([]);

    right.ctx.font = '12.5px Inter, system-ui, sans-serif';
    right.ctx.textAlign = 'right';
    right.ctx.fillStyle = palette.acc2;
    right.ctx.fillText('validation', right.width - 32, ax.Y(toLog(dataset.fits[12].valErr)) - 10);
    right.ctx.fillStyle = palette.ink;
    right.ctx.fillText('entraînement', right.width - 32, ax.Y(toLog(dataset.fits[12].trainErr)) + 18);

    el.querySelector('[data-r="tr"]').textContent = currentFit.trainErr.toFixed(3);
    el.querySelector('[data-r="va"]').textContent = currentFit.valErr > 20 ? '> 20' : currentFit.valErr.toFixed(3);

    const bestDegree = dataset.fits.reduce((best, fit, d) => (fit && fit.valErr < dataset.fits[best].valErr ? d : best), 1);
    const diagnosis = el.querySelector('[data-r="dx"]');
    if (degree <= 2) {
      diagnosis.textContent = 'Sous-apprentissage : biais fort, les deux erreurs sont élevées.';
    } else if (degree >= bestDegree + 4) {
      diagnosis.textContent = 'Surapprentissage : variance forte, l\'erreur de validation remonte.';
    } else if (degree === bestDegree) {
      diagnosis.textContent = 'Meilleur compromis sur ce tirage.';
    } else {
      diagnosis.textContent = 'Zone intermédiaire.';
    }
  }

  bindRange(el, 'deg', v => v, v => {
    degree = v;
    if (dataset) draw();
    markVizSeen('biasvar');
  });
  el.querySelector('[data-a="new"]').addEventListener('click', () => {
    seed++;
    generateDataset();
    draw();
  });

  generateDataset();
  return watchElement(fitCanvas, draw);
}

const ACTIVATIONS = {
  sigmoid: {
    name: 'Sigmoïde',
    fn: x => 1 / (1 + Math.exp(-x)),
    deriv: x => {
      const s = 1 / (1 + Math.exp(-x));
      return s * (1 - s);
    },
    caption: 'Dérivée maximale 0,25 en 0 et quasi nulle pour |x| grand : les gradients s\'évanouissent quand on empile les couches.'
  },
  tanh: {
    name: 'tanh',
    fn: Math.tanh,
    deriv: x => 1 - Math.tanh(x) ** 2,
    caption: 'Centrée en 0, dérivée maximale 1 mais elle aussi sature aux extrémités. tanh(a) = 2σ(2a) − 1.'
  },
  relu: {
    name: 'ReLU',
    fn: x => Math.max(0, x),
    deriv: x => (x > 0 ? 1 : 0),
    caption: 'Dérivée 1 pour x > 0 : le gradient ne s\'évanouit pas (l\'une des nouveautés depuis les années 90). Dérivée 0 pour x < 0.'
  },
  leaky: {
    name: 'Leaky ReLU',
    fn: x => Math.max(0.1 * x, x),
    deriv: x => (x > 0 ? 1 : 0.1),
    caption: 'max(0.1x, x) : une petite pente négative garde un gradient non nul pour x < 0.'
  },
  elu: {
    name: 'ELU',
    fn: x => (x >= 0 ? x : Math.exp(x) - 1),
    deriv: x => (x >= 0 ? 1 : Math.exp(x)),
    caption: 'x pour x ≥ 0, α(eˣ − 1) pour x < 0 (ici α = 1) : lisse, sorties négatives bornées.'
  }
};

function renderActivations(el) {
  const actButtons = Object.entries(ACTIVATIONS).map(([key, act]) => [key, act.name]);
  el.innerHTML =
    vizHeader('Fonctions d\'activation et leurs dérivées', 'La dérivée pilote le flux de gradient') +
    `<div class="stage h360"><canvas aria-label="Courbe de l'activation choisie"></canvas></div>
    <div class="ctrls">${segmentedControl('act', actButtons, 'sigmoid')}${segmentedControl('der', [['0', 'Fonction'], ['1', '+ dérivée']], '1')}</div>
    <p class="caption" data-r="cap"></p>`;

  const canvas = el.querySelector('canvas');
  let activeKey = 'sigmoid';
  let showDeriv = true;
  let hoverX = null;

  function draw() {
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();
    const act = ACTIVATIONS[activeKey];
    const ax = drawAxes(ctx, width, height, 28, [-5, 5], [-1.4, 3.2], { xlabel: 'x' });

    const drawCurve = (fn, color, lineWidth, dash = []) => {
      ctx.setLineDash(dash);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      for (let i = 0; i <= 300; i++) {
        const x = -5 + i / 30;
        const y = Math.max(-1.5, Math.min(3.3, fn(x)));
        if (i === 0) ctx.moveTo(ax.X(x), ax.Y(y));
        else ctx.lineTo(ax.X(x), ax.Y(y));
      }
      ctx.stroke();
      ctx.setLineDash([]);
    };

    drawCurve(act.fn, palette.acc, 2.6);
    if (showDeriv) drawCurve(act.deriv, palette.acc2, 2, [6, 5]);

    ctx.font = '13px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.acc;
    ctx.fillText(`${act.name}(x)`, 36, 40);
    if (showDeriv) {
      ctx.fillStyle = palette.acc2;
      ctx.fillText('dérivée', 36, 60);
    }

    if (hoverX !== null) {
      const y = act.fn(hoverX);
      const d = act.deriv(hoverX);
      ctx.fillStyle = palette.ink;
      ctx.beginPath();
      ctx.arc(ax.X(hoverX), ax.Y(Math.min(3.2, y)), 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.textAlign = 'right';
      ctx.fillText(`x = ${hoverX.toFixed(2)}   f = ${y.toFixed(3)}   f′ = ${d.toFixed(3)}`, width - 30, 40);
    }

    el.querySelector('[data-r="cap"]').textContent = act.caption;
  }

  canvas.addEventListener('pointermove', event => {
    const rect = canvas.getBoundingClientRect();
    const rawX = -5 + ((event.clientX - rect.left - 28) / (rect.width - 56)) * 10;
    hoverX = Math.max(-5, Math.min(5, rawX));
    draw();
  });
  canvas.addEventListener('pointerleave', () => {
    hoverX = null;
    draw();
  });
  bindSegmented(el, 'act', v => {
    activeKey = v;
    draw();
    markVizSeen('activations');
  });
  bindSegmented(el, 'der', v => {
    showDeriv = v === '1';
    draw();
  });
  return watchElement(canvas, draw);
}

function renderSeparability(el) {
  el.innerHTML =
    vizHeader('Rendre des points séparables', 'W = [[1, 1], [−1, −1]], b = 0') +
    `<div class="stage h360"><canvas aria-label="Points de deux classes dans l'espace choisi"></canvas></div>
    <div class="ctrls">${segmentedControl('sp', [['x', 'Espace d\'origine x'], ['lin', 'h = Wx + b'], ['relu', 'h = ReLU(Wx + b)']], 'x')}</div>
    <p class="caption" data-r="cap"></p>`;

  const canvas = el.querySelector('canvas');
  const rng = createRng(11);
  const points = [];
  while (points.length < 90) {
    const x1 = rng() * 2 - 1;
    const x2 = rng() * 2 - 1;
    const sum = Math.abs(x1 + x2);
    const cls = x1 * x2 > 0 ? 1 : 0;
    if ((cls && sum > 0.85) || (!cls && sum < 0.55 && Math.abs(x1) > 0.12 && Math.abs(x2) > 0.12)) {
      points.push([x1, x2, cls]);
    }
  }

  const transforms = {
    x: p => [p[0], p[1]],
    lin: p => [p[0] + p[1], -p[0] - p[1]],
    relu: p => [Math.max(0, p[0] + p[1]), Math.max(0, -p[0] - p[1])]
  };

  const captions = {
    x: 'Classe pleine dans les quadrants 1 et 3, classe creuse dans les quadrants 2 et 4 : aucune droite ne sépare les deux (configuration XOR).',
    lin: 'Après une transformation linéaire, les points sont simplement réarrangés (ici sur une droite) : toujours pas séparables.',
    relu: 'Après ReLU, la classe creuse s\'écrase près de l\'origine et la classe pleine part sur les axes : une droite h⁽¹⁾ + h⁽²⁾ = 0,7 les sépare. Dans l\'espace d\'origine, cette droite devient la frontière non linéaire |x⁽¹⁾ + x⁽²⁾| = 0,7.'
  };

  let mode = 'x';
  let fromMode = 'x';
  let animT = 1;
  let rafId = null;

  function draw() {
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();
    const ease = animT < 1 ? animT * animT * (3 - 2 * animT) : 1;
    const ax = drawAxes(ctx, width, height, 34, [-2.1, 2.1], [-2.1, 2.1], {
      xlabel: mode === 'x' ? 'x⁽¹⁾' : 'h⁽¹⁾',
      ylabel: mode === 'x' ? 'x⁽²⁾' : 'h⁽²⁾'
    });

    if (mode === 'relu' && animT >= 1) {
      ctx.strokeStyle = palette.acc;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ax.X(-0.6), ax.Y(1.3));
      ctx.lineTo(ax.X(1.3), ax.Y(-0.6));
      ctx.stroke();
    }

    if (mode === 'x' && fromMode === 'relu') {
      ctx.strokeStyle = rgba(palette.acc, 0.8);
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 1.6;
      [0.7, -0.7].forEach(c => {
        ctx.beginPath();
        ctx.moveTo(ax.X(-1.4), ax.Y(c + 1.4));
        ctx.lineTo(ax.X(1.4), ax.Y(c - 1.4));
        ctx.stroke();
      });
      ctx.setLineDash([]);
    }

    points.forEach(pt => {
      const a = transforms[fromMode](pt);
      const b = transforms[mode](pt);
      const x = a[0] + (b[0] - a[0]) * ease;
      const y = a[1] + (b[1] - a[1]) * ease;
      ctx.beginPath();
      ctx.arc(ax.X(x), ax.Y(y), 5, 0, Math.PI * 2);
      if (pt[2]) {
        ctx.fillStyle = palette.acc2;
        ctx.fill();
      } else {
        ctx.strokeStyle = palette.acc;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });

    el.querySelector('[data-r="cap"]').textContent = captions[mode];
  }

  bindSegmented(el, 'sp', nextMode => {
    fromMode = mode;
    mode = nextMode;
    animT = 0;
    cancelAnimationFrame(rafId);
    markVizSeen('separability');

    const startTime = performance.now();
    const tick = now => {
      animT = Math.min(1, (now - startTime) / 700);
      draw();
      if (animT < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  });

  const unwatch = watchElement(canvas, draw);
  return () => {
    cancelAnimationFrame(rafId);
    unwatch();
  };
}

function renderBackprop(el) {
  const nodes = {
    w0: [40, 40, 'w0'], x0: [40, 100, 'x0'], w1: [40, 170, 'w1'], x1: [40, 230, 'x1'], w2: [40, 295, 'w2'],
    m0: [170, 70, '∗'], m1: [170, 200, '∗'], s1: [280, 135, '+'], s2: [380, 205, '+'],
    n: [470, 205, '∗−1'], e: [555, 205, 'exp'], p: [640, 205, '+1'], o: [725, 205, '1/x']
  };
  const edges = [
    ['w0', 'm0'], ['x0', 'm0'], ['w1', 'm1'], ['x1', 'm1'],
    ['m0', 's1'], ['m1', 's1'], ['s1', 's2'], ['w2', 's2'],
    ['s2', 'n'], ['n', 'e'], ['e', 'p'], ['p', 'o']
  ];
  const forwardVals = { w0: '2.00', x0: '−1.00', w1: '−3.00', x1: '−2.00', w2: '−3.00', m0: '−2.00', m1: '6.00', s1: '4.00', s2: '1.00', n: '−1.00', e: '0.37', p: '1.37', o: '0.73' };
  const gradVals = { o: '1.00', p: '−0.53', e: '−0.53', n: '−0.20', s2: '0.20', s1: '0.20', w2: '0.20', m0: '0.20', m1: '0.20', w0: '−0.20', x0: '0.40', w1: '−0.40', x1: '−0.60' };

  const steps = [
    { f: ['w0', 'x0', 'w1', 'x1', 'w2'], g: [], t: 'Entrées et paramètres : w0 = 2, x0 = −1, w1 = −3, x1 = −2, w2 = −3.' },
    { f: ['m0', 'm1'], g: [], t: 'Passe avant : produits w0·x0 = −2 et w1·x1 = 6.' },
    { f: ['s1', 's2'], g: [], t: 'Sommes : −2 + 6 = 4, puis 4 + w2 = 1.' },
    { f: ['n', 'e', 'p', 'o'], g: [], t: 'Puis ×(−1) → −1, exp → 0,37, +1 → 1,37, 1/x → 0,73 = f(x, w).' },
    { f: [], g: ['o'], t: 'Passe arrière : on part de ∂f/∂f = 1.' },
    { f: [], g: ['p'], t: 'Nœud 1/x : gradient local −1/x² = −1/1,37² ; × gradient amont 1 → −0,53.' },
    { f: [], g: ['e'], t: 'Nœud +1 : gradient local 1, le gradient passe tel quel → −0,53.' },
    { f: [], g: ['n'], t: 'Nœud exp : gradient local eˣ = e⁻¹ ; e⁻¹ × (−0,53) = −0,20.' },
    { f: [], g: ['s2'], t: 'Nœud ×(−1) : gradient local −1 → 0,20.' },
    { f: [], g: ['s1', 'w2'], t: 'Nœud + : il distribue le gradient amont à toutes ses entrées → 0,20 vers la somme et vers w2.' },
    { f: [], g: ['m0', 'm1'], t: 'Second nœud + : encore 0,20 vers chaque produit.' },
    { f: [], g: ['w0', 'x0', 'w1', 'x1'], t: 'Nœuds × : le gradient local est « l\'autre entrée ». ∂/∂w0 = x0·0,2 = −0,20 ; ∂/∂x0 = w0·0,2 = 0,40 ; ∂/∂w1 = x1·0,2 = −0,40 ; ∂/∂x1 = w1·0,2 = −0,60.' }
  ];

  el.innerHTML =
    vizHeader('Graphe de calcul : sigmoïde de deux entrées', 'Vert : valeurs (avant) · rouge : gradients (arrière)') +
    `<div class="stage h360" style="min-height:330px"><svg viewBox="0 0 770 330" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Graphe de calcul de f(x,w)"></svg></div>
    <div class="ctrls"><button class="btn" data-a="prev">Précédent</button><button class="btn primary" data-a="next">Étape suivante</button><button class="btn ghost" data-a="reset">Recommencer</button><span class="chip" data-r="n"></span></div>
    <p class="caption" data-r="t"></p>`;

  const svg = el.querySelector('svg');
  let stepIndex = 0;

  function draw() {
    const palette = getPalette();
    const visibleForward = new Set();
    const visibleGrad = new Set();
    steps.slice(0, stepIndex + 1).forEach(step => {
      step.f.forEach(id => visibleForward.add(id));
      step.g.forEach(id => visibleGrad.add(id));
    });

    const currentNodes = new Set([...steps[stepIndex].f, ...steps[stepIndex].g]);
    let markup = '';

    edges.forEach(([from, to]) => {
      const [x1, y1] = nodes[from];
      const [x2, y2] = nodes[to];
      markup += `<line x1="${x1 + 18}" y1="${y1}" x2="${x2 - 18}" y2="${y2}" stroke="${rgba(palette.ink3, 0.7)}" stroke-width="1.5"/>`;
    });

    Object.entries(nodes).forEach(([id, [x, y, label]]) => {
      const isInput = id.length === 2 && /[wx]/.test(id[0]);
      const ringColor = currentNodes.has(id) ? palette.acc : rgba(palette.ink3, 0.5);

      if (isInput) {
        const subLabel = label.replace(/(\d)/, '<tspan baseline-shift="sub" font-size="11">$1</tspan>');
        markup += `<text x="${x}" y="${y + 5}" text-anchor="middle" font-family="STIX Two Text, serif" font-style="italic" font-size="17" fill="${palette.ink}">${subLabel}</text>`;
      } else {
        const strokeWidth = currentNodes.has(id) ? 2.5 : 1.4;
        markup += `<circle cx="${x}" cy="${y}" r="18" fill="${palette.bg}" stroke="${ringColor}" stroke-width="${strokeWidth}"/>`;
        markup += `<text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="12.5" font-weight="600" fill="${palette.ink}" font-family="Inter, system-ui, sans-serif">${label}</text>`;
      }

      const labelX = x + (isInput ? 40 : 34);
      if (visibleForward.has(id)) {
        markup += `<text x="${labelX}" y="${y - 10}" font-size="13" font-weight="600" fill="${palette.ok}" font-family="Inter, system-ui, sans-serif" text-anchor="middle">${forwardVals[id]}</text>`;
      }
      if (visibleGrad.has(id)) {
        markup += `<text x="${labelX}" y="${y + 22}" font-size="13" font-weight="600" fill="${palette.ko}" font-family="Inter, system-ui, sans-serif" text-anchor="middle">${gradVals[id]}</text>`;
      }
    });

    svg.innerHTML = markup;
    el.querySelector('[data-r="t"]').textContent = steps[stepIndex].t;
    el.querySelector('[data-r="n"]').textContent = `Étape ${stepIndex + 1} / ${steps.length}`;
    el.querySelector('[data-a="prev"]').disabled = stepIndex === 0;
    el.querySelector('[data-a="next"]').disabled = stepIndex === steps.length - 1;
  }

  el.querySelector('[data-a="next"]').onclick = () => {
    stepIndex = Math.min(steps.length - 1, stepIndex + 1);
    draw();
    if (stepIndex === steps.length - 1) markVizSeen('backprop');
  };
  el.querySelector('[data-a="prev"]').onclick = () => {
    stepIndex = Math.max(0, stepIndex - 1);
    draw();
  };
  el.querySelector('[data-a="reset"]').onclick = () => {
    stepIndex = 0;
    draw();
  };

  draw();
  return onTheme(el, draw);
}

function renderConvolution(el) {
  const inputGrid = [
    [3, 3, 3, 0, 0, 0],
    [3, 3, 3, 0, 0, 0],
    [3, 3, 3, 0, 0, 0],
    [3, 3, 3, 1, 1, 1],
    [3, 3, 3, 1, 1, 1],
    [3, 3, 3, 1, 1, 1]
  ];
  const filters = {
    v: { name: 'Bord vertical', k: [[1, 0, -1], [1, 0, -1], [1, 0, -1]] },
    h: { name: 'Bord horizontal', k: [[1, 1, 1], [0, 0, 0], [-1, -1, -1]] },
    s: { name: 'Netteté', k: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] },
    id: { name: 'Identité', k: [[0, 0, 0], [0, 1, 0], [0, 0, 0]] }
  };

  const filterButtons = Object.entries(filters).map(([k, v]) => [k, v.name]);
  el.innerHTML =
    vizHeader('Faire glisser un filtre 3×3', 'Entrée 6×6 · F = 3') +
    `<div class="well conv-grid" data-r="g"></div>
    <div class="ctrls">${segmentedControl('flt', filterButtons, 'v')}${segmentedControl('pad', [['0', 'P = 0'], ['1', 'P = 1'], ['2', 'P = 2']], '0')}${segmentedControl('str', [['1', 'S = 1'], ['2', 'S = 2']], '1')}</div>
    <div class="ctrls"><button class="btn" data-a="prev">Position précédente</button><button class="btn primary" data-a="next">Position suivante</button><button class="btn" data-a="play">Lecture</button></div>
    <div class="readout"><span data-r="calc"></span></div><div class="readout"><span data-r="size"></span></div>`;

  let filterKey = 'v';
  let padding = 0;
  let stride = 1;
  let pos = 0;
  let timer = null;

  function geometry() {
    const inputSize = 6;
    const paddedSize = inputSize + 2 * padding;
    const outputSize = Math.floor((inputSize - 3 + 2 * padding) / stride) + 1;
    const exact = (inputSize - 3 + 2 * padding) % stride === 0;
    return { paddedSize, outputSize, exact };
  }

  function inputAt(row, col) {
    const r = row - padding;
    const c = col - padding;
    if (r < 0 || c < 0 || r >= 6 || c >= 6) return null;
    return inputGrid[r][c];
  }

  function outputAt(outRow, outCol) {
    let sum = 0;
    const kernel = filters[filterKey].k;
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) {
        sum += kernel[a][b] * (inputAt(outRow * stride + a, outCol * stride + b) || 0);
      }
    }
    return sum;
  }

  function draw() {
    const { paddedSize, outputSize, exact } = geometry();
    const total = outputSize * outputSize;
    pos = Math.min(pos, total - 1);

    const outRow = Math.floor(pos / outputSize);
    const outCol = pos % outputSize;
    const kernel = filters[filterKey].k;
    const cell = (val, cls) => `<div class="cell ${cls}">${val === null ? 0 : val}</div>`;

    let inputHtml = `<div><div class="small muted" style="margin-bottom:6px">Entrée${padding ? ' avec padding' : ''}</div><div class="grid-cells" style="grid-template-columns:repeat(${paddedSize},minmax(0,1fr))">`;
    for (let i = 0; i < paddedSize; i++) {
      for (let j = 0; j < paddedSize; j++) {
        const inWindow = i >= outRow * stride && i < outRow * stride + 3 && j >= outCol * stride && j < outCol * stride + 3;
        const val = inputAt(i, j);
        inputHtml += cell(val, (val === null ? 'pad ' : '') + (inWindow ? 'win' : ''));
      }
    }
    inputHtml += '</div></div>';

    const kernelHtml = `<div><div class="small muted" style="margin-bottom:6px">Filtre h</div><div class="grid-cells" style="grid-template-columns:repeat(3,minmax(0,1fr))">${kernel.flat().map(v => cell(v, 'out')).join('')}</div></div>`;

    let outputHtml = `<div><div class="small muted" style="margin-bottom:6px">Sortie ${outputSize}×${outputSize}</div><div class="grid-cells" style="grid-template-columns:repeat(${outputSize},minmax(0,1fr))">`;
    for (let i = 0; i < outputSize; i++) {
      for (let j = 0; j < outputSize; j++) {
        const idx = i * outputSize + j;
        outputHtml += idx <= pos
          ? cell(outputAt(i, j), idx === pos ? 'cur' : 'out')
          : '<div class="cell out" style="opacity:.35"></div>';
      }
    }
    outputHtml += '</div></div>';

    el.querySelector('[data-r="g"]').innerHTML = inputHtml + kernelHtml + outputHtml;

    const terms = [];
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) {
        const kv = kernel[a][b];
        if (kv) terms.push(`${kv}·${inputAt(outRow * stride + a, outCol * stride + b) || 0}`);
      }
    }
    el.querySelector('[data-r="calc"]').innerHTML = `Sortie(${outRow + 1}, ${outCol + 1}) = ${terms.join(' + ').replace(/\+ -/g, '− ')} = <b>${outputAt(outRow, outCol)}</b>`;

    const exactText = exact ? '' : ` → ne tombe pas juste : la dernière colonne n'est pas couverte (arrondi à ${outputSize}).`;
    const sameText = padding === 1 && stride === 1 ? ' Résolution conservée (same padding).' : '';
    el.querySelector('[data-r="size"]').innerHTML = `W₂ = (W₁ − F + 2P)/S + 1 = (6 − 3 + ${2 * padding})/${stride} + 1 = <b>${((3 + 2 * padding) / stride + 1).toFixed(exact ? 0 : 1)}</b>${exactText}${sameText}`;
  }

  function stopPlayback() {
    clearInterval(timer);
    timer = null;
    el.querySelector('[data-a="play"]').textContent = 'Lecture';
  }

  el.querySelector('[data-a="next"]').onclick = () => {
    stopPlayback();
    const total = geometry().outputSize ** 2;
    pos = (pos + 1) % total;
    draw();
    markVizSeen('conv');
  };
  el.querySelector('[data-a="prev"]').onclick = () => {
    stopPlayback();
    const total = geometry().outputSize ** 2;
    pos = (pos - 1 + total) % total;
    draw();
  };
  el.querySelector('[data-a="play"]').onclick = event => {
    if (timer) {
      stopPlayback();
      return;
    }
    event.target.textContent = 'Pause';
    markVizSeen('conv');
    timer = setInterval(() => {
      if (!el.isConnected) return stopPlayback();
      const total = geometry().outputSize ** 2;
      pos = (pos + 1) % total;
      draw();
    }, 650);
  };

  bindSegmented(el, 'flt', v => { filterKey = v; draw(); });
  bindSegmented(el, 'pad', v => { padding = +v; pos = 0; draw(); });
  bindSegmented(el, 'str', v => { stride = +v; pos = 0; draw(); });
  draw();
  return stopPlayback;
}

function renderPooling(el) {
  const matrix = [
    [1, 1, 2, 4],
    [5, 6, 7, 8],
    [3, 2, 1, 0],
    [1, 2, 3, 4]
  ];

  el.innerHTML =
    vizHeader('Max pooling 2×2, stride 2', 'Survolez ou touchez une sortie') +
    `<div class="well" style="padding:18px;display:flex;gap:28px;align-items:center;justify-content:center;flex-wrap:wrap"><div class="grid-cells" style="grid-template-columns:repeat(4,46px)" data-r="in"></div><div class="small muted">→</div><div class="grid-cells" style="grid-template-columns:repeat(2,52px)" data-r="out"></div></div>
    <div class="ctrls">${segmentedControl('pm', [['max', 'Max'], ['avg', 'Moyenne']], 'max')}</div>
    <p class="caption">Aucun paramètre à apprendre : la couche réduit la résolution d'un facteur 2 et garde, pour le max, la réponse la plus forte de chaque fenêtre.</p>`;

  let mode = 'max';
  let highlightIndex = -1;

  function draw() {
    const outputs = [];
    for (let a = 0; a < 2; a++) {
      for (let b = 0; b < 2; b++) {
        const windowVals = [matrix[2 * a][2 * b], matrix[2 * a][2 * b + 1], matrix[2 * a + 1][2 * b], matrix[2 * a + 1][2 * b + 1]];
        outputs.push(mode === 'max' ? Math.max(...windowVals) : windowVals.reduce((s, x) => s + x, 0) / 4);
      }
    }

    el.querySelector('[data-r="in"]').innerHTML = matrix.flat().map((val, idx) => {
      const row = Math.floor(idx / 4);
      const col = idx % 4;
      const quadrant = Math.floor(row / 2) * 2 + Math.floor(col / 2);
      return `<div class="cell ${quadrant === highlightIndex ? 'win' : ''}">${val}</div>`;
    }).join('');

    el.querySelector('[data-r="out"]').innerHTML = outputs.map((val, idx) => {
      const formatted = Number.isInteger(val) ? val : val.toFixed(2);
      return `<div class="cell ${idx === highlightIndex ? 'cur' : 'out'}" data-i="${idx}" tabindex="0" style="cursor:pointer">${formatted}</div>`;
    }).join('');
  }

  const outBox = el.querySelector('[data-r="out"]');
  outBox.addEventListener('pointerover', event => {
    const cell = event.target.closest('[data-i]');
    if (cell) {
      highlightIndex = +cell.dataset.i;
      draw();
      markVizSeen('pool');
    }
  });
  outBox.addEventListener('focusin', event => {
    const cell = event.target.closest('[data-i]');
    if (cell) {
      highlightIndex = +cell.dataset.i;
      draw();
    }
  });

  bindSegmented(el, 'pm', v => { mode = v; draw(); });
  draw();
}

function renderDropout(el) {
  el.innerHTML =
    vizHeader('Dropout', 'Chaque unité cachée est omise avec probabilité p') +
    `<div class="stage h240" style="min-height:260px"><svg viewBox="0 0 600 260" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Réseau avec unités désactivées"></svg></div>
    <div class="ctrls">${rangeInput('pd', 'Probabilité p', 0, 0.9, 0.05, 0.5)}${segmentedControl('ph', [['train', 'Entraînement'], ['test', 'Test']], 'train')}<button class="btn" data-a="new">Nouvel exemple</button></div>
    <div class="readout"><span>Unités actives <b data-r="act"></b></span><span>Sous-réseaux possibles 2<sup>H</sup> avec H = 12 : <b>4096</b></span></div>`;

  const svg = el.querySelector('svg');
  const layerSizes = [4, 6, 6, 2];
  const positions = layerSizes.map((count, layerIdx) =>
    Array.from({ length: count }, (_, i) => [80 + layerIdx * 146, 130 + (i - (count - 1) / 2) * 38])
  );

  let dropProb = 0.5;
  let phase = 'train';
  let mask = [];

  function sampleMask() {
    mask = layerSizes.map((count, layerIdx) =>
      Array.from({ length: count }, () => (layerIdx === 0 || layerIdx === 3 ? true : Math.random() >= dropProb))
    );
  }

  function draw() {
    const palette = getPalette();
    const isActive = (layerIdx, nodeIdx) => phase === 'test' || mask[layerIdx][nodeIdx];
    let markup = '';

    for (let l = 0; l < 3; l++) {
      positions[l].forEach((a, i) => {
        positions[l + 1].forEach((b, j) => {
          const live = isActive(l, i) && isActive(l + 1, j);
          const stroke = live ? rgba(palette.acc, 0.55) : rgba(palette.ink3, 0.15);
          markup += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${stroke}" stroke-width="${live ? 1.4 : 1}"/>`;
        });
      });
    }

    positions.forEach((col, l) => {
      col.forEach(([x, y], i) => {
        const live = isActive(l, i);
        const stroke = live ? palette.acc : rgba(palette.ink3, 0.5);
        markup += `<circle cx="${x}" cy="${y}" r="13" fill="${live ? palette.bg : 'none'}" stroke="${stroke}" stroke-width="${live ? 2.2 : 1.4}" ${live ? '' : 'stroke-dasharray="3 3"'}/>`;
        if (!live) {
          markup += `<path d="M${x - 6} ${y - 6}L${x + 6} ${y + 6}M${x + 6} ${y - 6}L${x - 6} ${y + 6}" stroke="${rgba(palette.ink3, 0.7)}" stroke-width="1.6"/>`;
        }
      });
    });

    svg.innerHTML = markup;
    const hiddenUnits = mask[1].concat(mask[2]);
    el.querySelector('[data-r="act"]').textContent = phase === 'test'
      ? '12 / 12 (toutes, au test)'
      : `${hiddenUnits.filter(Boolean).length} / 12`;
  }

  bindRange(el, 'pd', v => v.toFixed(2), v => {
    dropProb = v;
    sampleMask();
    draw();
    markVizSeen('dropout');
  });
  bindSegmented(el, 'ph', v => { phase = v; draw(); });
  el.querySelector('[data-a="new"]').onclick = () => { sampleMask(); draw(); };
  return onTheme(el, draw);
}

export const VIZ_CHAPTERS_1_2 = {
  landscape: renderLandscape,
  biasvar: renderBiasVariance,
  activations: renderActivations,
  separability: renderSeparability,
  backprop: renderBackprop,
  conv: renderConvolution,
  pool: renderPooling,
  dropout: renderDropout
};
