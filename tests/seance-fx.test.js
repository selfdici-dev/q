import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ringFill, rollDigits, dust, countAt } from '../js/seance-fx.js';

test('séance : l’anneau se remplit de 0 à 1 pendant l’étape', () => {
  assert.equal(ringFill(30, 30), 0);
  assert.equal(ringFill(15, 30), 0.5);
  assert.equal(ringFill(0, 30), 1);
  assert.equal(ringFill(-2, 30), 1); // jamais au-delà
  assert.equal(ringFill(40, 30), 0);
  assert.equal(ringFill(5, 0), 0); // étape sans durée
});

test('séance : seuls les chiffres qui changent défilent', () => {
  assert.deepEqual(rollDigits('18', '17').map((d) => d.changed), [false, true]);
  assert.deepEqual(rollDigits('1:00', '0:59').map((d) => d.changed), [true, false, true, true]);
  assert.deepEqual(rollDigits('10', '9'), [{ ch: '9', changed: true }]);
  assert.deepEqual(rollDigits('', '30').map((d) => d.changed), [true, true]);
  assert.equal(rollDigits('5', '5')[0].changed, false);
});

test('séance : la poussière de lumière est stable et a de la profondeur', () => {
  const a = dust(18, 7);
  assert.equal(a.length, 18);
  assert.deepEqual(a, dust(18, 7)); // même dessin à chaque fois
  for (const p of a) {
    assert.ok(p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100);
    assert.ok(p.delay <= 0);
  }
  const near = a.filter((p) => p.depth === 2);
  const far = a.filter((p) => p.depth === 0);
  // les grains proches sont plus gros et plus rapides que les lointains
  assert.ok(Math.max(...near.map((p) => p.dur)) < Math.min(...far.map((p) => p.dur)));
  assert.ok(near[0].size > far[0].size);
});

test('séance : les nombres de la fin montent jusqu’à leur valeur', () => {
  assert.equal(countAt(30, 0), 0);
  assert.equal(countAt(30, 1), 30);
  assert.equal(countAt(30, 2), 30);
  assert.ok(countAt(30, 0.5) > 15); // départ rapide
});

test('shortCue : une consigne courte, en une ligne', async () => {
  const { shortCue } = await import('../js/seance-fx.js');
  assert.equal(shortCue('Debout, bras tendus sur les côtés : petits cercles. Change de sens.'), 'Debout, bras tendus sur les côtés');
  assert.equal(shortCue('Dos droit. Respire.'), 'Dos droit');
  assert.ok(shortCue('Allongé sur le dos, genoux pliés, pieds au sol, bras le long du corps, paumes vers le bas').length <= 48);
  assert.equal(shortCue(undefined), '');
});
