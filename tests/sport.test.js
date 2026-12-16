import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CATS, MOVES, POSTURE, CALM, FORMATS, minutesOf, startOf, levelOf, nextLevel, pickMove, planSession, sessionSteps,
  finishSession, runOf, pace, weekRuns, bodyDue, bodyWeeks, moveById,
} from '../js/sport.js';
import { spokenStep } from '../js/logic.js';

test('sport : les exercices par catégorie, sans crunch inversé ni fessiers', () => {
  for (const c of CATS) assert.ok(MOVES.filter((m) => m.cat === c.id).length >= 3, c.id);
  const names = MOVES.flatMap((m) => m.steps.map((s) => s.name));
  assert.equal(new Set(names).size, names.length); // un nom = un record
  assert.equal(new Set(MOVES.map((m) => m.id)).size, MOVES.length);
  const all = [...names, ...POSTURE.map((x) => x.name), ...CALM.map((x) => x.name)].join(' | ');
  assert.doesNotMatch(all, /crunch inversé|pont fessier|fente|squat|hip thrust|roue/i);
  // gardés, avec le nom de leurs anciens records
  for (const n of ['Pompes (sur parallettes)', 'Russian twist', 'Élévations latérales à l’élastique', 'Pompes pike', 'Pompes serrées (diamant)', 'Rowing penché à l’élastique']) assert.ok(names.includes(n), n);
  for (const m of MOVES) {
    assert.ok(m.target && m.why, m.id);
    for (const s of m.steps) {
      assert.ok(s.how, s.name);
      if (!s.hold) assert.ok(m.unit && s.min > 0 && s.max >= s.min, s.name);
    }
  }
  assert.equal(POSTURE.length, 8);
  assert.equal(CALM.length, 4);
});

test('sport : 15 min (3 + 10 + 2) ou 20 min (4 + 14 + 2), au minuteur', () => {
  const plan = planSession({}, {});
  const len = (steps, kinds) => steps.filter((s) => kinds.includes(s.kind)).reduce((a, s) => a + s.secs, 0);
  const s15 = sessionSteps(plan, 15);
  assert.equal(len(s15, ['warm']), 180);
  assert.equal(len(s15, ['work', 'rest']), 600);
  assert.equal(len(s15, ['calm']), 120);
  const s20 = sessionSteps(plan, 20);
  assert.equal(len(s20, ['warm']), 240);
  assert.equal(len(s20, ['work', 'rest']), 840);
  assert.equal(len(s20, ['calm']), 120);
  assert.equal(minutesOf(20), 20);
  assert.equal(minutesOf(undefined), 15);
  assert.equal(minutesOf(30), 15);
  assert.deepEqual(Object.keys(FORMATS), ['15', '20']);
  // le circuit : poussée, tirage, abdos, en boucle ; chaque effort a son objectif
  const work = s15.filter((s) => s.kind === 'work');
  assert.equal(work.length, 12);
  assert.deepEqual(work.slice(0, 3).map((s) => s.name), plan.moves.map((m) => m.name));
  assert.match(work[0].cue, /^Vise \d+ pompes par tour\./);
  assert.equal(work[11].round, 4);
  assert.equal(s15.filter((s) => s.kind === 'rest').at(-1).cue, 'Ensuite : retour au calme');
  // le coach vocal lit l'objectif ; le retour au calme se dit comme l'échauffement
  assert.match(spokenStep(work[0], null, null), /Vise \d+ pompes par tour\.$/);
  assert.equal(spokenStep(s15.at(-1), null, null), 'Respiration 4-6.');
  // pas d'objectif « Objectif : … » : rien à noter à chaque tour (une question à la fin)
  assert.ok(s15.every((s) => !/^Objectif/.test(s.cue)));
});

test('sport : rotation, jamais la même séance deux fois de suite', () => {
  let sport = {};
  let prev = null;
  const seen = new Set();
  for (let i = 0; i < 20; i++) {
    const plan = planSession(sport, {});
    const ids = plan.moves.map((m) => m.id);
    assert.deepEqual(plan.moves.map((m) => m.cat), ['pousse', 'tirage', 'abdos']);
    if (prev) ids.forEach((id, k) => assert.notEqual(id, prev[k], `séance ${i}`));
    ids.forEach((id) => seen.add(id));
    assert.equal(plan.warm.length, 6);
    prev = ids;
    sport = finishSession(sport, plan, [false, false, false]);
  }
  assert.equal(seen.size, MOVES.length); // tout le monde passe
  assert.equal(sport.n, 20);
  // l'échauffement change aussi
  assert.notDeepEqual(planSession({ n: 0 }, {}).warm, planSession({ n: 1 }, {}).warm);
  assert.equal(pickMove('pousse', {}).id, 'parallettes');
  assert.equal(pickMove('pousse', { used: { parallettes: 0 } }).id, 'classiques');
});

