import { test } from 'node:test';
import assert from 'node:assert/strict';
import { daySummary, weekSummary } from '../js/summary.js';

// 2026-10-01 est un jeudi (repos dans la semaine type ; séance le vendredi 2).
const S = '2026-10-01';
const base = () => ({
  settings: { startDate: S, bedtimeTarget: '23:30' },
  habits: [{ id: 'a', name: 'Lire' }, { id: 'b', name: 'Bouger' }],
  days: {},
  reviews: {},
});

test('bilan du jour : habitudes, séance, focus, protéines, grignotages, coucher, poids', () => {
  const st = base();
  st.days[S] = {
    habits: { a: 2 }, workouts: ['B'], focus: 2, protein: 3,
    snacks: [{ time: '16:10', trigger: 'Ennui' }], snackResisted: 1,
    weight: 74.2, bed: '01:10', wake: '08:30',
  };
  const lines = daySummary(st, S).split('\n');
  assert.equal(lines[0], 'Mon bilan Cap du jeudi 1 octobre');
  assert.equal(lines[1], 'Chaîne : 0 jour · journée pas encore validée');
  assert.equal(lines[2], 'Habitudes : 1/2 (1 en complet) · manque : Bouger');
  assert.ok(lines[3].startsWith('Séance : faite ✓ (B'));
  assert.ok(lines.includes('Focus : 2 sessions de 25 min'));
  // 3 anciennes portions = 75 g (les protéines se comptent en grammes depuis la v53)
  assert.ok(lines.includes('Protéines : 75/120 g'));
  assert.ok(lines.includes('Grignotages : 1 (16:10 Ennui) · 1 envie résistée'));
  assert.ok(lines.includes('Coucher visé ce soir : 01:15'));
  assert.ok(lines.includes('Nuit dernière : couché à 01:10, levé à 08:30 (7 h 20 de sommeil)'));
  assert.equal(lines.at(-1), 'Poids : 74,2 kg');
});

test('bilan du jour vide : rien d’inventé, poids absent', () => {
  const text = daySummary(base(), S);
  assert.match(text, /Habitudes : 0\/2 · manque : Lire, Bouger/);
  assert.match(text, /Séance : aucune \(prévu : repos\)/);
  assert.doesNotMatch(text, /Course/);
  assert.match(daySummary(base(), '2026-10-02'), /Séance : pas faite \(prévue : séance du jour\)/);
  assert.match(daySummary(base(), '2026-10-03'), /Course : pas notée/);
  assert.match(text, /Focus : aucune session/);
  assert.match(text, /Grignotages : aucun/);
  assert.doesNotMatch(text, /Poids|Nuit dernière/);
});

test('bilan du jour : mobilité seule un jour de séance, journée validée', () => {
  const st = base();
  st.days[S] = { habits: { a: 1, b: 1 }, workouts: ['M'] };
  const text = daySummary(st, S);
  assert.match(text, /Chaîne : 1 jour · journée validée/);
  assert.match(text, /Séance : mobilité seulement \(prévu : repos\)/);
});

test('bilans : la course notée, le jour et la semaine', () => {
  const st = base();
  st.days['2026-10-03'] = { run: { min: 30, km: 5 } };
  st.days['2026-10-06'] = { run: { min: 20 } };
  assert.match(daySummary(st, '2026-10-03'), /\nCourse : 30 min · 5 km \(6:00 \/km\)\n/);
  assert.match(weekSummary(st, S, '2026-10-08'), /\nCourses : 2 · 50 min · 5 km\n/);
});

test('bilan de la semaine : sprint terminé, moyennes et réponses du bilan', () => {
  const st = base();
  for (let i = 0; i < 5; i++) {
    const k = `2026-10-0${i + 1}`;
    st.days[k] = { habits: { a: 1, b: 1 } };
  }
  Object.assign(st.days['2026-10-01'], { workouts: ['A'], protein: 4, focus: 2, bed: '23:30', weight: 75, snacks: [{ time: '16:00', trigger: 'Ennui' }] });
  Object.assign(st.days['2026-10-02'], { workouts: ['B', 'M'], protein: 2, focus: 1, bed: '00:30', wake: '08:30', weight: 74.5, snacks: [{ time: '22:00', trigger: 'Ennui' }, { time: '23:00', trigger: 'Stress' }], snackResisted: 2 });
  st.days['2026-10-04'].workouts = ['M'];
  st.days['2026-10-05'].weight = 74;
  st.reviews[1] = { win: 'Le sport le matin', change: 'Coucher plus tôt ' };
  const lines = weekSummary(st, S, '2026-10-08').split('\n');
  assert.equal(lines[0], 'Mon bilan Cap · sprint 1/12, du jeu. 1 oct. au mer. 7 oct.');
  assert.equal(lines[1], 'Jours validés : 5/7 · sprint réussi ✓');
  assert.equal(lines[2], 'Habitudes : Lire 5/7 · Bouger 5/7');
  assert.equal(lines[3], 'Séances : 2 sur 4 prévues (A, B) + 2 mobilité');
  assert.equal(lines[4], 'Focus : 3 sessions de 25 min');
  assert.equal(lines[5], 'Protéines : 21 g/jour en moyenne · objectif (120 g) atteint 0 jour sur 7');
  assert.equal(lines[6], 'Grignotages : 3 · déclencheur n° 1 : Ennui (2 fois) · 2 envies résistées');
  assert.equal(lines[7], 'Coucher : visé 01:15 · réel en moyenne 00:00 (2 nuits notées) · sommeil moyen 8 h 00');
  assert.equal(lines[8], 'Poids : 75 → 74 kg (moyenne 74,5, 3 pesées)');
  assert.equal(lines[9], 'Ce qui a marché : Le sport le matin');
  assert.equal(lines[10], 'Ce que je change : Coucher plus tôt');
});

