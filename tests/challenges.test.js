import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHALLENGES, weekOf, weekChallenges, gameBase, challengeStatus, updateChallenges, challengeNews } from '../js/challenges.js';
import { totalXP, XP, addDays, TWO_CHALLENGES_FROM } from '../js/logic.js';
import { ICONS } from '../js/icons.js';

const sp = (t) => t.replace(/\s/g, ' ');
const base = (extra = {}) => ({ settings: { startDate: '2026-10-01' }, habits: [], days: {}, games: {}, ...extra });

test('défis : la semaine va du lundi au dimanche', () => {
  assert.equal(weekOf('2026-10-26'), '2026-10-26'); // lundi
  assert.equal(weekOf('2026-11-01'), '2026-10-26'); // dimanche
  assert.equal(weekOf('2026-11-02'), '2026-11-02');
  assert.equal(weekOf('2027-01-01'), '2026-12-28'); // par-dessus le nouvel an
});

test('défis : trois par semaine (sport, vie, arcade), puis deux sans les jeux, toujours les mêmes pour une semaine, jamais deux fois de suite', () => {
  for (const f of Object.keys(CHALLENGES)) for (const c of CHALLENGES[f]) assert.ok(ICONS[c.icon], `${c.id} : icône`);
  const seen = new Set();
  let prev = null;
  for (let w = '2026-01-05', k = 0; k < 104; w = addDays(w, 7), k++) {
    const list = weekChallenges(w);
    assert.equal(list.length, w >= TWO_CHALLENGES_FROM ? 2 : 3, w);
    assert.ok(CHALLENGES.sport.includes(list[0]) && CHALLENGES.vie.includes(list[1]), w);
    if (list[2]) assert.ok(CHALLENGES.arcade.includes(list[2]), w);
    assert.deepEqual(weekChallenges(w), list); // même semaine, mêmes défis
    if (prev) list.forEach((c, i) => assert.notEqual(c.id, prev[i].id, `${w} : le même que la semaine d’avant`));
    list.forEach((c) => seen.add(c.id));
    prev = list;
  }
  // en deux ans, tous les défis de sport et de vie sortent
  for (const c of [...CHALLENGES.sport, ...CHALLENGES.vie]) assert.ok(seen.has(c.id), c.id);
});

test('défis : l’avancement vient de tes jours de la semaine', () => {
  const week = '2026-11-02';
  // trouve une semaine dont le défi sport est « 4 séances » et le défi vie « 5 matins »
  let w = week;
  while (!(weekChallenges(w)[0].id === 'seances')) w = addDays(w, 7);
  const days = {};
  days[w] = { workouts: ['A'] };
  days[addDays(w, 1)] = { workouts: ['B', 'B'] }; // une fois par jour
  days[addDays(w, 2)] = { workouts: ['M'] }; // M ne compte pas pour « séances »
  days[addDays(w, -1)] = { workouts: ['C'] }; // la semaine d'avant : ne compte pas
  const st = challengeStatus(base({ days }), addDays(w, 2));
  const s = st.list[0];
  assert.equal(s.have, 2);
  assert.equal(s.label, '2 / 4');
  assert.equal(s.done, false);
  assert.equal(st.left, 5); // mercredi : encore 5 jours (mercredi compris)
  days[addDays(w, 3)] = { workouts: ['C'] };
  days[addDays(w, 4)] = { workouts: ['P'] };
  const st2 = challengeStatus(base({ days }), addDays(w, 6));
  assert.equal(st2.list[0].done, true);
  assert.equal(st2.list[0].label, 'Réussi');
  assert.equal(st2.left, 1);
});

test('défis : les semaines d’avant le retrait des jeux ne changent pas', () => {
  // la semaine du 14 décembre 2026 garde son défi d'arcade ; celle du 21, deux défis
  assert.equal(weekChallenges('2026-12-14').length, 3);
  assert.equal(weekChallenges('2026-12-21').length, 2);
  // un record d'arcade de la semaine d'avant le retrait se lit toujours depuis tes données
  assert.equal(gameBase({ serpent: { best: 41 } }).serpent, 41);
});

