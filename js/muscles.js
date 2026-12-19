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
// Chaque corps fait 100 × 216, milieu à x = 50. On dessine le côté gauche ;
// le côté droit est son reflet. Le corps est noir, cerné d'un trait clair,
// et les muscles le remplissent, séparés par de fines lignes noires.

// Le contour d'une moitié : du haut de la tête au milieu de l'entrejambe.
const OUTLINE = 'M50 2C44.6 2 41.6 5.8 41.6 11.8C41.6 16.5 42.6 20.6 45.4 23.6L46.2 28.6'
  + 'C42 31.6 39 32.6 35 33.6C29.6 34.8 26.6 38.4 25.8 44.6C24.8 52 23.4 61 21.6 72.4'
  + 'C20.6 79 18.4 90 16.4 100C15.6 104.4 14.6 107.6 13.6 109.6C11.4 111.8 10.2 115 10.4 119.4'
  + 'C10.6 122.6 12.4 125 14.4 124.6C16.2 124.2 16.6 121.4 16.8 118.6C17.4 115.4 18 112.6 18.4 110.4'
  + 'C20.6 101.6 23.6 91 25.2 83.4C26.4 77.6 27.6 70.6 28.8 64.4C29.6 59 30.4 54 31.4 50.6'
  + 'C32.2 58 33.8 66 34.2 74C34.4 82 33 88.6 32.6 96.4C32.2 104.4 32.4 112 33.2 122'
  + 'C34.2 136 35.4 148 36.2 157.4C36.4 163 35.2 170 35.4 178C35.8 187 37.4 194 38.4 200.4'
  + 'C37 203.4 34.6 206.2 34.8 208.6C35.2 210.4 38.6 210.8 42.4 210.6C45.2 210.4 46.6 209.2 46.4 206.6'
  + 'C46 203.6 45.4 201.6 45.6 199.6C46.6 192 47 183 46.6 176C46.2 170 45.8 164 46.4 158'
  + 'C47.4 148 48.2 136 48.8 124C49.2 117 49.6 112.6 50 110.6';
const HALF = `<path class="mb-fill" d="${OUTLINE}Z"/><path class="mb-line" d="${OUTLINE}"/>`;

const FRONT = {
  cou: '<path d="M47.6 22.6L45.4 29.2L47 30L49.2 24.4Z"/>',
  trapezes: '<path d="M46.4 29.4C43 31.8 40 33 37 34L44.6 34.4Z"/>',
  epaules: '<path d="M36.6 34.6C31.4 35 27.8 37.8 27 43.6C26.6 47.6 27 51 28.4 54.2C30 48.4 32.6 42.8 37.4 38.4Z"/>',
  pecs: '<path d="M49.2 36.8C44 35.8 39.6 36.6 36.8 39C33.6 42.4 33.2 48.4 36 51.8C39.6 54.6 45.2 54.4 49.2 52.4Z"/>',
  biceps: '<path d="M31 50.4C31.2 58 29.6 66.8 27 73.2C25 71.2 24.6 64 25.6 57.8C26.4 53.4 28.4 50.6 31 50.4Z"/>',
  'avant-bras': '<path d="M26.4 76.6C25.4 85.6 22.6 96 19.4 105.4C16.8 104 16.2 97 18 89.6C19.8 82.8 22.6 77.6 26.4 76.6Z"/>',
  abdos: '<path d="M49.2 55.6C45.6 55.4 43.6 57 43.6 60.6V85C43.6 92.6 46 97.6 49.2 98.8Z"/>',
  obliques: '<path d="M42 57.2C38.2 60 36.4 67 36.6 76C36.8 84.6 38.8 91.2 42 94.6Z"/>',
  quadriceps: '<path d="M36 103.6C34.4 114 34.8 134 38.4 151C40.6 155.2 44.6 155 45.8 150.4C47.4 136 47.2 119 44.4 108.4C42 105.4 38.6 103.8 36 103.6Z"/>',
  mollets: '<path d="M37 163.6C35.8 172 36.2 184 38.6 195.4C40.6 192 41.4 184 41.2 176C43 172 44.6 168 44.6 163.2C42.6 160.6 39.2 160.8 37 163.6Z"/>',
};
const BACK = {
  cou: '<path d="M47 23.6L46.4 28.6L49.4 30V23.8Z"/>',
  trapezes: '<path d="M49.4 23.6C47.6 25.4 46.8 28 45.6 30C43 32.2 39.4 33.6 36 34.8L42.4 40.4L49.4 62.6Z"/>',
  // de dos, l'épaule se voit surtout par l'arrière ; le côté n'est qu'un liseré
  'epaules-arr': '<path d="M35.4 35.4C31.6 35.8 29.2 37 28.4 38.6C28.2 43.6 28.6 49 29.6 53C32 47.4 35.6 42.8 41.2 40.2Z"/>',
  epaules: '<path d="M27.8 38.6C27 40.4 26.6 42.4 26.8 45.4C27.2 49 27.8 51.4 29 53.6C28 48.6 27.6 43.4 27.8 38.6Z"/>',
  triceps: '<path d="M31 50.8C31.4 58.6 29.8 67 27.2 73.4C25 71.4 24.6 64 25.6 57.8C26.6 53.2 28.6 50.8 31 50.8Z"/>',
  'avant-bras': '<path d="M26.4 76.6C25.4 85.6 22.6 96 19.4 105.4C16.8 104 16.2 97 18 89.6C19.8 82.8 22.6 77.6 26.4 76.6Z"/>',
  dos: '<path d="M49.4 64.6L42 41.8C37.2 43.6 33.6 48 32.8 54.6C33.8 64 36 73.8 40.2 81.6C43.4 85.6 46.6 87.8 49.4 88.6Z"/>',
  lombaires: '<path d="M49.4 90.6C46.4 89.6 43.6 88.4 41.4 86.6C40.8 92.4 41.8 98 44.6 100.8L49.4 102.4Z"/>',
  fessiers: '<path d="M49.4 104C44 102.6 38 103 34.6 107.4C33.2 114 35.2 120.4 41.4 121.8C45.6 122.4 48.6 120.6 49.4 117.4Z"/>',
  ischios: '<path d="M35.4 124.6C34.6 135 35.8 147 38.8 154.6C41.8 157 45 155.8 46 151C47.4 141 47.6 131 46.4 124.6C42.6 126 38.8 126 35.4 124.6Z"/>',
  mollets: '<path d="M37.2 160.4C35.4 166.6 35.4 176 37.6 183.8C39.6 187 42.2 186.2 43.6 182.4C45.6 174 45.6 165.6 44.2 160.4C42 158.6 39.2 158.6 37.2 160.4Z"/>',
};

