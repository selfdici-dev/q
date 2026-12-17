// Pictogrammes des exercices : des lignes simples, le même trait partout
// (tête ronde, buste, bras et jambes en segments aux bouts arrondis). Le
// mouvement vient des poses déjà vérifiées de js/poses.js (moteur : timeline
// de js/figures.js) ; ici, on ne fait que dessiner chaque image clé au trait
// et la jouer en boucle (SMIL, sans JavaScript). Immobile si on demande de
// réduire les animations. Logique pure (sans DOM), testée par tests/picto.test.js.
import { figureFor, timeline, frameBox, BONES, VIEW } from './figures.js';

const SHOULDER_OUT = 3.9; // de face : écart de chaque épaule au milieu du buste
const HIP_OUT = 2.3;
const HEAD_R = 4.4;
const r1 = (v) => Math.round(v * 10) / 10;
const pt = (p) => `${r1(p[0])} ${r1(p[1])}`;

// De face, les épaules et les hanches s'écartent du milieu (sinon les deux
// bras partiraient du même point).
function spread(j, front) {
  if (!front) return { ...j, shoulderN: j.shoulder, shoulderF: j.shoulder, hipN: j.hip, hipF: j.hip };
  const ux = (j.shoulder[0] - j.hip[0]) / BONES.torso;
  const uy = (j.shoulder[1] - j.hip[1]) / BONES.torso;
  const wide = Math.abs(uy);
  const out = { ...j };
  for (const [side, sg] of [['N', wide], ['F', -wide]]) {
    const a = [-uy * SHOULDER_OUT * sg, ux * SHOULDER_OUT * sg];
    const l = [-uy * HIP_OUT * sg, 0];
    out[`shoulder${side}`] = [j.shoulder[0] + a[0], j.shoulder[1] + a[1]];
    out[`hip${side}`] = [j.hip[0] + l[0], j.hip[1] + l[1]];
    for (const k of [`elbow${side}`, `hand${side}`]) out[k] = [j[k][0] + a[0], j[k][1] + a[1]];
    for (const k of [`knee${side}`, `foot${side}`]) out[k] = [j[k][0] + l[0], j[k][1] + l[1]];
  }
  return out;
}

// Les traits d'une image clé : chemins (d) et centre de la tête.
export function strokes(joints, front = false) {
  const j = spread(joints, front);
  const dx = j.head[0] - j.shoulder[0];
  const dy = j.head[1] - j.shoulder[1];
  const len = Math.hypot(dx, dy) || 1;
  const neckTop = [j.head[0] - (dx / len) * HEAD_R, j.head[1] - (dy / len) * HEAD_R];
  const torso = front
    ? `M${pt(j.hip)}L${pt(j.shoulder)}L${pt(neckTop)}M${pt(j.shoulderN)}L${pt(j.shoulderF)}`
    : `M${pt(j.hip)}L${pt(j.shoulder)}L${pt(neckTop)}`;
  return {
    torso,
    armN: `M${pt(j.shoulderN)}L${pt(j.elbowN)}L${pt(j.handN)}`,
    armF: `M${pt(j.shoulderF)}L${pt(j.elbowF)}L${pt(j.handF)}`,
    legN: `M${pt(j.hipN)}L${pt(j.kneeN)}L${pt(j.footN)}`,
    legF: `M${pt(j.hipF)}L${pt(j.kneeF)}L${pt(j.footF)}`,
    head: [r1(j.head[0]), r1(j.head[1])],
    band: (pairs = []) => pairs.map(([a, b]) => `M${pt(j[a])}L${pt(j[b])}`).join(''),
  };
}

const CACHE = new Map();

// Le pictogramme d'un exercice (son nom complet ou de base), ou '' s'il n'a
// pas de pose. animate : en boucle ; sinon la première pose.
export function pictoSVG(name, { animate = true } = {}) {
  const found = name && figureFor(name);
  if (!found) return '';
  const key = `${name}|${animate}`;
  if (CACHE.has(key)) return CACHE.get(key);
  const { fig, mirror } = found;
  const keys = timeline(fig);
  const frames = (animate ? keys : [keys[0]]).map((k) => strokes(k.joints, !!fig.front));
  const [bx, by, bw, bh] = frameBox(keys, false, 6);
  // Même échelle pour tous (même trait, même tête) : un cadre d'au moins
  // 96 × 60, sol en bas, centré sur le mouvement.
  const h = Math.max(bh, 60);
  const w = Math.max(bw, h * 1.6);
  const x = bx - (w - bw) / 2;
  const y = by + bh - h;
  const moving = animate && fig.frames.length > 1;
  const times = keys.map((k) => r1(k.t * 1000) / 1000).join(';');
  const dur = `${(fig.dur ?? (fig.tempo ? fig.tempo.reduce((a, b) => a + b, 0) + (fig.pause ?? fig.tempo.map(() => 0.25)).reduce((a, b) => a + b, 0) : 2)).toFixed(2)}s`;
  const anim = (attr, values) => (moving && values.some((v) => v !== values[0])
    ? `<animate attributeName="${attr}" dur="${dur}" repeatCount="indefinite" keyTimes="${times}" values="${values.join(';')}"/>`
    : '');
  const path = (k, cls) => `<path class="${cls}" d="${frames[0][k]}">${anim('d', frames.map((f) => f[k]))}</path>`;
  const bands = fig.band ? `<path class="pc-band" d="${frames[0].band(fig.band)}">${anim('d', frames.map((f) => f.band(fig.band)))}</path>` : '';
  const head = `<circle class="pc-head" r="${HEAD_R}" cx="${frames[0].head[0]}" cy="${frames[0].head[1]}">${anim('cx', frames.map((f) => f.head[0]))}${anim('cy', frames.map((f) => f.head[1]))}</circle>`;
  const floor = `<path class="pc-floor" d="M${r1(x + 4)} ${VIEW.floor + 1.6}H${r1(x + w - 4)}"/>`;
  const body = `${path('armF', 'pc-far')}${path('legF', 'pc-far')}${bands}${path('legN', 'pc-near')}${path('torso', 'pc-near')}${path('armN', 'pc-near')}${head}`;
  // en miroir (côté gauche), le cadre se retourne avec le dessin
  const vx = mirror ? VIEW.w - x - w : x;
  const svg = `<svg class="picto" viewBox="${r1(vx)} ${r1(y)} ${r1(w)} ${r1(h)}" aria-hidden="true">${mirror ? `<g transform="translate(${VIEW.w} 0) scale(-1 1)">${floor}${body}</g>` : floor + body}</svg>`;
  CACHE.set(key, svg);
  return svg;
}
