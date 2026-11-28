import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MYTHS, VERDICTS, MYTH_CATS, mythCheck, mythProgress, answerMyth } from '../js/maxing.js';

test('vrai ou bullshit : des cartes complètes, sourcées, sans lien qui sort de l’appareil', () => {
  assert.ok(MYTHS.length >= 30);
  const ids = MYTHS.map((m) => m.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const m of MYTHS) {
    assert.ok(MYTH_CATS[m.cat], `${m.id} : thème`);
    assert.ok(VERDICTS[m.verdict], `${m.id} : verdict`);
    assert.ok(m.claim.length > 15 && m.claim.length < 120, `${m.id} : idée`);
    assert.ok(m.why.length > 60 && m.why.length < 280, `${m.id} : pourquoi (${m.why.length})`);
    assert.ok(m.src.length > 5 && !/https?:|www\./.test(m.src), `${m.id} : source`);
    // encourager, jamais faire honte ni interdire
    assert.doesNotMatch(`${m.claim} ${m.why}`, /honte|nul\b|tu dois|interdit|gros nul|moche/i, m.id);
  }
  // les sujets qu'il a demandés
  for (const id of ['mewing', 'bone-smashing', 'trading', 'choisir-actions', 'haut-du-corps', 'motivation']) assert.ok(ids.includes(id), id);
  // un jeu équilibré : du vrai et du bullshit, les trois thèmes, jamais 3 fois le même thème de suite
  const count = (f) => MYTHS.filter(f).length;
  assert.ok(count((m) => m.verdict === 'vrai') >= 10);
  assert.ok(count((m) => m.verdict === 'faux' || m.verdict === 'danger') >= 10);
  assert.ok(count((m) => m.verdict === 'danger') >= 3);
  for (const cat of Object.keys(MYTH_CATS)) assert.ok(count((m) => m.cat === cat) >= 5, cat);
  for (let i = 2; i < MYTHS.length; i++) assert.ok(!(MYTHS[i].cat === MYTHS[i - 1].cat && MYTHS[i].cat === MYTHS[i - 2].cat), MYTHS[i].id);
});

test('vrai ou bullshit : les chiffres des cartes d’argent tiennent au calcul', () => {
  // 100 € par mois à 7 % par an (versés chaque mois)
  const fv = (years) => {
    const r = 0.07 / 12;
    return 100 * ((1 + r) ** (12 * years) - 1) / r;
  };
  const near = (v, target) => Math.abs(v - target) / target < 0.01;
  assert.ok(near(fv(10), 17300), `10 ans : ${fv(10)}`);
  assert.ok(near(fv(20), 52000), `20 ans : ${fv(20)}`);
  assert.ok(near(fv(40), 262000), `40 ans : ${fv(40)}`);
  const early = MYTHS.find((m) => m.id === 'commencer-tot');
  for (const n of ['17 300', '52 000', '262 000']) assert.ok(early.why.includes(n), n);
  // un mi-temps au SMIC net (≈ 1 478 € à temps plein) et 1 000 € à 8 %
  const first = MYTHS.find((m) => m.id === 'investir-dabord');
  assert.ok(Math.abs(1478 / 2 - 740) < 5 && first.why.includes('740') && first.why.includes('80 €'));
});

test('vrai ou bullshit : la réponse, le « à moitié », et où tu en es', () => {
  const by = (v) => MYTHS.find((m) => m.verdict === v);
  assert.equal(mythCheck(by('vrai'), 'vrai').right, true);
  assert.equal(mythCheck(by('vrai'), 'faux').right, false);
  assert.equal(mythCheck(by('faux'), 'faux').right, true);
  assert.equal(mythCheck(by('danger'), 'faux').right, true);
  assert.equal(mythCheck(by('danger'), 'vrai').right, false);
  assert.equal(mythCheck(by('moitie'), 'vrai').right, true);
  assert.equal(mythCheck(by('moitie'), 'faux').right, true);
  assert.equal(mythCheck(by('danger'), 'faux').label, 'Bullshit, et dangereux');
  for (const junk of [undefined, null, '', 'peut-être']) assert.equal(mythCheck(by('vrai'), junk), null);
  assert.equal(mythCheck(null, 'vrai'), null);

  assert.deepEqual(mythProgress({}), { done: 0, right: 0, total: MYTHS.length, next: MYTHS[0] });
  const first = MYTHS[0];
  const p = mythProgress({ [first.id]: first.verdict === 'vrai' ? 'faux' : 'vrai', inconnue: 'vrai' });
  assert.equal(p.done, 1);
  assert.equal(p.right, first.verdict === 'moitie' ? 1 : 0);
  assert.equal(p.next.id, MYTHS[1].id);
  const all = Object.fromEntries(MYTHS.map((m) => [m.id, m.verdict === 'vrai' ? 'vrai' : 'faux']));
  assert.deepEqual(mythProgress(all), { done: MYTHS.length, right: MYTHS.length, total: MYTHS.length, next: null });
  for (const junk of [null, undefined, 'x', 3, []]) assert.equal(mythProgress(junk).done, 0);

  // une réponse s'ajoute aux autres ; une carte ou une réponse inconnue ne change rien
  const one = answerMyth({}, 'mewing', 'faux');
  assert.deepEqual(one, { mewing: 'faux' });
  assert.deepEqual(answerMyth(one, 'trading', 'vrai'), { mewing: 'faux', trading: 'vrai' });
  assert.deepEqual(answerMyth(one, 'inconnue', 'vrai'), one);
  assert.deepEqual(answerMyth(one, 'trading', 'bof'), one);
  assert.deepEqual(answerMyth(null, 'mewing', 'vrai'), { mewing: 'vrai' });
});
