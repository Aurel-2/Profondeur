import {
  getPalette, rgba, setupCanvas, watchElement,
  createRng, vizHeader, rangeInput, bindRange,
  segmentedControl, bindSegmented, drawAxes, markVizSeen
} from './helpers.js';

function renderSplits(el) {
  el.innerHTML =
    vizHeader('100 exemples répartis en trois ensembles', 'Déplacez les curseurs') +
    `<div class="stage h240" style="min-height:190px"><canvas aria-label="Points colorés selon leur ensemble"></canvas></div>
    <div class="ctrls">${rangeInput('sp-tr', 'Entraînement', 40, 90, 5, 70)}${rangeInput('sp-va', 'Validation', 5, 30, 5, 15)}</div>
    <div class="ctrls">${segmentedControl('tst', [['0', 'Test jamais consulté'], ['1', 'Test consulté pendant le réglage']], '0')}</div>
    <div class="readout"><span>Test <b data-r="te"></b></span><span data-r="warn"></span></div>
    <p class="caption" data-r="cap"></p>`;

  const canvas = el.querySelector('canvas');
  let trainPct = 70;
  let valPct = 15;
  let peekTest = false;

  const colorKeys = { tr: 'acc', va: 'acc2', te: 'ink' };

  function draw() {
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();

    const order = Array.from({ length: 100 }, (_, i) => i);
    const rng = createRng(7);
    for (let i = 99; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }

    const testPct = 100 - trainPct - valPct;
    const trainEnd = trainPct;
    const valEnd = trainPct + valPct;
    const cols = 20;
    const rows = 5;
    const pad = 16;
    const gap = 6;
    const cellSize = Math.min(
      (width - 2 * pad - (cols - 1) * gap) / cols,
      (height - 2 * pad - (rows - 1) * gap) / rows
    );
    const x0 = (width - (cols * cellSize + (cols - 1) * gap)) / 2;
    const y0 = (height - (rows * cellSize + (rows - 1) * gap)) / 2;

    order.forEach((id, idx) => {
      const col = Math.floor(idx / rows);
      const row = idx % rows;
      const x = x0 + col * (cellSize + gap);
      const y = y0 + row * (cellSize + gap);
      const kind = id < trainEnd ? 'tr' : id < valEnd ? 'va' : 'te';
      ctx.fillStyle = kind === 'te' && peekTest ? palette.ko : palette[colorKeys[kind]];
      ctx.fillRect(x, y, cellSize, cellSize);
    });

    el.querySelector('[data-r="te"]').textContent = `${testPct} %`;
    el.querySelector('[data-r="warn"]').textContent = testPct < 5
      ? 'Trop peu d\'exemples de test pour mesurer la généralisation.'
      : '';
    el.querySelector('[data-r="cap"]').textContent = peekTest
      ? 'Le test a guidé vos choix : il ne mesure plus une performance sur des données jamais vues. Le score annoncé est optimiste.'
      : 'Bleu : entraînement (apprendre les poids). Ambre : validation (choisir les hyperparamètres). Encre : test (une seule évaluation finale).';
  }

  bindRange(el, 'sp-tr', v => `${v} %`, v => {
    trainPct = v;
    if (trainPct + valPct > 95) valPct = 95 - trainPct;
    el.querySelector('#sp-va').value = valPct;
    el.querySelector('#sp-va-o').textContent = `${valPct} %`;
    draw();
    markVizSeen('splits');
  });

  bindRange(el, 'sp-va', v => `${v} %`, v => {
    valPct = v;
    if (trainPct + valPct > 95) trainPct = 95 - valPct;
    el.querySelector('#sp-tr').value = trainPct;
    el.querySelector('#sp-tr-o').textContent = `${trainPct} %`;
    draw();
    markVizSeen('splits');
  });

  bindSegmented(el, 'tst', v => { peekTest = v === '1'; draw(); });
  return watchElement(canvas, draw);
}

