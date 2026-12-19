import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ZONES, WORKED, workedBy, labels, muscleMapSVG } from '../js/muscles.js';
import { MOVES, POSTURE, CALM } from '../js/sport.js';

test('chaque exercice a ses muscles, avec des zones qui existent', () => {
  const names = [...MOVES.flatMap((m) => m.steps.map((s) => s.name)), ...POSTURE.map((p) => p.name), ...CALM.map((c) => c.name)];
  // la respiration ne travaille aucun muscle : pas de carte pour elle
  for (const name of names.filter((n) => !n.startsWith('Respiration'))) {
    const w = workedBy(name, MOVES);
    assert.ok(w.primary.length > 0, `pas de muscle principal : ${name}`);
    for (const id of [...w.primary, ...w.secondary]) assert.ok(ZONES[id], `zone inconnue ${id} (${name})`);
  }
});

test('un muscle est principal ou secondaire, pas les deux', () => {
  for (const [k, w] of Object.entries(WORKED)) {
    assert.ok(!w.primary.some((id) => w.secondary.includes(id)), k);
  }
});

test('exercice inconnu : aucun muscle', () => {
  assert.deepEqual(workedBy('Inconnu', MOVES), { primary: [], secondary: [] });
});

test('les noms des muscles', () => {
  assert.equal(labels(['pecs', 'triceps']), 'Pectoraux, Triceps');
});

test('la carte colore les principaux en rouge (m1) et les secondaires en jaune (m2)', () => {
  const svg = muscleMapSVG({ primary: ['pecs'], secondary: ['triceps'] });
  assert.match(svg, /data-m="pecs"[^>]*class="mz m1"|class="mz m1"[^>]*data-m="pecs"/);
  assert.match(svg, /data-m="triceps"[^>]*class="mz m2"|class="mz m2"[^>]*data-m="triceps"/);
  assert.match(svg, /data-m="dos"[^>]*class="mz m0"|class="mz m0"[^>]*data-m="dos"/);
  assert.match(svg, /Pectoraux/);
  assert.doesNotMatch(muscleMapSVG({ primary: ['pecs'] }, { legend: false }), /figcaption/);
});

test('la vignette montre le côté des muscles principaux', async () => {
  const { bestSide, muscleThumbSVG } = await import('../js/muscles.js');
  assert.equal(bestSide({ primary: ['pecs'] }), 'face');
  assert.equal(bestSide({ primary: ['dos', 'epaules-arr'] }), 'dos');
  assert.equal(bestSide({ primary: ['epaules'] }), 'face');
  assert.match(muscleThumbSVG({ primary: ['dos'] }), /mb-dos/);
  assert.equal((muscleThumbSVG({ primary: ['pecs'] }).match(/mb-face|mb-dos/g) ?? []).length, 1);
});

test('vignette : cadrée sur le haut du corps si les jambes ne travaillent pas', async () => {
  const { muscleThumbSVG } = await import('../js/muscles.js');
  assert.match(muscleThumbSVG({ primary: ['pecs'] }), /viewBox="8 0 84 124"/);
  assert.match(muscleThumbSVG({ primary: ['abdos'], secondary: ['quadriceps'] }), /viewBox="6 0 88 216"/);
});
