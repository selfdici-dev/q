import { test } from 'node:test';
import assert from 'node:assert/strict';
import { backupStatus, validateBackup } from '../js/backup.js';

test('rappel de sauvegarde après 7 jours sans export', () => {
  const st = (lastExport) => ({ settings: { startDate: '2026-09-01', lastExport } });
  // export le 1er octobre à 10 h (heure locale)
  const at = new Date(2026, 9, 1, 10).toISOString();
  assert.deepEqual(backupStatus(st(at), '2026-10-08'), { never: false, days: 7, overdue: false });
  assert.deepEqual(backupStatus(st(at), '2026-10-09'), { never: false, days: 8, overdue: true });
  // export à 2 h du matin : compte pour la veille (la journée finit à 4 h)
  assert.equal(backupStatus(st(new Date(2026, 9, 2, 2).toISOString()), '2026-10-09').days, 8);
  // jamais exporté : on compte depuis la date de départ
  assert.deepEqual(backupStatus(st(null), '2026-09-05'), { never: true, days: 4, overdue: false });
  assert.equal(backupStatus(st(null), '2026-09-09').overdue, true);
  assert.equal(backupStatus(st('pas une date'), '2026-09-09').never, true);
});

const good = () => ({
  version: 1,
  settings: { startDate: '2026-09-01', lastExport: null },
  habits: [{ id: 'a', name: 'Lire' }, { id: 'b', name: 'Bouger' }],
  rules: ['Si X, alors Y'],
  days: {
    '2026-09-02': { ids: ['a', 'b'], habits: { a: 1, b: 2 }, weight: 74.5, bed: '00:30', wake: '08:00', workouts: ['A'], snacks: [], meals: [{ f: 'poulet', n: 1.5, kcal: 190, p: 37 }] },
    '2026-09-01': { habits: { a: 0 }, weight: null, bed: '' },
  },
  trades: [],
  lessons: {},
});

test('sauvegarde valide : acceptée, avec un résumé', () => {
  const r = validateBackup(good());
  assert.equal(r.ok, true);
  assert.deepEqual(r.info, { days: 2, habits: 2, first: '2026-09-01', last: '2026-09-02' });
});

test('records de la borne d’arcade : acceptés', () => {
  const r = validateBackup({ ...good(), games: { blocs: { best: 540, plays: 3, lines: 21, cur: null }, calc: { best: 18, plays: 2, streak: 9 } } });
  assert.equal(r.ok, true);
});

test('boussole (bilans, qui tu veux devenir, vrai ou bullshit) : acceptée', () => {
  const r = validateBackup({ ...good(), compass: { checks: { '2026-11-23': { sommeil: 2, at: '2026-11-28' } }, vision: { values: ['Liberté'], wish: 'permis' }, myths: { mewing: 'faux' } } });
  assert.equal(r.ok, true);
});

test('ancienne sauvegarde (sans ids ni réglages) : acceptée', () => {
  const r = validateBackup({ habits: [{ id: 'a', name: 'Lire' }], days: { '2026-09-01': { habits: { a: 1 } } } });
  assert.equal(r.ok, true);
});

test('fichiers invalides : refusés avec une raison', () => {
  const broken = [
    null, [], 'texte', 42,
    { days: {} },
    { habits: [], days: [] },
    { ...good(), habits: [{ id: 'a' }] },
    { ...good(), habits: [{ id: 'a', name: 'x' }, { id: 'a', name: 'y' }] },
    { ...good(), days: { '2026-13-01': {} } },
    { ...good(), days: { '2026-02-30': {} } },
    { ...good(), days: { '2026-09-01': { habits: { a: 3 } } } },
    { ...good(), days: { '2026-09-01': { proteinG: 'beaucoup' } } },
    { ...good(), days: { '2026-09-01': { weight: '74 kg' } } },
    { ...good(), days: { '2026-09-01': { bed: 'tard' } } },
    { ...good(), days: { '2026-09-01': { workouts: 'A' } } },
    { ...good(), days: { '2026-09-01': { meals: 'poulet' } } },
    { ...good(), days: { '2026-09-01': { meals: [{ f: 'poulet', n: 'deux', kcal: 190, p: 37 }] } } },
    { ...good(), settings: { startDate: 'hier' } },
    { ...good(), settings: { startDate: '2026-09-01', wakePlanStart: 'demain' } },
    { ...good(), settings: { startDate: '2026-09-01', wakeTarget: 'tôt' } },
    { ...good(), rules: 'une règle' },
    { ...good(), trades: {} },
    { ...good(), wealth: [] },
    { ...good(), games: [] },
    { ...good(), compass: [] },
    { ...good(), compass: 'boussole' },
  ];
  for (const data of broken) {
    const r = validateBackup(data);
    assert.equal(r.ok, false, JSON.stringify(data));
    assert.match(r.error, /^Ce fichier n’est pas une sauvegarde Cap valide : .+\.$/);
  }
});

test('la vérification ne modifie pas le fichier', () => {
  const data = good();
  const copy = structuredClone(data);
  validateBackup(data);
  assert.deepEqual(data, copy);
});

test('créatine : une case vraie ou fausse, rien d’autre', () => {
  const ok = good();
  ok.days['2026-09-02'].creatine = true;
  ok.days['2026-09-01'].creatine = false;
  assert.equal(validateBackup(ok).ok, true);
  const bad = good();
  bad.days['2026-09-02'].creatine = 'oui';
  const r = validateBackup(bad);
  assert.equal(r.ok, false);
  assert.match(r.error, /creatine/);
});

test('sport : course, séance du jour et photo de la semaine lisibles, rien d’autre', () => {
  const ok = good();
  Object.assign(ok.days['2026-09-02'], { run: { min: 30, km: 5.2 }, sport: [{ m: ['pike', 'rowing', 'hollow'], ok: [true, false, true] }], photo: true, waist: 81.5 });
  ok.days['2026-09-01'].run = { min: 20 };
  ok.sport = { n: 1, used: { pike: 0 }, prog: { pike: { step: 0, reps: 4 } } };
  assert.equal(validateBackup(ok).ok, true);
  for (const [f, junk, why] of [['run', { km: 5 }, /course/], ['run', '30 min', /course/], ['sport', [{ m: 'pike' }], /séance du jour/], ['photo', 'oui', /photo/]]) {
    const bad = good();
    bad.days['2026-09-02'][f] = junk;
    const r = validateBackup(bad);
    assert.equal(r.ok, false, f);
    assert.match(r.error, why);
  }
  const bad = good();
  bad.sport = [];
  assert.equal(validateBackup(bad).ok, false);
});

test('routines : une liste de gestes (des mots), rien d’autre', () => {
  const ok = good();
  ok.days['2026-09-02'].routine = ['eau', 'douche', 'lit'];
  assert.equal(validateBackup(ok).ok, true);
  for (const junk of ['eau', [1, 2], { eau: true }]) {
    const bad = good();
    bad.days['2026-09-02'].routine = junk;
    const r = validateBackup(bad);
    assert.equal(r.ok, false);
    assert.match(r.error, /routine/);
  }
});
