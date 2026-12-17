// L'orbite lumineuse, le symbole de Cap : logique pure, sans DOM, testée par
// tests/orbit.test.js. Rien n'est stocké ici : tout est recalculé à partir de
// l'objet state, qui garde exactement sa forme.

// Petit générateur pseudo-aléatoire à graine : le même ciel à chaque ouverture.
export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Un point sur un cercle. 0° = en haut, sens des aiguilles d'une montre.
export function orbitPoint(cx, cy, r, deg) {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: Math.round((cx + r * Math.cos(a)) * 100) / 100, y: Math.round((cy + r * Math.sin(a)) * 100) / 100 };
}

const QUEST_ICONS = { sport: 'flame', apprendre: 'books', manger: 'apple' };

// La journée en orbite : la séance, la course et les quêtes du jour.
// plan : ce que prévoit la semaine ce jour-là ('S', 'course' ou 'repos').
// Ce qui n'est pas prévu reste un bonus : il s'allume si on le fait, mais il
// n'empêche pas l'anneau de briller complètement.
export function dayOrbit({ plan, session, run, quests }) {
  const nodes = [
    { id: 'seance', kind: 'seance', label: 'Séance', icon: 'dumbbell', done: !!session, needed: plan === 'S' },
    ...quests.map((q) => ({ id: `q:${q.id}`, kind: 'quest', quest: q.id, label: q.name, icon: QUEST_ICONS[q.id] ?? 'target', done: q.level > 0, level: q.level, needed: true })),
    { id: 'course', kind: 'course', label: 'Course', icon: 'run', done: !!run, needed: plan === 'course' },
  ];
  const step = 360 / nodes.length;
  nodes.forEach((n, i) => { n.angle = Math.round(i * step * 100) / 100; });
  const needed = nodes.filter((n) => n.needed);
  const lit = needed.filter((n) => n.done).length;
  return { nodes, lit, total: needed.length, complete: needed.length > 0 && lit === needed.length, extra: nodes.filter((n) => !n.needed && n.done).length };
}

// Toutes les séances faites depuis le début (les anciennes séances retirées
// comptent aussi) : une étoile chacune dans Progrès.
export function sessionCount(days) {
  let n = 0;
  for (const d of Object.values(days ?? {})) n += Array.isArray(d?.workouts) ? d.workouts.length : 0;
  return n;
}

// Des étoiles placées au hasard (toujours au même endroit), en % de la zone.
// Les plus récentes (à la fin) sont un peu plus grosses et plus vives.
export function starField(n, seed = 11) {
  const rnd = seeded(seed);
  return Array.from({ length: n }, (_, i) => {
    const recent = n - i <= 3;
    return {
      x: Math.round((4 + rnd() * 92) * 10) / 10,
      y: Math.round((4 + rnd() * 92) * 10) / 10,
      size: recent ? 4 : rnd() < 0.3 ? 3 : 2,
      opacity: recent ? 1 : Math.round((0.35 + rnd() * 0.45) * 100) / 100,
      delay: -Math.round(rnd() * 60) / 10,
      recent,
    };
  });
}

// La poussière d'étoiles du fond, en ombres CSS (un seul élément par couche,
// très léger à animer). w et h : la taille de la couche en px.
export function skyShadows(n, seed, w, h, alpha = 0.6) {
  const rnd = seeded(seed);
  return Array.from({ length: n }, () => {
    const a = Math.round((0.25 + rnd() * (alpha - 0.25)) * 100) / 100;
    return `${Math.round(rnd() * w)}px ${Math.round(rnd() * h)}px rgba(220, 230, 255, ${a})`;
  }).join(', ');
}
