// La carte des muscles : un corps de face et de dos, les muscles principaux en
// rouge, les secondaires en jaune, les autres en gris. Dessin original (SVG),
// logique pure sans DOM, testée par tests/muscles.test.js. Rien n'est stocké.

// Les zones, chacune avec son nom à l'écran.
export const ZONES = {
  pecs: 'Pectoraux',
  epaules: 'Épaules',
  'epaules-arr': 'Arrière des épaules',
  biceps: 'Biceps',
  triceps: 'Triceps',
  'avant-bras': 'Avant-bras',
  abdos: 'Abdos',
  obliques: 'Obliques',
  cou: 'Cou',
  trapezes: 'Trapèzes',
  dos: 'Dos',
  lombaires: 'Bas du dos',
  fessiers: 'Fessiers',
  quadriceps: 'Cuisses',
  ischios: 'Arrière des cuisses',
  mollets: 'Mollets',
};

// Muscles travaillés : [principaux, secondaires], par exercice de js/sport.js
// (id de MOVES : toutes ses variantes travaillent pareil) ou par nom (échauffement, retour au calme).
const P = (primary, secondary = []) => ({ primary, secondary });
export const WORKED = {
  parallettes: P(['pecs', 'triceps'], ['epaules', 'abdos']),
  classiques: P(['pecs'], ['epaules', 'triceps', 'abdos']),
  pike: P(['epaules'], ['triceps', 'trapezes']),
  diamant: P(['triceps'], ['pecs', 'epaules']),
  declinees: P(['pecs', 'epaules'], ['triceps', 'abdos']),
  laterales: P(['epaules'], ['trapezes']),
  rowing: P(['dos', 'epaules-arr'], ['biceps', 'trapezes', 'lombaires']),
  'tirage-assis': P(['dos'], ['biceps', 'epaules-arr', 'trapezes']),
  'face-pull': P(['epaules-arr'], ['trapezes', 'dos']),
  developpe: P(['epaules'], ['triceps', 'trapezes']),
  'y-penche': P(['trapezes'], ['epaules-arr', 'lombaires']),
  russian: P(['obliques'], ['abdos']),
  planche: P(['abdos'], ['obliques', 'epaules', 'lombaires']),
  laterale: P(['obliques'], ['abdos', 'epaules']),
  hollow: P(['abdos'], ['quadriceps']),
  'dead-bug': P(['abdos'], ['obliques']),
  velo: P(['abdos', 'obliques'], ['quadriceps']),
  'l-sit': P(['abdos'], ['triceps', 'avant-bras', 'quadriceps']),
  'Cercles de bras': P(['epaules'], ['trapezes']),
  'Chin tucks': P(['cou']),
  'Chat-vache': P(['lombaires'], ['abdos', 'dos']),
  'Rotation du haut du dos à quatre pattes': P(['dos'], ['obliques']),
  'Passage d’épaules à l’élastique': P(['epaules'], ['pecs', 'epaules-arr']),
  'Écarté arrière à l’élastique': P(['epaules-arr'], ['trapezes']),
  'Superman W': P(['trapezes'], ['lombaires', 'epaules-arr']),
  'Tirage superman': P(['dos'], ['lombaires', 'trapezes']),
  'Étirement des pectoraux mains dans le dos': P(['pecs'], ['epaules']),
  'Posture de l’enfant': P(['lombaires'], ['dos']),
  'Étirement de la nuque': P(['cou'], ['trapezes']),
};

// Les muscles d'un exercice, d'après son nom (et la liste MOVES de js/sport.js).
export function workedBy(name, moves = []) {
  if (WORKED[name]) return WORKED[name];
  const move = moves.find((m) => (m.steps ?? []).some((x) => x.name === name));
  return (move && WORKED[move.id]) || P([]);
}

// Les noms à afficher : « Pectoraux, Triceps ».
export const labels = (ids) => ids.map((id) => ZONES[id] ?? id).join(', ');

// ——— Le dessin ———
// Chaque corps fait 100 × 220, milieu à x = 50. On dessine le côté gauche ;
// le côté droit est son reflet.

const BODY_LEFT = [
  // buste et bassin
  '<path d="M50 31C44 31 39 32 35 33.5C30 35 27 38 27 44C27.5 56 29.5 70 31 80C32 90 33.5 98 34 104C33.5 110 34 114 37.5 116.5L50 117Z"/>',
  // bras, avant-bras, main
  '<path d="M28.5 41L21 80" stroke-width="11"/>',
  '<path d="M21 80L15 117" stroke-width="8.5"/>',
  '<circle cx="13.5" cy="124" r="5"/>',
  // cuisse, jambe, pied
  '<path d="M41.5 108L40 160" stroke-width="16"/>',
  '<path d="M40 160L40.5 202" stroke-width="10.5"/>',
  '<ellipse cx="40" cy="208" rx="6.5" ry="3.2"/>',
];
const HEAD = '<ellipse cx="50" cy="14" rx="9" ry="11"/><path d="M45 22H55V33H45Z"/>';

