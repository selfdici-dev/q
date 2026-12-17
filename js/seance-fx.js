// Effets de la séance du jour (lecteur et carte de la Salle) : logique pure,
// sans DOM, testée par tests/seance-fx.test.js. Rien n'est stocké.

// Minuteur en cercle : la part de l'étape déjà passée (0 au départ, 1 à la fin),
// pour un anneau de longueur 100 (pathLength="100") qui se remplit.
export function ringFill(remainingSecs, totalSecs) {
  if (!(totalSecs > 0)) return 0;
  return Math.max(0, Math.min(1, 1 - remainingSecs / totalSecs));
}

// Chiffres qui défilent : quels caractères ont changé entre deux affichages
// (« 1:00 » → « 0:59 » : les 4 changent ; « 18 » → « 17 » : seul le 2ᵉ).
// Alignés à droite, pour que les unités restent à leur place quand « 10 » devient « 9 ».
export function rollDigits(prev, next) {
  const a = String(prev ?? '');
  const b = String(next ?? '');
  const out = [];
  for (let i = 0; i < b.length; i++) {
    const j = a.length - b.length + i;
    out.push({ ch: b[i], changed: j < 0 || a[j] !== b[i] });
  }
  return out;
}

// Petit générateur pseudo-aléatoire à graine (le même dessin à chaque séance).
function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Poussière de lumière du fond : n grains, sur 3 profondeurs. Les plus proches
// sont plus gros, plus lumineux et montent plus vite (effet de profondeur).
export function dust(n = 18, seed = 7) {
  const rnd = seeded(seed);
  return Array.from({ length: n }, (_, i) => {
    const depth = i % 3; // 0 = loin, 2 = près
    return {
      x: Math.round(rnd() * 1000) / 10, // % de la largeur
      y: Math.round(rnd() * 1000) / 10, // % de la hauteur (point de départ)
      size: [1.5, 2.5, 3.5][depth],
      opacity: [0.25, 0.4, 0.6][depth],
      dur: [38, 26, 17][depth] + Math.round(rnd() * 8), // secondes pour traverser l'écran
      delay: -Math.round(rnd() * 30), // déjà en route à l'ouverture
      drift: Math.round((rnd() - 0.5) * 40), // px de dérive horizontale
      depth,
    };
  });
}

// Nombre qui monte de 0 à sa valeur (fin de séance : XP, kcal) : la valeur à
// l'instant t (0 → 1), avec un départ rapide qui ralentit à la fin.
export function countAt(value, t) {
  const k = Math.max(0, Math.min(1, t));
  return Math.round(value * (1 - (1 - k) ** 3));
}

// La consigne en une ligne pendant la séance : la première phrase, jusqu'aux
// deux-points, raccourcie à la virgule si elle reste trop longue.
export function shortCue(text, max = 48) {
  let t = String(text ?? '').split('. ')[0].replace(/\.$/, '').split(' : ')[0].trim();
  while (t.length > max && t.includes(', ')) t = t.slice(0, t.lastIndexOf(', '));
  return t;
}