test('bilans : le réveil progressif fixe le coucher visé et dit où il en est', () => {
  const st = base();
  st.settings.wakePlanStart = '2026-10-02'; // lancé le 1er : 1er réveil visé le 2
  let lines = daySummary(st, S).split('\n');
  assert.ok(lines.includes('Coucher visé ce soir : 02:00'));
  assert.ok(lines.includes('Réveil progressif : commence demain (réveil visé 10:00)'));
  // jour 3 : debout à 10 h ce matin, 9 h 30 demain, donc au lit avant 1 h 30
  lines = daySummary(st, '2026-10-04').split('\n');
  assert.ok(lines.includes('Coucher visé ce soir : 01:30'));
  assert.ok(lines.includes('Réveil progressif : jour 3, réveil visé 10:00 ce matin, 09:30 demain'));
  // la semaine s'arrête au 7 (jour 6 du plan)
  const week = weekSummary(st, S, '2026-10-08');
  assert.match(week, /^Coucher : visé 01:00$/m);
  assert.match(week, /^Réveil progressif : jour 6, réveil visé 09:30 ce matin, 09:00 demain$/m);
});

test('bilan de la semaine en cours : seuls les jours écoulés comptent', () => {
  const st = base();
  st.days[S] = { habits: { a: 1, b: 1 } };
  const text = weekSummary(st, S, '2026-10-03');
  assert.match(text, /Jours validés : 1\/3 · en cours \(jour 3\/7\)/);
  assert.match(text, /Habitudes : Lire 1\/3 · Bouger 1\/3/);
  assert.match(text, /Grignotages : aucun/);
  assert.doesNotMatch(text, /Poids/);
});

test('bilans : la ligne créatine n’apparaît que si la case est affichée', () => {
  const st = base();
  st.days[S] = { habits: { a: 1 }, creatine: true };
  assert.ok(!daySummary(st, S).includes('Créatine'));
  st.settings.creatine = true;
  assert.ok(daySummary(st, S).split('\n').includes('Créatine : prise ✓'));
  st.days['2026-10-02'] = { habits: {} };
  assert.ok(daySummary(st, '2026-10-02').split('\n').includes('Créatine : pas encore prise'));
  st.days['2026-10-03'] = { creatine: true };
  assert.ok(weekSummary(st, S, '2026-10-08').split('\n').includes('Créatine : 2/7 jours'));
});

test('bilans : les repas notés (calories du jour, et moyenne de la semaine)', () => {
  const st = base();
  st.days[S] = { meals: [{ f: 'poulet', n: 2, kcal: 190, p: 37 }, { f: 'riz', n: 1, kcal: 260, p: 5 }], steps: 12000 };
  st.days['2026-10-02'] = { meals: [{ f: 'pizza', n: 2, kcal: 550, p: 22 }] };
  const day = daySummary(st, S).split('\n');
  assert.ok(day.includes('Protéines : 79/120 g'), day.join('\n')); // les protéines des repas comptent
  assert.ok(day.includes('Repas notés : ≈ 640 kcal (objectif 1860)')); // 12 000 pas
  // sans repas notés : pas de ligne
  assert.ok(!daySummary(base(), S).includes('Repas notés'));
  const week = weekSummary(st, S, '2026-10-07');
  assert.match(week, /Repas notés : ≈ 870 kcal\/jour en moyenne sur 2 jours \(objectif ≈ 1810\)/);
});

test('bilans : les routines du matin et du soir', () => {
  const st = base();
  st.days[S] = { habits: { a: 1 }, routine: ['eau', 'douche', 'sourcils', 'cheveux', 'vetements'] };
  assert.ok(daySummary(st, S).split('\n').includes('Routines : matin 4/4 ✓ · soir 1/2'));
  st.days['2026-10-02'] = { habits: {} };
  assert.ok(daySummary(st, '2026-10-02').split('\n').includes('Routines : matin 0/4 · soir 0/2'));
  st.days['2026-10-03'] = { routine: ['vetements', 'lit', 'eau'] };
  assert.ok(weekSummary(st, S, '2026-10-08').split('\n').includes('Routines faites : matin 1/7 jours · soir 1/7 jours'));
  // une semaine sans routine cochée : pas de ligne
  assert.ok(!weekSummary(base(), S, '2026-10-08').includes('Routines'));
});
