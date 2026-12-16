import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binder } from '../js/binder.js';
import { WORKOUTS, RETIRED, WARMUP, baseName, workoutById } from '../js/data.js';

// comme dans l'appli : la séance du jour, puis les anciennes (A, B, M)
const ALL = [...WORKOUTS, ...RETIRED.filter((w) => w.exercises)];

test('classeur : chaque mouvement une fois (gauche et droite, 1er et 2e passage ensemble), l’échauffement compris', () => {
  const b = binder({ days: {} }, ALL, WARMUP);
  const all = new Set([...ALL.flatMap((w) => [...w.exercises, ...(w.flemme?.exercises ?? [])]), ...WARMUP].map((e) => baseName(e.name)));
  // la version flemme du A y ajoute ses levées de jambes
  assert.deepEqual(b.list.find((x) => x.name === 'Levées de jambes')?.workouts, ['A']);
  assert.equal(b.total, all.size);
  assert.equal(new Set(b.list.map((x) => x.name)).size, b.total);
  assert.equal(b.found, 0);
  const side = b.list.find((x) => x.name === 'Planche latérale');
  // ses étapes de la séance du jour, puis les deux côtés de l'ancienne A
  assert.deepEqual(side.names, ['Planche latérale (genou au sol)', 'Planche latérale', 'Planche latérale (bras qui tourne)', 'Planche latérale (droite)', 'Planche latérale (gauche)']);
  // le nom affiché : sans le côté ni le passage, mais avec ce qui décrit le mouvement
  assert.equal(side.label, 'Planche latérale (genou au sol)'); // sa première étape
  assert.equal(b.list.find((x) => x.name === 'Roue abdominale à genoux').label, 'Roue abdominale à genoux');
  assert.equal(b.list.find((x) => x.name === 'Pompes').label, 'Pompes (genoux, parallettes)');
  // l'échauffement : dans les séances qui ne sont pas fixes (A, B, C), pas en P ni en M
  const warm = b.list.find((x) => x.name === 'Montées de genoux lentes');
  assert.equal(warm.warm, true);
  assert.deepEqual(warm.workouts.sort(), ['A', 'B']);
  // le chat-vache est aussi dans la posture de la séance du jour : rangé avec elle
  const cat = b.list.find((x) => x.name === 'Chat-vache');
  assert.equal(cat.warm, false);
  assert.deepEqual(cat.workouts.sort(), ['A', 'B', 'S']);
});

test('classeur : découvert dès sa première séance, jours comptés une fois, ton record', () => {
  const a = workoutById('A');
  const name = a.exercises[0].name;
  const state = {
    days: {
      '2026-11-02': { workouts: ['A', 'A'] }, // refaite le même jour : un seul jour
      '2026-11-03': { workouts: ['B'] },
      '2026-11-04': { workouts: ['A'] },
    },
    records: { [`${name}#1`]: { best: 14 }, [`${name}#2`]: { best: 11 }, 'Inconnu#1': { best: 99 } },
  };
  const b = binder(state, ALL, WARMUP);
  const first = b.list.find((x) => x.name === baseName(name));
  assert.equal(first.found, true);
  assert.equal(first.times, 2);
  assert.equal(first.best, 14);
  // l'échauffement : fait en A et en B, donc 3 jours
  assert.equal(b.list.find((x) => x.name === 'Chat-vache').times, 3);
  // une séance jamais faite (M) : ses exercices sont encore à découvrir
  const m = workoutById('M');
  for (const e of m.exercises) {
    const x = b.list.find((y) => y.name === baseName(e.name));
    if (x.workouts.every((w) => w === 'M')) assert.equal(x.found, false, x.name);
  }
  assert.ok(b.found > 0 && b.found < b.total);
  // données bizarres : rien de découvert, sans erreur
  assert.equal(binder({ days: null, records: 'x' }, ALL, WARMUP).found, 0);
  assert.equal(binder(undefined, ALL).found, 0);
});

test('classeur : un exercice de la séance du jour se découvre seulement quand elle l’a pioché', () => {
  const state = { days: { '2026-12-16': { workouts: ['S'], sport: [{ m: ['pike', 'rowing', 'hollow'], ok: [] }] } } };
  const b = binder(state, ALL, WARMUP);
  const find = (n) => b.list.find((x) => x.name === baseName(n));
  assert.equal(find('Pompes pike (négatives)').found, true);
  assert.equal(find('Rowing penché à l’élastique').found, true);
  assert.equal(find('Face pull assis à l’élastique').found, false);
  assert.equal(find('Chin tucks').found, true); // la posture : à chaque séance du jour
  assert.equal(find('Roue abdominale à genoux').found, false);
  assert.ok(b.found < 20);
});
