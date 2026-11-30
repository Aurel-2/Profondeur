import {
  getPalette, rgba, mixColor, onTheme, setupCanvas, watchElement,
  createRng, gaussianRandom, vizHeader, rangeInput, bindRange,
  segmentedControl, bindSegmented, drawAxes, markVizSeen
} from './helpers.js';
import { escapeHtml } from '../utils/helpers.js';

function normalPdf(x, mean, std) {
  return Math.exp(-0.5 * ((x - mean) / std) ** 2) / (std * Math.sqrt(2 * Math.PI));
}

function renderKl(el) {
  el.innerHTML =
    vizHeader('Rapprocher q(z|x) de 𝒩(0, 1)', 'Réglez μ et σ prédits par l\'encodeur') +
    `<div class="stage h240" style="min-height:260px"><canvas aria-label="Deux densités gaussiennes"></canvas></div>
    <div class="ctrls">${rangeInput('km', 'μ', -3, 3, 0.05, 1.6)}${rangeInput('ks', 'σ', 0.2, 2.5, 0.05, 0.5)}</div>
    <div class="readout"><span>KL(q ‖ 𝒩(0,1)) <b data-r="kl"></b></span><span>Terme du cours ½(1 + log σ² − μ² − σ²) <b data-r="t"></b></span></div>
    <p class="caption">Le terme du cours vaut exactement −KL : il est maximal (0) quand μ = 0 et σ = 1. Le terme −μ² ramène les codes vers l'origine, les termes en σ empêchent l'encodeur de rendre σ minuscule (ce qui reviendrait à un autoencodeur classique).</p>`;

  const canvas = el.querySelector('canvas');
  let mu = 1.6;
  let sigma = 0.5;

  function draw() {
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();
    const ax = drawAxes(ctx, width, height, 26, [-5, 5], [0, 1.05], { xlabel: 'z' });

    const drawDensity = (mean, std, strokeColor, fillColor) => {
      ctx.beginPath();
      for (let i = 0; i <= 300; i++) {
        const x = -5 + i / 30;
        const y = Math.min(1.05, normalPdf(x, mean, std));
        if (i === 0) ctx.moveTo(ax.X(x), ax.Y(y));
        else ctx.lineTo(ax.X(x), ax.Y(y));
      }
      if (fillColor) {
        ctx.lineTo(ax.X(5), ax.Y(0));
        ctx.lineTo(ax.X(-5), ax.Y(0));
        ctx.fillStyle = fillColor;
        ctx.fill();
      } else {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
    };

    drawDensity(0, 1, null, rgba(palette.ink3, 0.22));
    drawDensity(0, 1, palette.ink2, null);
    drawDensity(mu, sigma, palette.acc, null);

    ctx.font = '12.5px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.ink2;
    ctx.fillText('𝒩(0, 1)', 32, 26);
    ctx.fillStyle = palette.acc;
    ctx.fillText('q(z|x) = 𝒩(μ, σ²)', 32, 44);

    const kl = Math.log(1 / sigma) + (sigma * sigma + mu * mu - 1) / 2;
    el.querySelector('[data-r="kl"]').textContent = kl.toFixed(3);
    el.querySelector('[data-r="t"]').textContent = (-kl).toFixed(3);
  }

  bindRange(el, 'km', v => v.toFixed(2), v => { mu = v; draw(); markVizSeen('kl'); });
  bindRange(el, 'ks', v => v.toFixed(2), v => { sigma = v; draw(); });
  return watchElement(canvas, draw);
}

function renderLatent(el) {
  el.innerHTML =
    vizHeader('Espace latent : autoencodeur ou VAE ?', 'Interpolez entre deux codes') +
    `<div class="stage h360"><canvas aria-label="Nuage de codes latents par classe"></canvas></div>
    <div class="ctrls">${segmentedControl('lm', [['ae', 'Autoencodeur'], ['vae', 'VAE']], 'ae')}${rangeInput('la', 'α', 0, 1, 0.01, 0.5)}<button class="btn" data-a="eps">Tirer ε (reparamétrisation)</button></div>
    <div class="readout"><span>z = αE(x₁) + (1 − α)E(x₂)</span><span>Densité locale <b data-r="d"></b></span><span data-r="m"></span></div>`;

  const canvas = el.querySelector('canvas');
  const rng = createRng(5);
  const rawClusters = [];
  for (let c = 0; c < 4; c++) {
    for (let k = 0; k < 40; k++) {
      rawClusters.push([c, gaussianRandom(rng), gaussianRandom(rng)]);
    }
  }

  const aeParams = [[-2.6, 1.9, 0.35, 0.9, 0.6], [2.4, 2.3, 0.5, 0.3, -0.3], [2.2, -2.1, 0.25, 0.8, 0.2], [-2.2, -2.4, 0.7, 0.25, 0]];
  const vaeParams = [[-0.75, 0.55, 0.55, 0.5, 0], [0.8, 0.6, 0.5, 0.55, 0], [0.7, -0.7, 0.55, 0.5, 0], [-0.7, -0.65, 0.5, 0.55, 0]];
  const indexA = 3;
  const indexB = 85;

  let mode = 'ae';
  let alpha = 0.5;
  let reparamSamples = [];

  function projectPoint(params, [cls, g1, g2]) {
    const [mx, my, sx, sy, rot] = params[cls];
    const x = g1 * sx;
    const y = g2 * sy;
    return [
      mx + x * Math.cos(rot) - y * Math.sin(rot),
      my + x * Math.sin(rot) + y * Math.cos(rot)
    ];
  }

  function getPoints() {
    const params = mode === 'ae' ? aeParams : vaeParams;
    return rawClusters.map(item => projectPoint(params, item));
  }

  function localDensity(point, allPoints) {
    const bandwidth = mode === 'ae' ? 0.55 : 0.3;
    return allPoints.reduce((acc, [x, y]) => {
      const distSq = (x - point[0]) ** 2 + (y - point[1]) ** 2;
      return acc + Math.exp(-distSq / (2 * bandwidth * bandwidth));
    }, 0);
  }

  function draw() {
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();
    const points = getPoints();
    const range = 3.6;
    const scale = (Math.min(width, height) / (2 * range)) * 0.95;
    const mapX = x => width / 2 + x * scale;
    const mapY = y => height / 2 - y * scale;

    ctx.strokeStyle = rgba(palette.ink3, 0.35);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.stroke();

    if (mode === 'vae') {
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = rgba(palette.ink2, 0.6);
      [1, 2].forEach(k => {
        ctx.beginPath();
        ctx.arc(mapX(0), mapY(0), k * scale, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);
      ctx.fillStyle = palette.ink2;
      ctx.font = '12px Inter, system-ui, sans-serif';
      ctx.fillText('1σ, 2σ de 𝒩(0, I)', mapX(0) + 6, mapY(2) - 6);
    }

    const colors = [palette.acc, palette.acc2, palette.ink, palette.ok];
    points.forEach(([x, y], idx) => {
      ctx.fillStyle = rgba(colors[rawClusters[idx][0]], 0.7);
      ctx.beginPath();
      ctx.arc(mapX(x), mapY(y), 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.font = '12.5px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    const labels = ['« 0 »', '« 1 »', '« 7 »', '« 8 »'];
    const centers = mode === 'ae' ? aeParams : vaeParams;
    centers.forEach(([mx, my], idx) => {
      ctx.fillStyle = colors[idx];
      ctx.fillText(labels[idx], mapX(mx), mapY(my) - (mode === 'ae' ? 54 : 34));
    });

    const z1 = points[indexA];
    const z2 = points[indexB];
    const z = [alpha * z1[0] + (1 - alpha) * z2[0], alpha * z1[1] + (1 - alpha) * z2[1]];

    ctx.strokeStyle = palette.ink2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(mapX(z1[0]), mapY(z1[1]));
    ctx.lineTo(mapX(z2[0]), mapY(z2[1]));
    ctx.stroke();
    ctx.setLineDash([]);

    [[z1, 'E(x₁)'], [z2, 'E(x₂)']].forEach(([pt, text]) => {
      ctx.fillStyle = palette.ink;
      ctx.beginPath();
      ctx.arc(mapX(pt[0]), mapY(pt[1]), 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText(text, mapX(pt[0]), mapY(pt[1]) + 20);
    });

    reparamSamples.forEach(([x, y]) => {
      ctx.strokeStyle = palette.acc;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(mapX(x), mapY(y), 3.5, 0, Math.PI * 2);
      ctx.stroke();
    });

    const density = localDensity(z, points);
    ctx.fillStyle = palette.bg;
    ctx.strokeStyle = density > 2 ? palette.ok : palette.ko;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(mapX(z[0]), mapY(z[1]), 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    el.querySelector('[data-r="d"]').textContent = density.toFixed(1);
    el.querySelector('[data-r="m"]').textContent = density > 2
      ? 'Le point interpolé tombe dans une région peuplée : le décodeur produira une image plausible.'
      : 'Le point interpolé tombe dans un trou : le décodeur n\'a jamais vu de code ici, la génération sera incohérente.';
  }

  bindSegmented(el, 'lm', v => {
    mode = v;
    reparamSamples = [];
    draw();
    markVizSeen('latent');
  });
  bindRange(el, 'la', v => v.toFixed(2), v => {
    alpha = v;
    draw();
  });

  el.querySelector('[data-a="eps"]').onclick = () => {
    const points = getPoints();
    const mu = points[indexA];
    const std = mode === 'ae' ? 0 : 0.28;
    for (let k = 0; k < 6; k++) {
      reparamSamples.push([
        mu[0] + std * gaussianRandom(Math.random),
        mu[1] + std * gaussianRandom(Math.random)
      ]);
    }
    if (reparamSamples.length > 36) {
      reparamSamples = reparamSamples.slice(-36);
    }
    draw();
    el.querySelector('[data-r="m"]').textContent = mode === 'ae'
      ? 'Autoencodeur : code déterministe, pas de variance à échantillonner (σ = 0).'
      : 'z = μ(x₁) + σ ε avec ε ∼ 𝒩(0, I) : l\'aléa vient de ε, μ et σ restent dérivables.';
  };

  return watchElement(canvas, draw);
}

function renderGan1d(el) {
  el.innerHTML =
    vizHeader('Discriminateur optimal en 1D', 'p_data est bimodale ; réglez le générateur') +
    `<div class="stage h360"><canvas aria-label="Densités des données et du générateur, et D optimal"></canvas></div>
    <div class="ctrls">${rangeInput('gm', 'Centre μ', -3, 3, 0.05, 1.2)}${rangeInput('gd', 'Écart des modes δ', 0, 2.5, 0.05, 0)}${rangeInput('gs', 'σ', 0.2, 1.5, 0.05, 0.6)}</div>
    <div class="readout"><span>JS(p_data ‖ p_gen) <b data-r="js"></b></span><span>V(G, D*) = −log 4 + 2·JS <b data-r="v"></b></span><span data-r="m"></span></div>`;

  const canvas = el.querySelector('canvas');
  let mu = 1.2;
  let delta = 0;
  let sigma = 0.6;

  const pData = x => 0.5 * normalPdf(x, -1.5, 0.5) + 0.5 * normalPdf(x, 1.5, 0.5);
  const pGen = x => (delta < 0.01 ? normalPdf(x, mu, sigma) : 0.5 * normalPdf(x, mu - delta, sigma) + 0.5 * normalPdf(x, mu + delta, sigma));

  function draw() {
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();
    const ax = drawAxes(ctx, width, height, 30, [-4.5, 4.5], [0, 1.05], { xlabel: 'x' });
    const dMax = 0.9;

    const drawCurve = (fn, color, lineWidth, dash = [], scale = 1) => {
      ctx.setLineDash(dash);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      for (let i = 0; i <= 360; i++) {
        const x = -4.5 + i / 40;
        const y = fn(x) * scale;
        if (i === 0) ctx.moveTo(ax.X(x), ax.Y(y));
        else ctx.lineTo(ax.X(x), ax.Y(y));
      }
      ctx.stroke();
      ctx.setLineDash([]);
    };

    ctx.beginPath();
    for (let i = 0; i <= 360; i++) {
      const x = -4.5 + i / 40;
      const y = pData(x) * 1.1;
      if (i === 0) ctx.moveTo(ax.X(x), ax.Y(y));
      else ctx.lineTo(ax.X(x), ax.Y(y));
    }
    ctx.lineTo(ax.X(4.5), ax.Y(0));
    ctx.lineTo(ax.X(-4.5), ax.Y(0));
    ctx.fillStyle = rgba(palette.ink3, 0.25);
    ctx.fill();

    drawCurve(pGen, palette.acc, 2.4, [], 1.1);
    drawCurve(x => {
      const a = pData(x);
      const b = pGen(x);
      return a + b < 1e-9 ? 0.5 : a / (a + b);
    }, palette.acc2, 2, [6, 5], dMax);

    ctx.strokeStyle = rgba(palette.acc2, 0.35);
    ctx.beginPath();
    ctx.moveTo(ax.X(-4.5), ax.Y(0.5 * dMax));
    ctx.lineTo(ax.X(4.5), ax.Y(0.5 * dMax));
    ctx.stroke();

    ctx.font = '12.5px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.ink2;
    ctx.fillText('p_data', 36, 22);
    ctx.fillStyle = palette.acc;
    ctx.fillText('p_gen', 96, 22);
    ctx.fillStyle = palette.acc2;
    ctx.fillText('D*(x) = p_data / (p_data + p_gen)', 150, 22);
    ctx.textAlign = 'right';
    ctx.fillText('½', width - 32, ax.Y(0.5 * dMax) - 4);

    let js = 0;
    for (let i = 0; i < 900; i++) {
      const x = -6 + i / 75;
      const a = pData(x);
      const b = pGen(x);
      const mid = (a + b) / 2;
      if (a > 1e-12) js += (0.5 * a * Math.log(a / mid)) / 75;
      if (b > 1e-12) js += (0.5 * b * Math.log(b / mid)) / 75;
    }

    el.querySelector('[data-r="js"]').textContent = js.toFixed(3);
    el.querySelector('[data-r="v"]').textContent = (-Math.log(4) + 2 * js).toFixed(3);

    const msg = el.querySelector('[data-r="m"]');
    if (js < 0.01) {
      msg.textContent = 'p_gen = p_data : D* vaut ½ partout, équilibre de Nash atteint.';
    } else if (delta < 0.2 && Math.abs(Math.abs(mu) - 1.5) < 0.3) {
      msg.textContent = 'Un seul mode couvert : c\'est l\'image de l\'effondrement de modes.';
    } else {
      msg.textContent = '';
    }
  }

  bindRange(el, 'gm', v => v.toFixed(2), v => { mu = v; draw(); markVizSeen('gan1d'); });
  bindRange(el, 'gd', v => v.toFixed(2), v => { delta = v; draw(); });
  bindRange(el, 'gs', v => v.toFixed(2), v => { sigma = v; draw(); });
  return watchElement(canvas, draw);
}

function renderGanSaturation(el) {
  el.innerHTML =
    vizHeader('Pourquoi maximiser log D(G(z)) ?', 'Déplacez le score du discriminateur') +
    `<div class="stage h360"><canvas aria-label="Courbes log(1 − D) et −log D"></canvas></div>
    <div class="ctrls">${rangeInput('gz', 'D(G(z))', 0.02, 0.98, 0.01, 0.08)}</div>
    <div class="readout"><span>|pente| de log(1 − D) <b data-r="a"></b></span><span>|pente| de −log D <b data-r="b"></b></span></div>
    <p class="caption" data-r="m"></p>`;

  const canvas = el.querySelector('canvas');
  let dScore = 0.08;

  function draw() {
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();
    const ax = drawAxes(ctx, width, height, 32, [0, 1], [-4.2, 4.2], { xlabel: 'D(G(z))' });

    const saturating = x => Math.log(1 - x);
    const nonSaturating = x => -Math.log(x);

    const drawCurve = (fn, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      let started = false;
      for (let i = 1; i < 400; i++) {
        const x = i / 400;
        const y = fn(x);
        if (y < -4.2 || y > 4.2) {
          started = false;
          continue;
        }
        if (started) ctx.lineTo(ax.X(x), ax.Y(y));
        else ctx.moveTo(ax.X(x), ax.Y(y));
        started = true;
      }
      ctx.stroke();
    };

    const drawTangent = (fn, deriv, color) => {
      const y0 = fn(dScore);
      const slope = deriv(dScore);
      ctx.strokeStyle = color;
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ax.X(dScore - 0.15), ax.Y(y0 - 0.15 * slope));
      ctx.lineTo(ax.X(dScore + 0.15), ax.Y(y0 + 0.15 * slope));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(ax.X(dScore), ax.Y(y0), 5, 0, Math.PI * 2);
      ctx.fill();
    };

    drawCurve(saturating, palette.ko);
    drawCurve(nonSaturating, palette.acc);
    if (nonSaturating(dScore) < 4.2) drawTangent(nonSaturating, x => -1 / x, palette.acc);
    drawTangent(saturating, x => -1 / (1 - x), palette.ko);

    ctx.font = '13px Inter, system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = palette.acc;
    ctx.fillText('−log(D(G(z)))', width - 40, ax.Y(2.6));
    ctx.fillStyle = palette.ko;
    ctx.fillText('log(1 − D(G(z)))', width - 40, ax.Y(-3.2));

    el.querySelector('[data-r="a"]').textContent = (1 / (1 - dScore)).toFixed(2);
    el.querySelector('[data-r="b"]').textContent = (1 / dScore).toFixed(2);

    const msg = el.querySelector('[data-r="m"]');
    if (dScore < 0.3) {
      msg.textContent = 'Échantillons de mauvaise qualité, confiamment rejetés : log(1 − D) est presque plat (petits gradients) alors que −log D est raide. On veut justement apprendre de ces échantillons.';
    } else if (dScore > 0.7) {
      msg.textContent = 'Ces échantillons trompent déjà D : −log D donne de petits gradients, ce qui est souhaitable ici.';
    } else {
      msg.textContent = 'Zone intermédiaire.';
    }
  }

  bindRange(el, 'gz', v => v.toFixed(2), v => { dScore = v; draw(); markVizSeen('gansat'); });
  return watchElement(canvas, draw);
}

function renderModeCollapse(el) {
  el.innerHTML =
    vizHeader('Effondrement de modes', 'Cible : 8 gaussiennes en anneau') +
    `<div class="duo"><div><div class="small muted" style="margin:0 4px 6px">Ce qu'on veut</div><div class="stage h240"><canvas aria-label="Évolution souhaitée"></canvas></div></div><div><div class="small muted" style="margin:0 4px 6px">En réalité</div><div class="stage h240"><canvas aria-label="Évolution avec effondrement"></canvas></div></div></div>
    <div class="ctrls">${rangeInput('mc', 'Pas d\'entraînement (×1000)', 0, 25, 1, 0)}<button class="btn" data-a="play">Lecture</button></div>`;

  const [idealCanvas, collapseCanvas] = el.querySelectorAll('canvas');
  const rng = createRng(9);
  const particles = Array.from({ length: 260 }, () => [
    gaussianRandom(rng),
    gaussianRandom(rng),
    Math.floor(rng() * 8)
  ]);

  let step = 0;
  let timer = null;

  const modeCenter = k => [Math.cos((k * Math.PI) / 4) * 1.6, Math.sin((k * Math.PI) / 4) * 1.6];

  function drawScene(canvas, ideal) {
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();
    const scale = Math.min(width, height) / 4.6;
    const mapX = x => width / 2 + x * scale;
    const mapY = y => height / 2 - y * scale;
    const t = step / 25;

    for (let k = 0; k < 8; k++) {
      const [mx, my] = modeCenter(k);
      ctx.strokeStyle = rgba(palette.ink3, 0.6);
      ctx.beginPath();
      ctx.arc(mapX(mx), mapY(my), 9, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = rgba(palette.acc, 0.55);
    particles.forEach(([g1, g2, k]) => {
      let x;
      let y;
      if (ideal) {
        const [mx, my] = modeCenter(k);
        const spread = 0.12 + (1 - t) * 0.9;
        const factor = t < 0.3 ? 1.2 : 1;
        x = mx * t + g1 * spread * factor;
        y = my * t + g2 * spread * factor;
      } else {
        const activeMode = Math.floor(step / 4) % 8;
        const [mx, my] = modeCenter(activeMode);
        const progress = Math.min(1, step / 3);
        x = mx * progress + g1 * 0.14;
        y = my * progress + g2 * 0.14;
      }
      ctx.beginPath();
      ctx.arc(mapX(x), mapY(y), 1.8, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  const draw = () => {
    drawScene(idealCanvas, true);
    drawScene(collapseCanvas, false);
  };

  const rangeEl = bindRange(el, 'mc', v => `${v}k`, v => {
    step = v;
    draw();
    markVizSeen('modecollapse');
  });

  el.querySelector('[data-a="play"]').onclick = event => {
    if (timer) {
      clearInterval(timer);
      timer = null;
      event.target.textContent = 'Lecture';
      return;
    }
    event.target.textContent = 'Pause';
    timer = setInterval(() => {
      if (!el.isConnected) {
        clearInterval(timer);
        return;
      }
      step = (step + 1) % 26;
      rangeEl.value = step;
      rangeEl.dispatchEvent(new Event('input'));
    }, 260);
  };

  const unwatch = watchElement(idealCanvas, draw);
  return () => {
    clearInterval(timer);
    unwatch();
  };
}

function renderRnn(el) {
  const words = ['The', 'food', 'was', 'really', 'good'];
  el.innerHTML =
    vizHeader('RNN déplié dans le temps', 'Mêmes poids W à chaque pas') +
    `<div class="stage" style="min-height:300px"><svg viewBox="0 0 760 300" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Cellules RNN dépliées sur la phrase"></svg></div>
    <div class="ctrls"><button class="btn primary" data-a="next">Pas suivant</button><button class="btn ghost" data-a="reset">Recommencer</button><span class="chip" data-r="t"></span></div>
    <p class="caption" data-r="m"></p>`;

  const rng = createRng(21);
  const hiddenDim = 4;
  const embeddings = words.map(() => Array.from({ length: 3 }, () => gaussianRandom(rng) * 0.9));
  const wx = Array.from({ length: hiddenDim }, () => Array.from({ length: 3 }, () => gaussianRandom(rng) * 0.6));
  const wh = Array.from({ length: hiddenDim }, () => Array.from({ length: hiddenDim }, () => gaussianRandom(rng) * 0.5));

  const states = [new Array(hiddenDim).fill(0)];
  words.forEach((_, t) => {
    const nextState = wx.map((row, i) => {
      const inSum = row.reduce((sum, w, j) => sum + w * embeddings[t][j], 0);
      const recSum = wh[i].reduce((sum, w, j) => sum + w * states[t][j], 0);
      return Math.tanh(inSum + recSum);
    });
    states.push(nextState);
  });

  let step = 0;
  const svg = el.querySelector('svg');
  const subscripts = '₁₂₃₄₅';

  function draw() {
    const palette = getPalette();
    const x0 = 70;
    const dx = 140;
    let markup = `<text x="18" y="190" font-size="13" fill="${palette.ink2}" font-family="Inter, system-ui, sans-serif">h₀</text>`;

    words.forEach((word, i) => {
      const x = x0 + i * dx;
      const active = i < step;
      const current = i === step - 1;

      markup += `<rect x="${x}" y="150" width="76" height="76" rx="14" fill="${palette.bg}" stroke="${current ? palette.acc : rgba(palette.ink3, 0.55)}" stroke-width="${current ? 2.6 : 1.4}"/>`;
      markup += `<text x="${x + 38}" y="194" text-anchor="middle" font-family="STIX Two Text, serif" font-style="italic" font-size="17" fill="${palette.ink}">f<tspan baseline-shift="sub" font-size="11">W</tspan></text>`;
      markup += `<text x="${x + 38}" y="282" text-anchor="middle" font-size="14" fill="${palette.ink}" font-family="Inter, system-ui, sans-serif">« ${word} »</text>`;
      markup += `<line x1="${x + 38}" y1="262" x2="${x + 38}" y2="230" stroke="${rgba(palette.ink3, 0.7)}" stroke-width="1.5"/>`;
      markup += `<line x1="${x - (i ? 64 : 30)}" y1="188" x2="${x - 2}" y2="188" stroke="${active ? palette.acc : rgba(palette.ink3, 0.6)}" stroke-width="${active ? 2.2 : 1.4}"/>`;

      if (active) {
        const hv = states[i + 1];
        hv.forEach((v, k) => {
          const barHeight = Math.abs(v) * 40;
          const barY = v >= 0 ? 100 - barHeight : 100;
          markup += `<rect x="${x + 10 + k * 15}" y="${barY}" width="11" height="${Math.max(1, barHeight)}" rx="2" fill="${v >= 0 ? palette.acc : palette.acc2}"/>`;
        });
        markup += `<line x1="${x + 4}" y1="100" x2="${x + 72}" y2="100" stroke="${rgba(palette.ink3, 0.5)}"/>`;
        markup += `<text x="${x + 38}" y="136" text-anchor="middle" font-size="12" fill="${palette.ink2}" font-family="Inter, system-ui, sans-serif">h${subscripts[i]}</text>`;
      }
    });

    if (step === words.length) {
      markup += `<rect x="${x0 + 4 * dx - 2}" y="18" width="80" height="30" rx="9" fill="${palette.acc}"/>`;
      markup += `<text x="${x0 + 4 * dx + 38}" y="38" text-anchor="middle" font-size="13" font-weight="600" fill="${palette.bg}" font-family="Inter, system-ui, sans-serif">positif</text>`;
      markup += `<line x1="${x0 + 4 * dx + 38}" y1="50" x2="${x0 + 4 * dx + 38}" y2="56" stroke="${palette.acc}" stroke-width="2"/>`;
    }

    svg.innerHTML = markup;
    el.querySelector('[data-r="t"]').textContent = `t = ${step}`;

    const msg = el.querySelector('[data-r="m"]');
    if (step === 0) {
      msg.textContent = 'L\'état initial h₀ est nul. Chaque pas combine l\'entrée x_t et l\'état h_{t−1} : h_t = tanh(W_x x_t + W_h h_{t−1}).';
    } else if (step < words.length) {
      msg.textContent = `Pas ${step} : la cellule lit « ${words[step - 1]} » et met à jour l'état (barres = composantes de h_${step}, entre −1 et 1 grâce à tanh). Les poids W sont les mêmes qu'au pas précédent.`;
    } else {
      msg.textContent = 'Scénario « plusieurs → un » : le classifieur ne lit que le dernier état h₅, qui doit résumer toute la phrase.';
    }
    el.querySelector('[data-a="next"]').disabled = step === words.length;
  }

  el.querySelector('[data-a="next"]').onclick = () => {
    step = Math.min(words.length, step + 1);
    draw();
    markVizSeen('rnn');
  };
  el.querySelector('[data-a="reset"]').onclick = () => {
    step = 0;
    draw();
  };
  draw();
  return onTheme(el, draw);
}

function renderVanishingGradient(el) {
  el.innerHTML =
    vizHeader('Norme du gradient remontant vers h₀', 'Échelle logarithmique, 20 pas de temps') +
    `<div class="stage h240" style="min-height:260px"><canvas aria-label="Barres de norme du gradient par pas de temps"></canvas></div>
    <div class="ctrls">${rangeInput('vl', 'Plus grande valeur singulière de W_h', 0.5, 1.5, 0.01, 0.9)}${rangeInput('vd', 'Facteur moyen 1 − tanh²', 0.3, 1, 0.01, 0.85)}</div>
    <div class="readout"><span>Facteur par pas <b data-r="f"></b></span><span>‖∂e/∂h₀‖ relative <b data-r="g"></b></span><span data-r="m"></span></div>`;

  const canvas = el.querySelector('canvas');
  let maxSingular = 0.9;
  let tanhDeriv = 0.85;

  function draw() {
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();
    const steps = 20;
    const factor = maxSingular * tanhDeriv;
    const pad = 30;
    const barSlot = (width - 2 * pad) / (steps + 1);

    const toY = value => {
      const logVal = Math.max(-8, Math.min(8, Math.log10(value)));
      return height / 2 - (logVal / 8) * (height / 2 - 26);
    };

    ctx.strokeStyle = rgba(palette.ink3, 0.5);
    ctx.beginPath();
    ctx.moveTo(pad, height / 2);
    ctx.lineTo(width - pad, height / 2);
    ctx.stroke();

    for (let t = 0; t <= steps; t++) {
      const value = factor ** (steps - t);
      const y = toY(value);
      ctx.fillStyle = value > 1.001 ? palette.ko : value < 0.999 ? palette.acc : palette.ink2;
      const x = pad + t * barSlot + barSlot * 0.18;
      ctx.fillRect(x, Math.min(y, height / 2), barSlot * 0.64, Math.max(1.5, Math.abs(height / 2 - y)));
    }

    ctx.font = '12px Inter, system-ui, sans-serif';
    ctx.fillStyle = palette.ink2;
    ctx.textAlign = 'left';
    ctx.fillText('h₀', pad + 4, height - 8);
    ctx.textAlign = 'right';
    ctx.fillText('h₂₀ (où arrive la perte)', width - pad, height - 8);
    ctx.textAlign = 'left';
    ctx.fillText('×10⁸', pad, 16);
    ctx.fillText('1', pad - 14 > 0 ? pad - 14 : 2, height / 2 + 4);

    const totalFactor = factor ** steps;
    el.querySelector('[data-r="f"]').textContent = factor.toFixed(3);
    el.querySelector('[data-r="g"]').textContent = totalFactor < 1e-4 || totalFactor > 1e4
      ? totalFactor.toExponential(1)
      : totalFactor.toFixed(4);

    const msg = el.querySelector('[data-r="m"]');
    if (factor < 0.97) {
      msg.textContent = 'Évanouissement : les premiers pas ne reçoivent presque aucun signal.';
    } else if (factor > 1.03) {
      msg.textContent = 'Explosion : mises à jour drastiques sur les premiers pas, apprentissage instable.';
    } else {
      msg.textContent = 'Régime limite, rarement stable en pratique.';
    }
  }

  bindRange(el, 'vl', v => v.toFixed(2), v => { maxSingular = v; draw(); markVizSeen('vanish'); });
  bindRange(el, 'vd', v => v.toFixed(2), v => { tanhDeriv = v; draw(); });
  return watchElement(canvas, draw);
}

function renderAlignment(el) {
  const sourceWords = ['Le', 'chat', 'dort'];
  const targetWords = ['The', 'cat', 'sleeps'];
  const weights = [[0.8, 0.1, 0.1], [0.1, 0.8, 0.1], [0.2, 0.1, 0.7]];

  el.innerHTML =
    vizHeader('Alignement appris α(t, i)', 'Choisissez un mot de sortie') +
    `<div class="well" style="padding:18px"><div style="display:grid;grid-template-columns:80px repeat(3,minmax(0,1fr));gap:6px;max-width:460px;margin:0 auto" data-r="m"></div></div>
    <div class="readout" style="justify-content:center"><span data-r="c"></span></div>
    <p class="caption">Chaque mot cible puise son contexte dans les mots source les plus pertinents ; chaque ligne est un softmax sur i et somme à 1.</p>`;

  let selectedRow = 0;

  function draw() {
    const palette = getPalette();
    let html = '<div></div>' + sourceWords.map(w => `<div class="small muted" style="text-align:center">${w}</div>`).join('');
    targetWords.forEach((word, rowIdx) => {
      html += `<button class="tok" aria-pressed="${rowIdx === selectedRow}" data-t="${rowIdx}" style="min-height:44px">${word}</button>`;
      weights[rowIdx].forEach(val => {
        const bg = mixColor(palette.bg, palette.acc2, val * 0.95);
        const opacity = rowIdx === selectedRow ? '' : 'opacity:.55';
        html += `<div class="cell" style="aspect-ratio:auto;min-height:44px;background:${bg};color:${palette.ink};font-weight:700;${opacity}">${val.toFixed(1)}</div>`;
      });
    });

    el.querySelector('[data-r="m"]').innerHTML = html;
    el.querySelector('[data-r="c"]').innerHTML = `c(${selectedRow + 1}) = ${weights[selectedRow].map((v, i) => `${v.toFixed(1)}·h(${sourceWords[i]})`).join(' + ')}`;
  }

  el.addEventListener('click', event => {
    const btn = event.target.closest('[data-t]');
    if (btn) {
      selectedRow = +btn.dataset.t;
      draw();
      markVizSeen('align');
    }
  });
  draw();
  return onTheme(el, draw);
}

function renderSelfAttention(el) {
  const tokens = ['The', 'animal', 'didn\'t', 'cross', 'the', 'street', 'because', 'it', 'was', 'tired'];
  const n = tokens.length;
  const logits = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1.6 : Math.abs(i - j) === 1 ? 0.9 : 0))
  );

  const links = [
    [7, 1, 4.2], [7, 9, 1.6], [7, 5, 1.2], [9, 1, 2.6], [9, 7, 2.2],
    [3, 5, 2.6], [3, 1, 2.2], [5, 3, 2.2], [2, 3, 2.4], [6, 9, 1.8],
    [6, 3, 1.2], [1, 3, 1.8], [8, 9, 2.2], [8, 7, 1.8], [0, 1, 2.4], [4, 5, 2.6]
  ];
  links.forEach(([a, b, val]) => { logits[a][b] = val; });

  el.innerHTML =
    vizHeader('Auto-attention : « it » regarde « animal »', 'Cliquez un token (requête)') +
    `<div class="tokrow" data-r="tok" style="margin:4px 4px 14px"></div>
    <div class="duo"><div class="stage" style="min-height:340px"><canvas aria-label="Matrice d'attention n × n"></canvas></div><div class="well" style="padding:14px" data-r="bars"></div></div>
    <div class="ctrls">${rangeInput('dk', 'd_k', 4, 512, 4, 64)}${segmentedControl('sc', [['1', 'Diviser par √d_k'], ['0', 'Sans mise à l\'échelle']], '1')}</div>
    <div class="readout"><span>Poids max de la ligne <b data-r="mx"></b></span><span>Entropie de la ligne <b data-r="en"></b></span><span data-r="msg"></span></div>`;

  const canvas = el.querySelector('canvas');
  let queryIndex = 7;
  let dk = 64;
  let isScaled = true;

  function computeWeights() {
    return logits.map(row => {
      const scaledRow = row.map(v => (isScaled ? v : (v * Math.sqrt(dk)) / 8));
      const maxVal = Math.max(...scaledRow);
      const exps = scaledRow.map(v => Math.exp(v - maxVal));
      const sum = exps.reduce((a, b) => a + b, 0);
      return exps.map(v => v / sum);
    });
  }

  function draw() {
    const palette = getPalette();
    const weights = computeWeights();

    el.querySelector('[data-r="tok"]').innerHTML = tokens.map((tok, i) => {
      const style = i === queryIndex ? '' : `background:${mixColor(palette.bg, palette.acc2, weights[queryIndex][i] * 0.9)}`;
      return `<button class="tok" data-i="${i}" aria-pressed="${i === queryIndex}" style="${style}">${tok}</button>`;
    }).join('');

    el.querySelector('[data-r="bars"]').innerHTML =
      `<div class="small muted" style="margin-bottom:8px">Poids depuis « ${tokens[queryIndex]} »</div>` +
      tokens.map((tok, i) => `
        <div class="mrow" style="grid-template-columns:70px minmax(0,1fr) 40px">
          <span>${tok}</span>
          <div class="meter ochre"><i style="width:${(weights[queryIndex][i] * 100).toFixed(1)}%"></i></div>
          <span>${weights[queryIndex][i].toFixed(2)}</span>
        </div>
      `).join('');

    const { ctx, width, height } = setupCanvas(canvas);
    const pad = 58;
    const cellSize = Math.min((width - pad - 10) / n, (height - pad - 6) / n);
    const originX = pad;
    const originY = pad - 4;

    ctx.font = '11px Inter, system-ui, sans-serif';
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = i === queryIndex ? palette.acc : palette.ink2;
      ctx.textAlign = 'right';
      ctx.fillText(tokens[i], originX - 6, originY + i * cellSize + cellSize / 2 + 4);

      ctx.save();
      ctx.translate(originX + i * cellSize + cellSize / 2 + 4, originY - 6);
      ctx.rotate(-Math.PI / 3.2);
      ctx.textAlign = 'left';
      ctx.fillStyle = palette.ink2;
      ctx.fillText(tokens[i], 0, 0);
      ctx.restore();

      for (let j = 0; j < n; j++) {
        ctx.fillStyle = mixColor(palette.bg, palette.acc2, Math.min(1, weights[i][j] * 1.1));
        ctx.fillRect(originX + j * cellSize + 1, originY + i * cellSize + 1, cellSize - 2, cellSize - 2);
      }
    }

    ctx.strokeStyle = palette.acc;
    ctx.lineWidth = 2;
    ctx.strokeRect(originX, originY + queryIndex * cellSize, n * cellSize, cellSize);

    const row = weights[queryIndex];
    const maxWeight = Math.max(...row);
    const entropy = -row.reduce((sum, p) => sum + (p > 0 ? p * Math.log(p) : 0), 0);

    el.querySelector('[data-r="mx"]').textContent = maxWeight.toFixed(2);
    el.querySelector('[data-r="en"]').textContent = entropy.toFixed(2);

    const msg = el.querySelector('[data-r="msg"]');
    if (!isScaled && dk >= 128) {
      msg.textContent = 'Sans division par √d_k, les scores grandissent avec d_k : le softmax sature (quasi one-hot) et ses gradients deviennent minuscules.';
    } else if (isScaled) {
      msg.textContent = 'Avec la mise à l\'échelle, la distribution ne dépend pas de d_k.';
    } else {
      msg.textContent = '';
    }
  }

  el.addEventListener('click', event => {
    const btn = event.target.closest('.tok[data-i]');
    if (btn) {
      queryIndex = +btn.dataset.i;
      draw();
      markVizSeen('selfattn');
    }
  });
  bindRange(el, 'dk', v => v, v => { dk = v; draw(); });
  bindSegmented(el, 'sc', v => { isScaled = v === '1'; draw(); });
  return watchElement(canvas, draw);
}

function renderPositionalEncoding(el) {
  el.innerHTML =
    vizHeader('Encodage positionnel sinusoïdal', 'Survolez la carte : position × dimension') +
    `<div class="stage h360"><canvas aria-label="Carte des valeurs PE(pos, i)"></canvas></div>
    <div class="ctrls">${rangeInput('pd2', 'd_model', 16, 256, 16, 128)}</div>
    <div class="readout"><span data-r="v">Survolez la carte pour lire PE(pos, i).</span></div>
    <p class="caption">Les premières dimensions oscillent vite (fréquence élevée), les dernières très lentement : chaque position reçoit une « empreinte » unique, et un décalage de position correspond à une transformation régulière.</p>`;

  const canvas = el.querySelector('canvas');
  const numPositions = 64;
  let dModel = 128;
  let hovered = null;

  const peValue = (pos, dim) => {
    const i = Math.floor(dim / 2);
    const angle = pos / Math.pow(10000, (2 * i) / dModel);
    return dim % 2 ? Math.cos(angle) : Math.sin(angle);
  };

  function draw() {
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();
    const padLeft = 40;
    const padBottom = 26;
    const cellW = (width - padLeft - 8) / dModel;
    const cellH = (height - padBottom - 8) / numPositions;

    for (let pos = 0; pos < numPositions; pos++) {
      for (let dim = 0; dim < dModel; dim++) {
        const val = peValue(pos, dim);
        ctx.fillStyle = val >= 0
          ? mixColor(palette.bg, palette.acc, val * 0.9)
          : mixColor(palette.bg, palette.acc2, -val * 0.9);
        ctx.fillRect(padLeft + dim * cellW, 8 + pos * cellH, Math.ceil(cellW), Math.ceil(cellH));
      }
    }

    ctx.font = '12px Inter, system-ui, sans-serif';
    ctx.fillStyle = palette.ink2;
    ctx.textAlign = 'left';
    ctx.fillText('dimension i →', padLeft, height - 8);

    ctx.save();
    ctx.translate(14, 8 + (numPositions * cellH) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('position →', 0, 0);
    ctx.restore();

    if (hovered) {
      ctx.strokeStyle = palette.ink;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(padLeft, 8 + hovered[0] * cellH, dModel * cellW, cellH);
    }
  }

  canvas.addEventListener('pointermove', event => {
    const rect = canvas.getBoundingClientRect();
    const padLeft = 40;
    const cellW = (rect.width - padLeft - 8) / dModel;
    const cellH = (rect.height - 26 - 8) / numPositions;
    const dim = Math.floor((event.clientX - rect.left - padLeft) / cellW);
    const pos = Math.floor((event.clientY - rect.top - 8) / cellH);

    if (dim >= 0 && dim < dModel && pos >= 0 && pos < numPositions) {
      hovered = [pos, dim];
      const parity = dim % 2 ? 'impaire → cos' : 'paire → sin';
      el.querySelector('[data-r="v"]').innerHTML = `pos = <b>${pos}</b>, dimension <b>${dim}</b> (${parity}, i = ${Math.floor(dim / 2)}) : PE = <b>${peValue(pos, dim).toFixed(3)}</b>`;
      draw();
      markVizSeen('pe');
    }
  });

  bindRange(el, 'pd2', v => v, v => { dModel = v; draw(); });
  return watchElement(canvas, draw);
}

function renderCausalMask(el) {
  const tokens = ['<bos>', 'le', 'chat', 'dort'];
  el.innerHTML =
    vizHeader('Qui peut regarder qui ?', 'Lignes : requêtes · colonnes : clés') +
    `<div class="well" style="padding:18px"><div style="display:grid;grid-template-columns:70px repeat(4,minmax(0,1fr));gap:6px;max-width:440px;margin:0 auto" data-r="g"></div></div>
    <div class="ctrls">${segmentedControl('mk', [['enc', 'Encodeur (BERT)'], ['dec', 'Décodeur causal (GPT)']], 'dec')}</div>
    <p class="caption" data-r="c"></p>`;

  let mode = 'dec';

  function draw() {
    let html = '<div></div>' + tokens.map(t => `<div class="small muted" style="text-align:center">${escapeHtml(t)}</div>`).join('');
    tokens.forEach((tok, i) => {
      html += `<div class="small" style="align-self:center">${escapeHtml(tok)}</div>`;
      html += tokens.map((_, j) => {
        const allowed = mode === 'enc' || j <= i;
        return `<div class="cell ${allowed ? 'win' : 'pad'}" style="aspect-ratio:auto;min-height:40px">${allowed ? '✓' : '−∞'}</div>`;
      }).join('');
    });

    el.querySelector('[data-r="g"]').innerHTML = html;
    el.querySelector('[data-r="c"]').textContent = mode === 'enc'
      ? 'Encodeur : chaque token voit toute la séquence (contexte gauche et droit), ce qu\'exploite le Masked Language Modeling de BERT.'
      : 'Décodeur : les scores vers le futur sont mis à −∞ avant le softmax (poids nul). C\'est ce qui permet le teacher forcing en une passe parallèle sans tricher.';
  }

  bindSegmented(el, 'mk', v => { mode = v; draw(); markVizSeen('mask'); });
  draw();
}

function renderVit(el) {
  el.innerHTML =
    vizHeader('Une image vaut 16×16 mots', 'Image 224 × 224') +
    `<div class="duo"><div class="stage h240" style="min-height:260px;aspect-ratio:1;max-width:320px;margin:0 auto;width:100%"><canvas aria-label="Image découpée en patchs"></canvas></div><div class="well" style="padding:18px;display:flex;flex-direction:column;justify-content:center;gap:8px" data-r="t"></div></div>
    <div class="ctrls">${segmentedControl('ps', [['14', 'Patchs 14×14'], ['16', '16×16'], ['32', '32×32']], '14')}</div>`;

  const canvas = el.querySelector('canvas');
  let patchSize = 14;

  function draw() {
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();
    const size = Math.min(width, height);
    const scale = size / 224;

    ctx.fillStyle = mixColor(palette.bg, palette.acc, 0.15);
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = mixColor(palette.bg, palette.acc2, 0.55);
    ctx.beginPath();
    ctx.arc(150 * scale, 70 * scale, 30 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = mixColor(palette.bg, palette.acc, 0.55);
    ctx.beginPath();
    ctx.moveTo(0, 180 * scale);
    ctx.lineTo(80 * scale, 100 * scale);
    ctx.lineTo(140 * scale, 160 * scale);
    ctx.lineTo(190 * scale, 120 * scale);
    ctx.lineTo(224 * scale, 150 * scale);
    ctx.lineTo(224 * scale, 224 * scale);
    ctx.lineTo(0, 224 * scale);
    ctx.fill();

    ctx.strokeStyle = rgba(palette.ink, 0.55);
    ctx.lineWidth = 1;
    const gridCount = 224 / patchSize;
    for (let i = 0; i <= gridCount; i++) {
      ctx.beginPath();
      ctx.moveTo(i * patchSize * scale, 0);
      ctx.lineTo(i * patchSize * scale, size);
      ctx.moveTo(0, i * patchSize * scale);
      ctx.lineTo(size, i * patchSize * scale);
      ctx.stroke();
    }

    const totalPatches = gridCount * gridCount;
    el.querySelector('[data-r="t"]').innerHTML = `
      <div><b style="font-size:28px">${gridCount} × ${gridCount} = ${totalPatches}</b></div>
      <div class="muted">patchs de ${patchSize}×${patchSize} pixels, chacun aplati puis projeté linéairement en un token pour l'encodeur Transformer.</div>
      <div class="muted small">Coût de l'attention en n² : ${totalPatches} tokens → ${(totalPatches ** 2).toLocaleString('fr-FR')} paires.</div>`;
  }

  bindSegmented(el, 'ps', v => { patchSize = +v; draw(); markVizSeen('vit'); });
  return watchElement(canvas, draw);
}

export const VIZ_CHAPTERS_3_4 = {
  kl: renderKl,
  latent: renderLatent,
  gan1d: renderGan1d,
  gansat: renderGanSaturation,
  modecollapse: renderModeCollapse,
  rnn: renderRnn,
  vanish: renderVanishingGradient,
  align: renderAlignment,
  selfattn: renderSelfAttention,
  pe: renderPositionalEncoding,
  mask: renderCausalMask,
  vit: renderVit
};
