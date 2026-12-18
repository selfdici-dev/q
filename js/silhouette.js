// Personnages des exercices : une silhouette pleine (corps arrondi d'une seule
// couleur), le muscle travaillé qui s'allume, et ton matériel dessiné (tapis,
// parallettes, élastique). Le mouvement vient des poses vérifiées de
// js/poses.js (moteur : timeline de js/figures.js) ; ici, on dessine chaque
// image clé et on la joue en boucle (SMIL, sans JavaScript). Immobile si on
// demande de réduire les animations. Logique pure (sans DOM), testée par
// tests/silhouette.test.js.
import { figureFor, focusFor, timeline, frameBox, BONES, VIEW } from './figures.js';
import { POSES } from './poses.js';

const SHOULDER_OUT = 4.2; // de face : écart de chaque épaule au milieu du buste
const HIP_OUT = 2.6;
export const HEAD_R = 5.6;
const PARA_H = 4.5; // hauteur des parallettes : les mains se posent dessus
const r1 = (v) => Math.round(v * 10) / 10;
const pt = (p) => `${r1(p[0])} ${r1(p[1])}`;
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// Les pièces du corps, du fond vers l'avant : [nom, de, à, épaisseur, côté].
// Les noms sont ceux de focusFor (js/figures.js) : c'est ce qui s'allume.
export const PIECES = [
  ['upperArmF', 'shoulderF', 'elbowF', 4.8, 'F'],
  ['forearmF', 'elbowF', 'handF', 3.8, 'F'],
  ['thighF', 'hipF', 'kneeF', 6.4, 'F'],
  ['shinF', 'kneeF', 'footF', 4.6, 'F'],
  ['neck', 'shoulder', 'neckTop', 3.8, ''],
  ['waist', 'hip', 'mid', 7.6, ''],
  ['chest', 'mid', 'shoulder', 8.6, ''],
  ['thighN', 'hipN', 'kneeN', 6.4, 'N'],
  ['shinN', 'kneeN', 'footN', 4.6, 'N'],
  ['upperArmN', 'shoulderN', 'elbowN', 4.8, 'N'],
  ['forearmN', 'elbowN', 'handN', 3.8, 'N'],
];