function renderCurves(el) {
  el.innerHTML =
    vizHeader('Erreurs au fil des époques', 'Le modèle retenu est celui de la validation minimale') +
    `<div class="stage h360"><canvas aria-label="Courbes d'erreur d'entraînement et de validation"></canvas></div>
    <div class="ctrls">${segmentedControl('cv', [['u', 'Sous-apprentissage'], ['g', 'Bon compromis'], ['o', 'Surapprentissage']], 'g')}${rangeInput('ep', 'Époque', 1, 100, 1, 40)}</div>
    <div class="readout"><span>Époque retenue <b data-r="best"></b></span><span>Entraînement <b data-r="tr"></b></span><span>Validation <b data-r="va"></b></span></div>`;

  const canvas = el.querySelector('canvas');
  const presets = {
    u: { tau: 30, tt: 30, k: 0, offset: 0.45 },
    g: { tau: 14, tt: 14, k: 0.0015, offset: 0 },
    o: { tau: 8, tt: 8, k: 0.006, offset: 0 }
  };

  let mode = 'g';
  let epoch = 40;

  function computeErrors(m, e) {
    const p = presets[m];
    const tr = 0.05 + 0.75 * Math.exp(-e / p.tt) + p.offset;
    const va = 0.25 + 0.7 * Math.exp(-e / p.tau) + p.k * e + p.offset;
    return { tr, va };
  }

  function bestEpoch(m) {
    let best = 1;
    let bestVal = Infinity;
    for (let e = 1; e <= 100; e++) {
      const val = computeErrors(m, e).va;
      if (val < bestVal) {
        bestVal = val;
        best = e;
      }
    }
    return best;
  }

  function draw() {
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();
    const ax = drawAxes(ctx, width, height, 34, [0, 100], [0, 1.2], { xlabel: 'époque', ylabel: 'erreur' });

    const drawCurve = (key, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let e = 1; e <= 100; e++) {
        const val = Math.min(1.15, computeErrors(mode, e)[key]);
        if (e === 1) ctx.moveTo(ax.X(e), ax.Y(val));
        else ctx.lineTo(ax.X(e), ax.Y(val));
      }
      ctx.stroke();
    };

    drawCurve('tr', palette.acc);
    drawCurve('va', palette.acc2);

    const best = bestEpoch(mode);
    ctx.strokeStyle = rgba(palette.ink3, 0.7);
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(ax.X(best), ax.Y(0));
    ctx.lineTo(ax.X(best), ax.Y(1.15));
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = rgba(palette.ink, 0.25);
    ctx.beginPath();
    ctx.moveTo(ax.X(epoch), ax.Y(0));
    ctx.lineTo(ax.X(epoch), ax.Y(1.15));
    ctx.stroke();

    const current = computeErrors(mode, epoch);
    ctx.fillStyle = palette.acc;
    ctx.beginPath();
    ctx.arc(ax.X(epoch), ax.Y(Math.min(1.15, current.tr)), 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = palette.acc2;
    ctx.beginPath();
    ctx.arc(ax.X(epoch), ax.Y(Math.min(1.15, current.va)), 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '13px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.acc;
    ctx.fillText('entraînement', ax.X(60), ax.Y(computeErrors(mode, 60).tr) - 8);
    ctx.fillStyle = palette.acc2;
    ctx.fillText('validation', ax.X(60), ax.Y(computeErrors(mode, 60).va) - 8);

    el.querySelector('[data-r="best"]').textContent = `n° ${best}`;
    el.querySelector('[data-r="tr"]').textContent = current.tr.toFixed(2);
    el.querySelector('[data-r="va"]').textContent = current.va.toFixed(2);
  }

  bindSegmented(el, 'cv', v => { mode = v; draw(); markVizSeen('curves'); });
  bindRange(el, 'ep', v => String(v), v => { epoch = v; draw(); });
  return watchElement(canvas, draw);
}

function renderSoftmax(el) {
  el.innerHTML =
    vizHeader('Des scores aux probabilités, puis à la perte', 'Entropie croisée : −log p(vraie classe)') +
    `<div class="stage h240" style="min-height:220px"><canvas aria-label="Probabilités softmax par classe"></canvas></div>
    <div class="ctrls">${rangeInput('s0', 'Score « chien »', -3, 3, 0.1, 1.2)}${rangeInput('s1', 'Score « chat »', -3, 3, 0.1, 0.6)}${rangeInput('s2', 'Score « oiseau »', -3, 3, 0.1, -0.4)}</div>
    <div class="ctrls">${segmentedControl('sv', [['0', 'Vraie classe : chien'], ['1', 'chat'], ['2', 'oiseau']], '0')}</div>
    <div class="readout"><span>Probabilité de la vraie classe <b data-r="p"></b></span><span>Perte l <b data-r="l"></b></span></div>
    <p class="caption">Log naturel ici. La diapositive du cours affiche 0,52 : c'est le logarithme en base 10 de 1/0,3, soit environ 1,20 en log naturel.</p>`;

  const canvas = el.querySelector('canvas');
  const classNames = ['chien', 'chat', 'oiseau'];
  const scores = [1.2, 0.6, -0.4];
  let trueClass = 0;

  function draw() {
    const { ctx, width, height } = setupCanvas(canvas);
    const palette = getPalette();

    const exps = scores.map(v => Math.exp(v));
    const sumExp = exps.reduce((a, b) => a + b, 0);
    const probs = exps.map(v => v / sumExp);

    const pad = 34;
    const baseY = height - 40;
    const topY = 26;
    const barWidth = Math.min(90, ((width - 2 * pad) / 3) * 0.55);

    ctx.strokeStyle = rgba(palette.ink3, 0.5);
    ctx.beginPath();
    ctx.moveTo(pad, baseY);
    ctx.lineTo(width - pad, baseY);
    ctx.stroke();

    classNames.forEach((name, idx) => {
      const cx = pad + ((width - 2 * pad) * (idx + 0.5)) / 3;
      const barH = probs[idx] * (baseY - topY);

      ctx.fillStyle = idx === trueClass ? palette.acc : palette.ink3;
      ctx.fillRect(cx - barWidth / 2, baseY - barH, barWidth, barH);

      ctx.fillStyle = palette.ink;
      ctx.textAlign = 'center';
      ctx.font = '13px Inter, system-ui, sans-serif';
      ctx.fillText(`${(probs[idx] * 100).toFixed(0)} %`, cx, baseY - barH - 8);

      ctx.fillStyle = palette.ink2;
      ctx.fillText(name, cx, baseY + 18);
    });

    const trueProb = probs[trueClass];
    el.querySelector('[data-r="p"]').textContent = `${(trueProb * 100).toFixed(1)} %`;
    el.querySelector('[data-r="l"]').textContent = (-Math.log(trueProb)).toFixed(2);
  }

  ['s0', 's1', 's2'].forEach((id, idx) => {
    bindRange(el, id, v => v.toFixed(1), v => {
      scores[idx] = v;
      draw();
      markVizSeen('softmax');
    });
  });
  bindSegmented(el, 'sv', v => { trueClass = +v; draw(); });
  return watchElement(canvas, draw);
}

function renderTransformerStack(el) {
  const blocks = [
    ['Addition et normalisation', 'Connexion résiduelle : l\'entrée du sous-bloc est additionnée à sa sortie, puis normalisée.'],
    ['Réseau feed-forward', 'Le même petit MLP est appliqué indépendamment à chaque position.'],
    ['Addition et normalisation', 'Même principe après le feed-forward.'],
    ['Auto-attention multi-têtes', 'Chaque token pondère l\'information de tous les autres tokens, par plusieurs têtes en parallèle.'],
    ['Plongement + encodage positionnel', 'Chaque token devient un vecteur auquel on ajoute sa position.']
  ];

  el.innerHTML =
    vizHeader('Un bloc Transformer, de haut en bas', 'Cliquez sur une étape') +
    `<div class="stack-diagram" role="group" aria-label="Étapes d'un bloc Transformer">
      <div class="stack-io">Sortie du bloc</div>
      ${blocks.map(([title], i) => `<button type="button" class="blk" data-i="${i}" aria-pressed="false">${title}</button>`).join('')}
      <div class="stack-io">Tokens d'entrée</div>
    </div>
    <p class="caption" data-r="cap">${blocks[3][1]}</p>`;

  el.querySelectorAll('.blk').forEach(btn => {
    btn.addEventListener('click', () => {
      el.querySelectorAll('.blk').forEach(other => other.setAttribute('aria-pressed', other === btn));
      el.querySelector('[data-r="cap"]').textContent = blocks[+btn.dataset.i][1];
      markVizSeen('stack');
    });
  });
}

export const VIZ_EXTRA = {
  splits: renderSplits,
  curves: renderCurves,
  softmax: renderSoftmax,
  stack: renderTransformerStack
};
