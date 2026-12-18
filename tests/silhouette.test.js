import { test } from 'node:test';
import assert from 'node:assert/strict';
import { silhouetteSVG, gearOf, targetFor, findFigure, PIECES } from '../js/silhouette.js';
import { MOVES, POSTURE, CALM } from '../js/sport.js';

test('chaque exercice de la séance a son personnage', () => {
  const names = [...MOVES.flatMap((m) => m.steps.map((s) => s.name)), ...POSTURE.map((x) => x.name), ...CALM.map((x) => x.name)];
  for (const n of names) {
    const svg = silhouetteSVG(n, { animate: false });
    assert.match(svg, /^<svg class="sil"/, n);
    assert.equal((svg.match(/class="sil-body/g) ?? []).length, PIECES.length + 1, n); // 11 pièces + la tête
  }
});

test('le muscle travaillé s’allume', () => {
  const svg = silhouetteSVG('Pompes', { animate: false, target: 'Pectoraux, épaules et triceps' });
  assert.ok(svg.includes('sil-lit'));
  assert.ok(!silhouetteSVG('Pompes', { animate: false }).includes('sil-lit'));
});

test('le matériel : tapis toujours, parallettes et élastique selon le nom', () => {
  assert.deepEqual(gearOf('Pompes (sur parallettes)'), { parallettes: true, band: false });
  assert.deepEqual(gearOf('Pompes déclinées (pieds sur les parallettes)'), { parallettes: false, band: false });
  assert.deepEqual(gearOf('Rowing penché à l’élastique'), { parallettes: false, band: true });
  assert.ok(silhouetteSVG('Pompes (sur parallettes)', { animate: false }).includes('sil-gear'));
  assert.ok(silhouetteSVG('Rowing penché à l’élastique', { animate: false }).includes('sil-band'));
  assert.ok(silhouetteSVG('Pompes', { animate: false }).includes('sil-mat'));
});

test('animé en boucle, ou immobile', () => {
  assert.ok(silhouetteSVG('Pompes').includes('<animate'));
  assert.ok(!silhouetteSVG('Pompes', { animate: false }).includes('<animate'));
  assert.equal(silhouetteSVG('Exercice inconnu'), '');
});

test('les pompes « genoux » prennent la pose sur les genoux ; objectif retrouvé', () => {
  assert.equal(findFigure('Pompes serrées (genoux)').fig, findFigure('Pompes sur les genoux').fig);
  assert.match(targetFor('Pompes (sur parallettes)', MOVES), /Pectoraux/);
  assert.equal(targetFor('inconnu', MOVES), '');
});

test('vignette : cadré plus serré que le grand personnage', () => {
  const vb = (svg) => svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  assert.ok(vb(silhouetteSVG('Pompes', { animate: false, tight: true }))[3] <= vb(silhouetteSVG('Pompes', { animate: false }))[3]);
});