function body(zones, cls, side) {
  const shape = (id, svg) => svg.replace(/^<(\w+)/, `<$1 data-m="${id}" class="mz ${cls(id)}"`);
  const half = HALF + Object.entries(zones).map(([id, svg]) => shape(id, svg)).join('');
  return `<g class="mb-${side}"><g class="mb-body">${half}</g><g class="mb-body" transform="translate(100 0) scale(-1 1)">${half}</g></g>`;
}

// Le côté qui montre le mieux les muscles principaux : 'face' ou 'dos'.
export function bestSide({ primary = [] } = {}) {
  const only = (a, b) => primary.filter((id) => id in a && !(id in b)).length;
  return only(BACK, FRONT) > only(FRONT, BACK) ? 'dos' : 'face';
}

// Un seul corps (vignette de la liste), du côté qui montre le mieux l'exercice.
export function muscleThumbSVG(worked = {}) {
  const { primary = [], secondary = [] } = worked;
  const cls = (id) => (primary.includes(id) ? 'm1' : secondary.includes(id) ? 'm2' : 'm0');
  const side = bestSide(worked);
  // exercice du haut du corps : on cadre du crâne aux hanches, plus gros
  const legs = ['fessiers', 'quadriceps', 'ischios', 'mollets'].some((id) => primary.includes(id) || secondary.includes(id));
  return `<svg class="mmap-svg${legs ? '' : ' top'}" viewBox="${legs ? '6 0 88 216' : '8 0 84 124'}" aria-hidden="true">${body(side === 'dos' ? BACK : FRONT, cls, side)}</svg>`;
}

// La carte : deux corps côte à côte (face, dos) et la légende.
export function muscleMapSVG({ primary = [], secondary = [] } = {}, { legend = true } = {}) {
  const cls = (id) => (primary.includes(id) ? 'm1' : secondary.includes(id) ? 'm2' : 'm0');
  const front = body(FRONT, cls, 'face');
  const back = body(BACK, cls, 'dos');
  const label = `Muscles principaux : ${labels(primary) || 'aucun'}${secondary.length ? `. Secondaires : ${labels(secondary)}` : ''}.`;
  return `<figure class="mmap"><svg class="mmap-svg" viewBox="0 0 228 216" role="img" aria-label="${label}">
    <g transform="translate(4 2)">${front}</g><g transform="translate(124 2)">${back}</g></svg>
    ${legend ? `<figcaption class="mmap-legend"><span><i class="m1"></i>Principaux${primary.length ? ` · ${labels(primary)}` : ''}</span>${secondary.length ? `<span><i class="m2"></i>Secondaires · ${labels(secondary)}</span>` : ''}</figcaption>` : ''}</figure>`;
}
