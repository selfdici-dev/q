import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  AREAS, ADVICE, LEVER_ORDER, VALUES, VALUES_MAX, VISION_FIELDS, COMPASS_ASK,
  compassOf, checkFor, pickAnswer, previousCheck, compassResult, compassTrend, moodAlert,
  areaQuestion, adviceFor, toggleValue, setVision, visionOf, dayTemplate, screensOff, compassSummary, weekOf,
} from '../js/compass.js';
import { icon } from '../js/icons.js';

// Une semaine remplie d'un coup : { domaine: niveau }.
function fill(compass, day, levels) {
  let c = compass;
  for (const [id, v] of Object.entries(levels)) c = pickAnswer(c, day, id, v);
  return c;
}
const all = (v) => Object.fromEntries(AREAS.map((a) => [a.id, v]));

test('boussole : 10 domaines, 5 réponses chacun, une action par niveau, sans honte', () => {
  assert.equal(AREAS.length, 10);
  assert.equal(new Set(AREAS.map((a) => a.id)).size, 10);
  assert.deepEqual([...LEVER_ORDER].sort(), AREAS.map((a) => a.id).sort());
  for (const a of AREAS) {
    assert.equal(a.a.length, 5, a.id);
    assert.equal(new Set(a.a).size, 5, a.id);
    assert.ok(icon(a.icon), `${a.id} : icône ${a.icon}`);
    assert.equal(ADVICE[a.id].length, 3, a.id);
    for (const line of [a.q, ...ADVICE[a.id]]) assert.doesNotMatch(line, /honte|nul\b|tu dois|interdit|feignant|faible/i, line);
  }
  // le réveil se glisse dans la question du sommeil
  const q = areaQuestion(AREAS[0], { wake: '8 h 30' });
  assert.match(q, /8 h 30/);
  assert.doesNotMatch(q, /\{/);
  assert.equal(new Set(VALUES).size, VALUES.length);
  assert.equal(VISION_FIELDS.length, 5);
});

test('boussole : une réponse va dans la semaine du lundi, sans rien abîmer', () => {
  const before = { checks: { '2026-11-16': { sommeil: 1, at: '2026-11-21' } }, vision: { wish: 'permis' }, autre: 1 };
  const c = pickAnswer(before, '2026-11-28', 'sommeil', 3); // un samedi
  assert.equal(weekOf('2026-11-28'), '2026-11-23');
  assert.deepEqual(c.checks['2026-11-23'], { sommeil: 3, at: '2026-11-28' });
  assert.deepEqual(c.checks['2026-11-16'], before.checks['2026-11-16']);
  assert.equal(c.vision.wish, 'permis');
  assert.equal(c.autre, 1);
  assert.equal(before.checks['2026-11-23'], undefined, 'l’objet de départ ne bouge pas');
  // dimanche : même semaine ; lundi : la suivante
  assert.deepEqual(checkFor(pickAnswer(c, '2026-11-29', 'moral', 2), '2026-11-28'), { sommeil: 3, moral: 2 });
  assert.deepEqual(checkFor(pickAnswer(c, '2026-11-30', 'moral', 2), '2026-11-28'), { sommeil: 3 });
  // réponses impossibles : rien ne change
  for (const [area, v] of [['inconnu', 2], ['sommeil', 5], ['sommeil', -1], ['sommeil', 1.5], ['sommeil', '2']]) {
    assert.deepEqual(pickAnswer(c, '2026-11-28', area, v).checks, c.checks, `${area} ${v}`);
  }
  for (const junk of [undefined, null, 'x', [], { checks: 'x' }, { checks: { 'pas-une-date': {} } }]) {
    assert.deepEqual(compassOf(junk).checks, {});
    assert.deepEqual(checkFor(junk, '2026-11-28'), {});
  }
});

test('boussole : le levier (la base d’abord à égalité), le point fort, la note', () => {
  assert.deepEqual(compassResult({}), { scores: AREAS.map((a) => ({ id: a.id, v: null, pct: null })), done: 0, total: 10, complete: false, overall: null, lever: null, strong: null });
  // incomplet : pas encore de levier
  const half = compassResult({ sommeil: 0, corps: 4 });
  assert.equal(half.done, 2);
  assert.equal(half.overall, 50);
  assert.equal(half.lever, null);
  // complet
  const r = compassResult({ ...all(3), corps: 1, argent: 1, liens: 4 });
  assert.equal(r.complete, true);
  assert.equal(r.lever, 'corps', 'corps passe avant argent à égalité');
  assert.equal(r.strong, 'liens');
  assert.equal(r.overall, Math.round(((3 * 7 + 1 + 1 + 4) / 10) * 25));
  // le sommeil passe devant tout à égalité
  assert.equal(compassResult({ ...all(2), sommeil: 1, apprendre: 1, moral: 1 }).lever, 'sommeil');
  assert.equal(compassResult({ ...all(2), apprendre: 1, moral: 1 }).lever, 'moral');
  // tout pareil : un levier, pas de point fort
  const flat = compassResult(all(2));
  assert.equal(flat.lever, 'sommeil');
  assert.equal(flat.strong, null);
  assert.equal(compassResult(all(4)).overall, 100);
  assert.equal(compassResult(all(0)).overall, 0);
});

test('boussole : la semaine d’avant, ce qui a bougé, et le moral bas qui dure', () => {
  let c = fill({}, '2026-11-12', { ...all(1), moral: 1 }); // semaine du 9
  c = fill(c, '2026-11-26', { ...all(2), moral: 0, sommeil: 3 }); // semaine du 23 (celle du 16 sautée)
  const prev = previousCheck(c, '2026-11-28');
  assert.equal(prev.week, '2026-11-09');
  const t = compassTrend(c, '2026-11-28');
  assert.equal(t.delta.sommeil, 2);
  assert.equal(t.delta.moral, -1);
  assert.equal(t.delta.corps, 1);
  assert.equal(t.overall, compassResult(checkFor(c, '2026-11-28')).overall - compassResult(all(1)).overall);
  assert.equal(compassTrend({}, '2026-11-28'), null);
  assert.equal(moodAlert(c, '2026-11-28'), 'twice');
  assert.equal(moodAlert(fill({}, '2026-11-26', { moral: 1 }), '2026-11-28'), 'low');
  assert.equal(moodAlert(fill(c, '2026-11-27', { moral: 3 }), '2026-11-28'), null);
  assert.equal(moodAlert({}, '2026-11-28'), null);
});

test('boussole : une action à la fois, avec tes heures', () => {
  const vars = { wake: '8 h', off: '22 h 30' };
  assert.equal(adviceFor('sommeil', 0, vars), adviceFor('sommeil', 1, vars));
  assert.equal(adviceFor('sommeil', 2, vars), adviceFor('sommeil', 3, vars));
  assert.notEqual(adviceFor('sommeil', 1, vars), adviceFor('sommeil', 2, vars));
  assert.match(adviceFor('sommeil', 0, vars), /8 h/);
  for (const a of AREAS) for (const v of [0, 1, 2, 3, 4]) assert.doesNotMatch(adviceFor(a.id, v, vars), /\{/, `${a.id} ${v}`);
  assert.equal(adviceFor('inconnu', 1), '');
  assert.equal(adviceFor('sommeil', 7), '');
});

test('qui tu veux devenir : 3 valeurs au plus, des textes bornés, rien d’inconnu', () => {
  assert.deepEqual(toggleValue([], 'Liberté'), ['Liberté']);
  assert.deepEqual(toggleValue(['Liberté'], 'Liberté'), []);
  const full = ['Liberté', 'Argent', 'Physique'];
  assert.equal(VALUES_MAX, 3);
  assert.deepEqual(toggleValue(full, 'Amis'), full, '3 au plus');
  assert.deepEqual(toggleValue(full, 'Argent'), ['Liberté', 'Physique']);
  assert.deepEqual(toggleValue(['Liberté', 'pas une valeur'], 'Inconnue'), ['Liberté']);
  assert.deepEqual(toggleValue('x', 'Amis'), ['Amis']);

  let c = setVision({}, 'values', 'Liberté');
  c = setVision(c, 'wish', '  Avoir mon permis  ');
  c = setVision(c, 'plan', 'x'.repeat(5000));
  c = setVision(c, 'inconnu', 'rien');
  const v = visionOf(c);
  assert.deepEqual(v.values, ['Liberté']);
  assert.equal(v.wish, 'Avoir mon permis');
  assert.equal(v.plan.length, 1000);
  assert.equal(c.vision.inconnu, undefined);
  assert.deepEqual(visionOf(undefined), { values: [], year: '', wish: '', outcome: '', obstacle: '', plan: '' });
});

test('ta journée type : calée sur ton réveil et ton coucher, même après minuit', () => {
  const day = dayTemplate('08:00', '23:30');
  assert.equal(day.length, 9);
  assert.deepEqual(day.map((b) => b.at), ['08:00', '08:15', '09:00', '10:00', '12:00', '14:00', '19:30', '22:30', '23:30']);
  for (const b of day) assert.ok(b.title && b.text && icon(b.icon), b.title);
  assert.deepEqual(dayTemplate('08:30', '00:00').map((b) => b.at), ['08:30', '08:45', '09:30', '10:30', '12:30', '14:30', '20:00', '23:00', '00:00']);
  // dans l'ordre de la journée, du réveil au coucher
  for (const [w, b] of [['08:00', '23:30'], ['08:30', '00:30'], ['07:00', '22:00']]) {
    const since = dayTemplate(w, b).map((x) => {
      const [h, m] = x.at.split(':').map(Number);
      return (h * 60 + m - (Number(w.slice(0, 2)) * 60 + Number(w.slice(3))) + 1440) % 1440;
    });
    for (let i = 1; i < since.length; i++) assert.ok(since[i] > since[i - 1], `${w} ${b} : ${since}`);
  }
  // heures illisibles : 8 h et 23 h 30
  assert.deepEqual(dayTemplate('nope', undefined).map((b) => b.at), day.map((b) => b.at));
  assert.equal(screensOff('23:30'), '22:30');
  assert.equal(screensOff('00:00'), '23:00');
  assert.equal(screensOff(null), '22:30');
});

test('boussole : le texte à coller dans Claude dit tout, sans trou', () => {
  assert.match(compassSummary({}, '2026-11-28'), /pas encore rempli/);
  let c = fill({}, '2026-11-19', all(1));
  c = fill(c, '2026-11-28', { ...all(3), corps: 1, liens: 4, moral: 2 });
  c = setVision(c, 'values', 'Liberté');
  c = setVision(c, 'values', 'Physique');
  c = setVision(c, 'wish', 'Avoir le permis\net un job');
  const text = compassSummary(c, '2026-11-28', { wake: '08:00', bed: '23:30' });
  assert.match(text, /semaine du lundi 23 novembre/);
  assert.match(text, /Note globale : \d+\/100 \(semaine d’avant : 25\/100\)/);
  for (const a of AREAS) assert.ok(text.includes(`\n${a.name} : `), a.id);
  assert.match(text, /\(CV, candidature, appel\)/, 'la question garde ses majuscules');
  assert.match(text, /Mon levier de la semaine : Corps\./);
  assert.match(text, /Mon point fort : Les autres/);
  assert.match(text, /Ce qui compte pour moi : Liberté, Physique/);
  assert.match(text, /Mon vœu \(4 semaines\) : Avoir le permis \/ et un job/);
  assert.match(text, /Réveil visé : 8 h · coucher visé : 23 h 30/);
  assert.match(text, /\(\+2\)/, 'ce qui a bougé depuis la semaine d’avant');
  assert.doesNotMatch(text, /\{|undefined|null|NaN/);
  assert.match(COMPASS_ASK, /Claude/);
});
