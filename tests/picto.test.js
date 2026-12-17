import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pictoSVG, strokes } from '../js/picto.js';
import { MOVES, POSTURE, CALM } from '../js/sport.js';
import { solve } from '../js/figures.js';

const names = [...MOVES.flatMap((m) => m.steps.map((s) => s.name)), ...POSTURE.map((p) => p.name), ...CALM.map((c) => c.name)];

test('pictogrammes : chaque geste de la séance a le sien, au même trait', () => {
  for (const n of names) {
    const svg = pictoSVG(n);
    assert.match(svg, /^<svg class="picto" viewBox="[-\d. ]+"/, n);
    assert.equal((svg.match(/class="pc-head"/g) ?? []).length, 1, n);
    assert.equal((svg.match(/class="pc-near"/g) ?? []).length, 3, n); // jambe, buste, bras proches
    assert.equal((svg.match(/class="pc-far"/g) ?? []).length, 2, n);
    const [, , w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    assert.ok(h >= 60 && w >= h * 1.6 - 0.2, `${n} : même échelle pour tous`);
  }
  assert.equal(pictoSVG('Exercice inconnu'), '');
});

test('pictogrammes : léger mouvement en boucle, immobiles si on réduit les animations', () => {
  const moving = pictoSVG('Pompes');
  assert.match(moving, /<animate attributeName="d"[^>]*repeatCount="indefinite"/);
  const anim = moving.match(/keyTimes="([^"]+)" values="([^"]+)"/);
  assert.equal(anim[1].split(';').length, anim[2].split(';').length);
  assert.doesNotMatch(pictoSVG('Pompes', { animate: false }), /<animate/);
});

test('pictogrammes : de face, les deux épaules s\'écartent du milieu', () => {
  const j = solve({ at: [60, 50], torso: -90, armN: [90, 90], armF: [90, 90], legN: [90, 90], legF: [90, 90] });
  const side = strokes(j, false);
  const front = strokes(j, true);
  assert.equal(side.armN, side.armF);
  assert.notEqual(front.armN, front.armF);
});