const FRONT = {
  cou: '<path d="M47.2 23.5L44.2 31.5L45.8 32.5L49 25.5Z"/>',
  trapezes: '<path d="M44.5 31.5C41 33.5 37.5 34.5 34.5 35.5L42.5 37.5Z"/>',
  pecs: '<path d="M49.5 40C44 38 37 38 32 42C30 49 32 57 37 59.5C43 61.5 48 60 49.5 57.5Z"/>',
  epaules: '<path d="M31.5 38C26 38 22.5 43 22.5 50C24 55 27.5 55.5 29.5 51.5C30.5 47 31.5 43 33.5 40Z"/>',
  biceps: '<ellipse cx="24.6" cy="64" rx="4.3" ry="10.5" transform="rotate(10 24.6 64)"/>',
  'avant-bras': '<ellipse cx="18.6" cy="96" rx="3.6" ry="13" transform="rotate(9 18.6 96)"/>',
  abdos: '<path d="M49.4 63H45.6Q44.2 63 44.2 64.5V73.5H49.4ZM49.4 75.5H44.2V84.5H49.4ZM49.4 86.5H44.2V98Q44.2 103 47.6 103H49.4Z"/>',
  obliques: '<path d="M42.5 64C38.5 66 36.5 74 37 85C37.5 93 39.5 99 42.5 101Z"/>',
  quadriceps: '<ellipse cx="41.5" cy="138" rx="7" ry="20" transform="rotate(-3 41.5 138)"/>',
  mollets: '<ellipse cx="38.6" cy="180" rx="3.4" ry="13"/>',
};
const BACK = {
  cou: '<path d="M46 23H50V31L46 30Z"/>',
  trapezes: '<path d="M50 28L45.5 29.5C42 33 37 35.5 33 37.5L40 42L50 60Z"/>',
  // de dos, l'épaule se voit surtout par l'arrière ; le côté n'est qu'un liseré
  'epaules-arr': '<path d="M32 38C26.5 38 22.5 43 22.5 50C24 55 27.5 55.5 29.5 51.5C32 52 35 49 36.5 45L33.5 40Z"/>',
  epaules: '<path d="M27 39.5C24 41.5 22.5 45 22.5 50C23.3 52.5 24.6 53.8 25.8 53.6C25 49 25.6 43.5 27 39.5Z"/>',
  triceps: '<ellipse cx="24.4" cy="64" rx="4.4" ry="10.5" transform="rotate(10 24.4 64)"/>',
  'avant-bras': '<ellipse cx="18.6" cy="96" rx="3.6" ry="13" transform="rotate(9 18.6 96)"/>',
  dos: '<path d="M49 62L41 45C37 47 34 55 35 66C36.5 77 42 85 49 89Z"/>',
  lombaires: '<path d="M49.5 90L44 87V103L49.5 106Z"/>',
  fessiers: '<ellipse cx="42" cy="118" rx="8" ry="9"/>',
  ischios: '<ellipse cx="41.3" cy="146" rx="6.4" ry="16"/>',
  mollets: '<ellipse cx="40.3" cy="178" rx="5" ry="12.5"/>',
};

function body(zones, cls, side) {
  const shape = (id, svg) => svg.replace(/^<(\w+)/, `<$1 data-m="${id}" class="mz ${cls(id)}"`);
  const half = BODY_LEFT.join('') + Object.entries(zones).map(([id, svg]) => shape(id, svg)).join('');
  return `<g class="mb-${side}"><g class="mb-body">${HEAD}</g><g class="mb-body">${half}</g><g class="mb-body" transform="translate(100 0) scale(-1 1)">${half}</g></g>`;
}

// La carte : deux corps côte à côte (face, dos) et la légende.
export function muscleMapSVG({ primary = [], secondary = [] } = {}, { legend = true } = {}) {
  const cls = (id) => (primary.includes(id) ? 'm1' : secondary.includes(id) ? 'm2' : 'm0');
  const front = body(FRONT, cls, 'face');
  const back = body(BACK, cls, 'dos');
  const label = `Muscles principaux : ${labels(primary) || 'aucun'}${secondary.length ? `. Secondaires : ${labels(secondary)}` : ''}.`;
  return `<figure class="mmap"><svg class="mmap-svg" viewBox="0 0 230 222" role="img" aria-label="${label}">
    <g transform="translate(6 2)">${front}</g><g transform="translate(124 2)">${back}</g></svg>
    ${legend ? `<figcaption class="mmap-legend"><span><i class="m1"></i>Principaux${primary.length ? ` · ${labels(primary)}` : ''}</span>${secondary.length ? `<span><i class="m2"></i>Secondaires · ${labels(secondary)}</span>` : ''}</figcaption>` : ''}</figure>`;
}
