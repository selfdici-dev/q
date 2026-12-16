import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TROPHIES, trophyStats, trophyStatus, newTrophies } from '../js/trophies.js';
import { DECORS } from '../js/decors.js';
import { ICONS } from '../js/icons.js';

test('trophées : des identifiants uniques, bronze, argent ou or, une icône qui existe', () => {
  assert.equal(new Set(TROPHIES.map((t) => t.id)).size, TROPHIES.length);
  assert.ok(TROPHIES.length >= 25);
  for (const t of TROPHIES) {
    assert.ok(['bronze', 'argent', 'or'].includes(t.tier), t.id);
    assert.ok(ICONS[t.icon], `${t.id} : icône ${t.icon}`);
    assert.ok(t.name && t.desc && t.group && t.need.n > 0, t.id);
  }
  // le trophée « tous les décors » suit le nombre de décors
  assert.equal(TROPHIES.find((t) => t.id === 'd17').need.n, DECORS.length);
});

test('trophées : gagnés au seuil exact, progression affichée, chiffres bizarres à zéro', () => {
  const at = (stats, id, seen) => trophyStatus(stats, seen).find((t) => t.id === id);
  assert.equal(at({ workouts: 9 }, 's10').earned, false);
  assert.equal(at({ workouts: 9 }, 's10').label, '9 / 10 séances');
  assert.equal(at({ workouts: 10 }, 's10').earned, true);
  assert.equal(at({ workouts: 10 }, 's10').label, '10 séances');
  assert.equal(at({ level: 4 }, 'lv5').label, 'niveau 4 / 5');
  assert.equal(at({ chain: 2 }, 'ch3').label, '2 / 3 jours de chaîne');
  for (const junk of [{}, undefined, { workouts: -3 }, { workouts: 'x' }]) {
    assert.ok(trophyStatus(junk).every((t) => !t.earned && t.pct >= 0 && t.pct <= 1 && !/NaN/.test(t.label)));
  }
});

test('trophées : déjà gagné, il le reste (même si la chaîne casse) ; annoncé une seule fois', () => {
  const stats = { chain: 8, workouts: 1 };
  assert.deepEqual(newTrophies([], stats).map((t) => t.id), ['s1', 'ch3', 'ch7']);
  assert.deepEqual(newTrophies(['s1', 'ch3'], stats).map((t) => t.id), ['ch7']);
  // la chaîne retombe à 0 : les trophées vus restent gagnés
  const after = trophyStatus({ chain: 0, workouts: 1 }, ['s1', 'ch3', 'ch7']);
  assert.equal(after.find((t) => t.id === 'ch7').earned, true);
  assert.deepEqual(newTrophies(['s1', 'ch3', 'ch7'], { chain: 0, workouts: 1 }), []);
  assert.deepEqual(newTrophies(null, {}), []);
});

test('trophées : les chiffres viennent de tes données (chaîne, décors)', () => {
  const days = {};
  for (const k of ['2026-10-01', '2026-10-02', '2026-10-03', '2026-10-04']) days[k] = { habits: { a: 1 }, workouts: ['A'] };
  const state = { settings: { startDate: '2026-10-01' }, habits: [{ id: 'a', name: 'A' }], days };
  const s = trophyStats(state, '2026-10-04');
  assert.equal(s.chain, 4);
  assert.equal(s.workouts, 4);
  const won = trophyStatus(s).filter((t) => t.earned).map((t) => t.id);
  for (const id of ['s1', 'ch3']) assert.ok(won.includes(id), id);
  // sans date de départ : zéro partout, sans erreur
  const empty = trophyStats({ settings: {}, habits: [], days: {} }, '2026-10-04');
  assert.equal(empty.chain, 0);
});

test('trophées des jeux retirés : plus à gagner, mais ceux déjà gagnés restent (et comptent pour ton double)', () => {
  const retired = TROPHIES.filter((t) => t.retired);
  assert.ok(retired.length >= 15 && retired.every((t) => t.group === 'Jeux'));
  // même avec de vieux records, ils ne se gagnent plus
  const stats = { blocs: 9999, echo: 50, echecsCoriace: 3 };
  assert.ok(trophyStatus(stats).filter((t) => t.retired).every((t) => !t.earned));
  assert.deepEqual(newTrophies([], stats).filter((t) => t.retired), []);
  // déjà annoncés : toujours gagnés
  const after = trophyStatus({}, ['g-blocs', 'g-coriace']);
  assert.deepEqual(after.filter((t) => t.retired && t.earned).map((t) => t.id), ['g-blocs', 'g-coriace']);
});
