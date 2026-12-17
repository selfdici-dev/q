import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const m = JSON.parse(readFileSync(new URL('manifest.webmanifest', root), 'utf8'));
const app = readFileSync(new URL('js/app.js', root), 'utf8');

test('icône de Cap : des raccourcis (appui long) vers les onglets', () => {
  assert.ok(Array.isArray(m.shortcuts) && m.shortcuts.length >= 2 && m.shortcuts.length <= 4);
  const tabs = new Set([...app.matchAll(/\{ id: '(\w+)', label:/g)].map((x) => x[1]));
  assert.ok(tabs.size === 3, 'les 3 onglets');
  for (const s of m.shortcuts) {
    assert.ok(s.name && s.short_name.length <= 12 && s.description, s.name);
    const url = new URL(s.url, 'https://exemple.fr/cap/');
    assert.ok(s.url.startsWith('./'), `${s.name} : adresse relative`);
    assert.ok(tabs.has(url.hash.slice(1)), `${s.name} : onglet inconnu ${url.hash}`);
    for (const i of s.icons) assert.ok(existsSync(new URL(i.src, root)), i.src);
  }
  // plus de raccourci vers les jeux (retirés)
  assert.ok(!m.shortcuts.some((s) => /jeux|ouvrir=/.test(s.url)));
});
