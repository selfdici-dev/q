import { test } from 'node:test';
import assert from 'node:assert/strict';
import { orbitPoint, dayOrbit, sessionCount, starField, skyShadows } from '../js/orbit.js';

const quests = (levels) => ['sport', 'apprendre', 'manger'].map((id, i) => ({ id, name: id, level: levels[i] }));

test('orbitPoint : 0° en haut, 90° à droite', () => {
  assert.deepEqual(orbitPoint(100, 100, 50, 0), { x: 100, y: 50 });
  assert.deepEqual(orbitPoint(100, 100, 50, 90), { x: 150, y: 100 });
  assert.deepEqual(orbitPoint(100, 100, 50, 180), { x: 100, y: 150 });
});

test('dayOrbit : séance, 3 quêtes, course, répartis autour du cercle', () => {
  const o = dayOrbit({ plan: 'S', session: false, run: null, quests: quests([0, 0, 0]) });
  assert.deepEqual(o.nodes.map((n) => n.id), ['seance', 'q:sport', 'q:apprendre', 'q:manger', 'course']);
  assert.deepEqual(o.nodes.map((n) => n.angle), [0, 72, 144, 216, 288]);
  assert.equal(o.total, 4); // la course n'est pas prévue un jour de séance
  assert.equal(o.lit, 0);
  assert.equal(o.complete, false);
});

test('dayOrbit : complet quand tout ce qui est prévu est fait', () => {
  const o = dayOrbit({ plan: 'S', session: true, run: null, quests: quests([1, 2, 1]) });
  assert.equal(o.lit, 4);
  assert.equal(o.complete, true);
  const run = dayOrbit({ plan: 'course', session: false, run: { min: 30 }, quests: quests([1, 1, 1]) });
  assert.equal(run.complete, true);
  assert.equal(run.nodes.find((n) => n.id === 'seance').needed, false);
});

test('dayOrbit : un bonus s’allume sans être exigé', () => {
  const o = dayOrbit({ plan: 'repos', session: false, run: { min: 20 }, quests: quests([0, 1, 0]) });
  assert.equal(o.total, 3);
  assert.equal(o.lit, 1);
  assert.equal(o.extra, 1);
  assert.equal(o.nodes.at(-1).done, true);
});

test('sessionCount : toutes les séances, anciennes comprises', () => {
  assert.equal(sessionCount({ a: { workouts: ['A', 'S'] }, b: { workouts: ['M'] }, c: {} }), 3);
  assert.equal(sessionCount(undefined), 0);
});

test('starField : toujours le même ciel, dans la zone', () => {
  const a = starField(40, 3);
  assert.deepEqual(a, starField(40, 3));
  assert.equal(a.length, 40);
  for (const s of a) {
    assert.ok(s.x >= 0 && s.x <= 100 && s.y >= 0 && s.y <= 100);
  }
  assert.equal(a.filter((s) => s.recent).length, 3);
  assert.equal(starField(0).length, 0);
});

test('skyShadows : une ombre par étoile', () => {
  const s = skyShadows(5, 1, 400, 800);
  assert.equal(s.split('), ').length, 5);
  assert.match(s, /^\d+px \d+px rgba\(/);
});
