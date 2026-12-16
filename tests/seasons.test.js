import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SEASONS, seasonYear, seasonOn, seasonWorkouts, dateFr } from '../js/seasons.js';
import { trophyStats, trophyStatus } from '../js/trophies.js';

const S = Object.fromEntries(SEASONS.map((s) => [s.id, s]));
const sp = (t) => t.replace(/\s/g, ' '); // espaces fines du français

// Chaque balise ouverte est refermée, dans l'ordre (sinon le dessin casse).
function wellFormed(svg) {
  const stack = [];
  for (const [, close, name, self] of svg.matchAll(/<(\/?)([a-zA-Z]+)\b[^>]*?(\/?)>/g)) {
    if (self) continue;
    if (!close) stack.push(name);
    else if (stack.pop() !== name) return false;
  }
  return stack.length === 0;
}
const ids = (svg) => [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
const refsOk = (svg) => [...svg.matchAll(/url\(#([^)]+)\)/g)].every(([, ref]) => ids(svg).includes(ref));

test('saisons : Halloween, Noël, printemps, été, bornes comprises ; Noël passe le nouvel an', () => {
  assert.deepEqual(SEASONS.map((s) => s.id), ['halloween', 'noel', 'printemps', 'ete']);
  assert.equal(seasonYear(S.halloween, '2026-10-14'), null);
  assert.equal(seasonYear(S.halloween, '2026-10-15'), 2026);
  assert.equal(seasonYear(S.halloween, '2026-11-05'), 2026);
  assert.equal(seasonYear(S.halloween, '2026-11-06'), null);
  assert.equal(seasonYear(S.noel, '2026-11-30'), null);
  assert.equal(seasonYear(S.noel, '2026-12-01'), 2026);
  assert.equal(seasonYear(S.noel, '2027-01-06'), 2026); // le Noël de 2026 finit en janvier 2027
  assert.equal(seasonYear(S.noel, '2027-01-07'), null);
  assert.equal(seasonYear(S.printemps, '2027-03-20'), 2027);
  assert.equal(seasonYear(S.printemps, '2027-05-01'), null);
  assert.equal(seasonYear(S.ete, '2027-08-31'), 2027);
  assert.equal(seasonYear(S.ete, '2027-09-01'), null);
  for (const junk of [undefined, null, '', 'abc', '2026-1-5']) assert.equal(seasonOn(junk), null, String(junk));
  // jamais deux saisons le même jour
  for (let d = new Date(Date.UTC(2026, 0, 1)); d < new Date(Date.UTC(2028, 0, 1)); d.setUTCDate(d.getUTCDate() + 1)) {
    const key = d.toISOString().slice(0, 10);
    assert.ok(SEASONS.filter((s) => seasonYear(s, key) !== null).length <= 1, key);
  }
  assert.equal(sp(dateFr([12, 1])), '1er décembre');
  assert.equal(sp(dateFr([10, 15])), '15 octobre');
});

test('saisons : tes séances pendant la saison (sans M, une fois par jour), la meilleure année', () => {
  const days = {
    '2025-10-20': { workouts: ['A'] }, '2025-10-21': { workouts: ['B'] },
    '2026-10-16': { workouts: ['A', 'A'] }, '2026-10-20': { workouts: ['C'] }, '2026-11-02': { workouts: ['B'] }, '2026-11-03': { workouts: ['M'] },
    '2026-11-06': { workouts: ['A'] }, // hors saison
    '2026-12-30': { workouts: ['B'] }, '2027-01-02': { workouts: ['A'] }, // le même Noël
  };
  assert.deepEqual(seasonWorkouts(days), { halloween: 3, noel: 2, printemps: 0, ete: 0 });
  assert.deepEqual(seasonWorkouts(undefined), { halloween: 0, noel: 0, printemps: 0, ete: 0 });
  // et le trophée de saison suit
  for (let k = 0; k < 6; k++) days[`2026-10-${22 + k}`] = { workouts: ['A'] };
  const s = trophyStats({ settings: {}, habits: [], days }, '2026-11-01');
  assert.equal(s.halloween, 9);
  const tr = trophyStatus(s);
  assert.equal(tr.find((t) => t.id === 'saison-halloween').earned, true);
  assert.equal(tr.find((t) => t.id === 'saison-noel').label, '2 / 10 séances pendant la saison');
});

