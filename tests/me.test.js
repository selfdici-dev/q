import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ME_GROUPS, meSummary } from '../js/me.js';

const base = (days = {}, compass) => ({
  settings: { startDate: '2026-12-07' }, habits: [{ id: 'a', name: 'A' }], days, lessons: {}, books: {}, compass,
});

test('Moi : les groupes couvrent chaque sous-onglet une seule fois (sauf Réglages)', () => {
  const ids = ME_GROUPS.flatMap((g) => g.tabs);
  assert.deepEqual([...ids].sort(), ['argent', 'bilan', 'boussole', 'livres', 'programme']);
  assert.equal(new Set(ids).size, ids.length);
});

test('Moi : l’essentiel (semaine, chaîne, sprint, niveau, bilan)', () => {
  // mercredi 16 décembre, départ le lundi 7 : semaine 2, sprint 2 jour 3
  const days = { '2026-12-14': { habits: { a: 1 } }, '2026-12-15': { habits: { a: 1 } } };
  const s = meSummary(base(days), '2026-12-16');
  assert.equal(s.week, 2);
  assert.equal(s.chain, 2);
  assert.deepEqual(s.sprint, { number: 2, of: 12, day: 3, valid: 2 });
  assert.equal(s.level, 1);
  assert.equal(s.compass.done, false);
  assert.equal(s.compass.overall, null);
});

test('Moi : la semaine plafonne à 12 et le bilan rempli donne sa note', () => {
  const compass = { checks: { '2027-04-26': { sommeil: 4, moral: 2 } } };
  const s = meSummary(base({}, compass), '2027-04-28');
  assert.equal(s.week, 12);
  assert.equal(s.compass.done, true);
  assert.equal(s.compass.overall, 75);
});