test('défis : réussi le reste, annoncé une fois, et l’XP suit (+ le bonus des trois)', () => {
  const w = '2026-11-02';
  const before = totalXP(base());
  const one = base({ challenges: { [w]: { base: {}, done: ['seances'] } } });
  assert.equal(totalXP(one) - before, XP.challenge);
  const three = base({ challenges: { [w]: { base: {}, done: ['a', 'b', 'c', 'c'] } } });
  assert.equal(totalXP(three) - before, 3 * XP.challenge + XP.challengeWeek);
  assert.equal(totalXP(base({ challenges: 'cassé' })), before); // données bizarres : rien
  // sans les jeux (depuis le 21 décembre 2026) : deux défis, le bonus pour les deux
  const two = base({ challenges: { '2026-12-21': { base: {}, done: ['a', 'b'] } } });
  assert.equal(totalXP(two) - before, 2 * XP.challenge + XP.challengeWeek);
  const twoBefore = base({ challenges: { '2026-12-14': { base: {}, done: ['a', 'b'] } } });
  assert.equal(totalXP(twoBefore) - before, 2 * XP.challenge); // avant : il fallait les trois
  // un défi réussi qu'on ne t'a pas encore annoncé
  const id = weekChallenges(w)[0].id;
  const s = base({ challenges: { [w]: { base: {}, done: [id] } } });
  assert.deepEqual(challengeNews(s, addDays(w, 2)).fresh.map((c) => c.id), [id]);
  s.challenges[w].told = [id];
  assert.deepEqual(challengeNews(s, addDays(w, 2)).fresh, []);
  // déjà réussi : il le reste, même si les données changent
  assert.equal(challengeStatus(s, addDays(w, 2)).list[0].done, true);
  // rien de neuf : rien à enregistrer
  assert.equal(updateChallenges(s, addDays(w, 2)), null);
});

test('défis : la semaine d’avant se termine même si Cap n’a pas été ouvert le dimanche', () => {
  let w = '2026-11-02';
  while (weekChallenges(w)[0].id !== 'mobilite') w = addDays(w, 7);
  const days = { [addDays(w, 5)]: { workouts: ['M'] }, [addDays(w, 6)]: { workouts: ['M'] } };
  const state = base({ days, challenges: { [w]: { base: {} } } });
  const up = updateChallenges(state, addDays(w, 8)); // le mardi d'après
  assert.ok(up[w].done.includes('mobilite'));
});

test('défis : à partir du 21 décembre 2026, ceux de la séance du jour et de la course', () => {
  const sport = (w) => CHALLENGES.sport.filter((c) => (!c.from || w >= c.from) && (!c.until || w < c.until)).map((c) => c.id);
  assert.deepEqual(sport('2026-12-14'), ['seances', 'boxe', 'bouger', 'mobilite']);
  assert.deepEqual(sport('2026-12-21'), ['seances-jour', 'reussies', 'courses', 'km', 'bilan-corps', 'actif']);
  const c = (id) => CHALLENGES.sport.find((x) => x.id === id);
  const week = [
    { workouts: ['S'], sport: [{ m: ['a', 'b', 'c'], ok: [true, true, true] }], waist: 81 },
    { run: { min: 30, km: 5.6 } },
    { workouts: ['S', 'S'], sport: [{ m: ['a', 'b', 'c'], ok: [true, false, true] }, { m: ['a', 'b', 'c'], ok: [] }] },
    { run: { min: 25, km: 4.6 }, photo: true },
    { workouts: ['M'] }, // une ancienne M ne compte pas
    {},
  ];
  assert.equal(c('seances-jour').count(week), 2);
  assert.equal(c('reussies').count(week), 1); // tout réussi une seule fois (pas de réponse : ne compte pas)
  assert.equal(c('courses').count(week), 2);
  assert.equal(c('km').count(week), 10);
  assert.equal(c('bilan-corps').count(week), 2);
  assert.equal(c('actif').count(week), 4);
  assert.equal(c('bilan-corps').count([{ photo: true }]), 1);
});
