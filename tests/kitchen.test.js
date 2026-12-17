import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KITCHEN, recipeFood, foodById, recipeById } from '../js/kitchen.js';
import { FOODS } from '../js/data.js';

test('recettes : étapes très détaillées et quantités en cuillères ou en pièces, jamais en ml', () => {
  assert.ok(KITCHEN.length >= 5);
  assert.equal(new Set(KITCHEN.map((r) => r.id)).size, KITCHEN.length);
  for (const r of KITCHEN) {
    assert.ok(r.name && r.tools && Number.isFinite(r.time) && r.kcal > 0 && r.p > 0, r.name);
    assert.ok(r.steps.length >= 4, `${r.name} : au moins 4 étapes`);
    for (const s of r.steps) assert.ok(s.length >= 25, `${r.name} : étape trop courte « ${s} »`);
    for (const i of [...r.ingredients, ...r.steps]) assert.doesNotMatch(i, /\d\s*(ml|cl|dl)\b/i, `${r.name} : « ${i} »`);
    assert.ok(r.ingredients.some((i) => /c\. à [sc]\./.test(i)), `${r.name} : une mesure en cuillères`);
  }
});

test('mes repas en une touche : chaque recette à toi a son bouton, mêmes calories et protéines', () => {
  const mine = KITCHEN.filter((r) => r.meal);
  assert.ok(mine.length >= 4);
  assert.deepEqual(FOODS.filter((f) => f.cat === 'repas').map((f) => f.id).sort(), mine.map((r) => r.meal).sort());
  for (const r of mine) {
    const f = recipeFood(r, FOODS);
    assert.equal(f.id, r.meal);
    assert.deepEqual([f.kcal, f.p], [r.kcal, r.p], r.name);
  }
});

test('une recette sans bouton se note quand même, et se retrouve par son id', () => {
  const r = KITCHEN.find((x) => !x.meal);
  const f = recipeFood(r, FOODS);
  assert.equal(f.id, `k-${r.id}`);
  assert.deepEqual([f.kcal, f.p, f.name], [r.kcal, r.p, r.name]);
  assert.deepEqual(foodById(f.id, FOODS), f);
  assert.equal(foodById('oeufs', FOODS)?.id, 'oeufs');
  assert.equal(foodById('k-inconnue', FOODS), null);
  assert.equal(recipeById('nope'), null);
  assert.equal(recipeFood(null, FOODS), null);
});
