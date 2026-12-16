import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decorArt } from '../js/decors.js';
import { hubSVG } from '../js/gym.js';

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

test('la salle se dessine en entier, avec ses postes et la séance affichée', () => {
  for (const animate of [true, false]) {
    const svg = hubSVG({ pick: 'S', id: 't-salle', animate });
    assert.ok(wellFormed(svg), 'balises mal fermées');
    assert.doesNotMatch(svg, /https?:|<script|\son\w+=|NaN|undefined|Infinity/);
    assert.doesNotMatch(svg, /<image(?! href="img\/(ex|jeu)\/[\w-]+\.webp")/, 'une image qui n’est pas un personnage');
    const all = ids(svg);
    assert.equal(new Set(all).size, all.length, 'identifiant en double');
    assert.ok(refsOk(svg), 'couleur introuvable');
    assert.match(svg, /SÉANCE S/);
    assert.match(svg, /class="hub-screen"/);
    assert.equal((svg.match(/class="hub-plat"/g) ?? []).length, 1); // un seul poste : la séance du jour
    if (!animate) assert.doesNotMatch(svg, /<animate/, 'ça bouge alors qu’on réduit les animations');
  }
  // un seul décor : la salle, même si un ancien choix est encore enregistré
  assert.equal(decorArt().back, decorArt({ pick: 'A' }).back);
  assert.match(decorArt({ pick: 'M', title: 'Posture' }).back, /SÉANCE M/);
});