// De face, les épaules et les hanches s'écartent du milieu.
function spread(j, front) {
  const out = { ...j, shoulderN: j.shoulder, shoulderF: j.shoulder, hipN: j.hip, hipF: j.hip };
  if (!front) return out;
  const ux = (j.shoulder[0] - j.hip[0]) / BONES.torso;
  const uy = (j.shoulder[1] - j.hip[1]) / BONES.torso;
  const wide = Math.abs(uy);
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

// Les points d'une image clé : articulations + milieu du buste + bas de la tête.
export function points(joints, front = false) {
  const j = spread(joints, front);
  const dx = j.head[0] - j.shoulder[0];
  const dy = j.head[1] - j.shoulder[1];
  const len = Math.hypot(dx, dy) || 1;
  j.neckTop = [j.head[0] - (dx / len) * HEAD_R * 0.7, j.head[1] - (dy / len) * HEAD_R * 0.7];
  j.mid = lerp(j.hip, j.shoulder, 0.48);
  return j;
}

// Quel matériel montrer, d'après le nom de l'exercice.
export function gearOf(name = '') {
  return {
    parallettes: /parallettes/i.test(name) && !/pieds sur les parallettes/i.test(name),
    band: /élastique/i.test(name),
  };
}

// Mains posées au sol → posées sur les parallettes (un peu plus haut).
function onParallettes(fig) {
  const lift = (arm) => (arm && !Array.isArray(arm) && arm.to[1] >= VIEW.floor - 0.5 ? { ...arm, to: [arm.to[0], arm.to[1] - PARA_H] } : arm);
  return { ...fig, frames: fig.frames.map((f) => ({ ...f, armN: lift(f.armN), armF: lift(f.armF) })) };
}

// Une parallette sous chaque main posée : une barre et deux pieds.
function parallettes(handsX) {
  const top = VIEW.floor - PARA_H + 2.2;
  return [...new Set(handsX.map((x) => r1(x)))].map((x) => `<path class="sil-gear" d="M${r1(x - 5)} ${r1(top)}H${r1(x + 5)}M${r1(x - 4)} ${r1(top)}L${r1(x - 5.5)} ${VIEW.floor + 0.6}M${r1(x + 4)} ${r1(top)}L${r1(x + 5.5)} ${VIEW.floor + 0.6}"/>`).join('');
}

// Les variantes « genoux » des pompes prennent la pose des pompes sur les genoux.
export function findFigure(name = '') {
  if (/^pompes/i.test(name) && /genoux/i.test(name) && POSES['Pompes sur les genoux'] && !POSES[name]) {
    return { fig: POSES['Pompes sur les genoux'], mirror: false };
  }
  return figureFor(name);
}

const CACHE = new Map();

// Le personnage d'un exercice (son nom complet ou de base), ou '' s'il n'a pas
// de pose. animate : en boucle ; sinon la première pose. target : l'objectif
// de l'exercice (« Épaules · … »), pour allumer le muscle travaillé.
// tight : cadré serré, pour les petites vignettes des listes.
export function silhouetteSVG(name, { animate = true, target = '', tight = false } = {}) {
  const found = name && findFigure(name);
  if (!found) return '';
  const key = `${name}|${animate}|${target}|${tight}`;
  if (CACHE.has(key)) return CACHE.get(key);
  const gear = gearOf(name);
  const fig = gear.parallettes ? onParallettes(found.fig) : found.fig;
  const { mirror } = found;
  const keys = timeline(fig);
  const frames = (animate ? keys : [keys[0]]).map((k) => points(k.joints, !!fig.front));
  const [bx, by, bw, bh] = frameBox(keys, false, 7);
  // Même échelle pour tous : un cadre d'au moins 96 × 60, sol en bas.
  // tight (vignettes) : cadré au plus près du mouvement.
  const h = tight ? Math.max(bh, 34) : Math.max(bh, 60);
  const w = Math.max(bw, h * (tight ? 1.375 : 1.6));
  const x = bx - (w - bw) / 2;
  const y = by + bh - h;
  const moving = animate && fig.frames.length > 1;
  const times = keys.map((k) => r1(k.t * 1000) / 1000).join(';');
  const dur = `${(fig.dur ?? (fig.tempo ? fig.tempo.reduce((a, b) => a + b, 0) + (fig.pause ?? fig.tempo.map(() => 0.25)).reduce((a, b) => a + b, 0) : 2)).toFixed(2)}s`;
  const anim = (attr, values) => (moving && values.some((v) => v !== values[0])
    ? `<animate attributeName="${attr}" dur="${dur}" repeatCount="indefinite" calcMode="linear" keyTimes="${times}" values="${values.join(';')}"/>`
    : '');
  const lit = new Set(focusFor(target));
  const seg = (a, b) => (f) => `M${pt(f[a])}L${pt(f[b])}`;
  const piece = ([pname, a, b, width, side]) => {
    const d = seg(a, b);
    const cls = `sil-body${side === 'F' ? ' sil-far' : ''}${lit.has(pname) ? ' sil-lit' : ''}`;
    return `<path class="${cls}" stroke-width="${width}" d="${d(frames[0])}">${anim('d', frames.map(d))}</path>`;
  };
  const head = `<circle class="sil-body sil-head${lit.has('neck') ? ' sil-lit' : ''}" r="${HEAD_R}" cx="${r1(frames[0].head[0])}" cy="${r1(frames[0].head[1])}">${anim('cx', frames.map((f) => r1(f.head[0])))}${anim('cy', frames.map((f) => r1(f.head[1])))}</circle>`;
  const bandD = (f) => (fig.band ?? []).map(([a, b]) => `M${pt(f[a])}L${pt(f[b])}`).join('');
  const band = gear.band && fig.band ? `<path class="sil-band" d="${bandD(frames[0])}">${anim('d', frames.map(bandD))}</path>` : '';
  const mat = `<rect class="sil-mat" x="${r1(x + 3)}" y="${VIEW.floor + 0.6}" width="${r1(w - 6)}" height="2.4" rx="1.2"/>`;
  const para = gear.parallettes ? parallettes([frames[0].handN[0], frames[0].handF[0]]) : '';
  const far = PIECES.filter((p) => p[4] === 'F').map(piece).join('');
  const near = PIECES.filter((p) => p[4] !== 'F').map(piece).join('');
  const body = `${mat}${para}${far}${band}${near}${head}`;
  const vx = mirror ? VIEW.w - x - w : x;
  const svg = `<svg class="sil" viewBox="${r1(vx)} ${r1(y)} ${r1(w)} ${r1(h)}" aria-hidden="true">${mirror ? `<g transform="translate(${VIEW.w} 0) scale(-1 1)">${body}</g>` : body}</svg>`;
  CACHE.set(key, svg);
  return svg;
}

// L'objectif d'un exercice (pour allumer son muscle), d'après la liste MOVES de js/sport.js.
export function targetFor(name, moves = []) {
  return moves.find((m) => (m.steps ?? []).some((x) => x.name === name))?.target ?? '';
}