test('sport : progression, +1 répétition si tout est réussi, puis l’étape suivante', () => {
  const m = moveById('parallettes');
  assert.deepEqual(nextLevel(m, { step: 0, reps: 6 }, true), { step: 0, reps: 7 });
  assert.deepEqual(nextLevel(m, { step: 0, reps: 6 }, false), { step: 0, reps: 6 });
  assert.deepEqual(nextLevel(m, { step: 0, reps: 12 }, true), { step: 1, reps: 6 });
  assert.deepEqual(nextLevel(m, { step: 3, reps: 10 }, true), { step: 3, reps: 10 }); // tout en haut
  const h = moveById('hollow');
  assert.deepEqual(nextLevel(h, { step: 0, reps: null }, true), { step: 1, reps: null });
  const p = moveById('planche'); // tenue, puis répétitions
  assert.deepEqual(nextLevel(p, { step: 1, reps: null }, true), { step: 2, reps: 16 });
  // finir une séance range la progression de ses 3 exercices
  const plan = planSession({}, {});
  const after = finishSession({}, plan, [true, false, true]);
  assert.deepEqual(after.prog.parallettes, { step: 0, reps: 7 });
  assert.deepEqual(after.prog.laterales, { step: 0, reps: 10 });
  assert.deepEqual(after.used, { parallettes: 0, laterales: 0, russian: 0 });
  // et la séance suivante avec cet exercice repart de là
  const back = planSession({ ...after, used: {} }, {});
  assert.equal(back.moves[0].reps, 7);
});

test('sport : tes anciens records donnent le niveau de départ', () => {
  const records = { 'Pompes (sur parallettes)#1': { best: 11 }, 'Pompes (sur parallettes)#2': { best: 9 } };
  assert.deepEqual(startOf(moveById('parallettes'), records), { step: 1, reps: 11 });
  assert.deepEqual(startOf(moveById('parallettes'), { 'Pompes (sur parallettes)#1': { best: 40 } }), { step: 1, reps: 12 });
  assert.deepEqual(startOf(moveById('pike'), {}), { step: 0, reps: 3 });
  assert.deepEqual(startOf(moveById('hollow'), { 'Hollow hold genoux pliés#1': { best: 1 } }), { step: 0, reps: null });
  // une progression gardée passe avant ; des données abîmées ne cassent rien
  assert.deepEqual(levelOf(moveById('parallettes'), { prog: { parallettes: { step: 2, reps: 7 } } }, records), { step: 2, reps: 7 });
  assert.deepEqual(levelOf(moveById('parallettes'), { prog: { parallettes: { step: 9 } } }, records), { step: 1, reps: 11 });
  assert.deepEqual(levelOf(moveById('parallettes'), { prog: { parallettes: { step: 0, reps: 'x' } } }, {}), { step: 0, reps: 6 });
});

test('sport : noter une course (durée, distance) et l’allure', () => {
  assert.deepEqual(runOf('32', '5,4'), { min: 32, km: 5.4 });
  assert.deepEqual(runOf(25, ''), { min: 25 });
  assert.equal(runOf('', 3), null);
  assert.equal(runOf(0, 3), null);
  assert.equal(runOf(30, -1), null);
  assert.equal(pace({ min: 30, km: 5 }), '6:00 /km');
  assert.equal(pace({ min: 27.5, km: 5 }), '5:30 /km');
  assert.equal(pace({ min: 30 }), '');
  const state = { days: { '2026-12-14': { run: { min: 30, km: 5 } }, '2026-12-17': { run: { min: 20, km: 3.25 } }, '2026-12-13': { run: { min: 50, km: 9 } } } };
  assert.deepEqual(weekRuns(state, '2026-12-18'), { count: 2, min: 50, km: 8.3 });
});

test('sport : photo et tour de taille une fois par semaine, et leur évolution', () => {
  const state = { days: {
    '2026-12-01': { waist: 82 },
    '2026-12-08': { waist: 81.5, photo: true },
    '2026-12-10': { waist: 81 },
    '2026-12-15': { photo: true },
  } };
  assert.deepEqual(bodyDue(state, '2026-12-16'), { waist: true, photo: false, any: true, monday: '2026-12-14' });
  assert.equal(bodyDue(state, '2026-12-10').any, false);
  assert.equal(bodyDue({ days: {} }, '2026-12-16').photo, true);
  const w = bodyWeeks(state, '2026-12-16');
  assert.deepEqual(w.map((x) => x.monday), ['2026-11-30', '2026-12-07', '2026-12-14']);
  assert.deepEqual(w.map((x) => x.waist), [82, 81, null]);
  assert.deepEqual(w.map((x) => x.diff), [0, -1, null]);
  assert.deepEqual(w.map((x) => x.photo), [null, '2026-12-08', '2026-12-15']);
  assert.equal(bodyWeeks(state, '2026-12-16', 1).length, 1);
});

test('sport : une course notée rapporte autant d’XP qu’une séance', async () => {
  const { totalXP, XP } = await import('../js/logic.js');
  const st = (days) => ({ settings: { startDate: '2026-12-14' }, habits: [], days, lessons: {}, trades: [], books: {}, challenges: {} });
  const without = totalXP(st({ '2026-12-15': {} }));
  assert.equal(totalXP(st({ '2026-12-15': { run: { min: 30, km: 5 } } })) - without, XP.run);
  assert.equal(XP.run, XP.workout);
});
