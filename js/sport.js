// La séance du jour (S) : Cap la compose à chaque fois. Échauffement posture,
// circuit de 3 exercices (1 poussée, 1 tirage ou épaules, 1 abdos ou gainage),
// retour au calme. 15 min, ou 20 min dans les réglages (state.settings.sportMin).
// Rotation : dans chaque catégorie, l'exercice fait il y a le plus longtemps
// (jamais la même séance deux fois de suite). Progression : chaque exercice a
// des étapes ; toutes tes répétitions réussies, la fois suivante est un peu plus
// dure (+1 répétition, puis l'étape suivante), sinon on garde le même niveau.
// Ce qui est gardé : state.sport = { n, used, prog } (n : séances S faites ;
// used[exercice] : le n de sa dernière fois ; prog[exercice] : { step, reps }),
// et chaque séance dans days[jour].sport = [{ m: [exercices], ok: [oui/non] }].
// La course (days[jour].run = { min, km }) et le tour de taille de la semaine
// (days[jour].waist, days[jour].photo : la photo est prise ce jour-là, gardée
// seulement sur le téléphone) sont ici aussi. Logique pure (sans DOM), testée
// par tests/sport.test.js.
import { addDays, fromKey } from './logic.js';

export const CATS = [
  { id: 'pousse', label: 'Poussée' },
  { id: 'tirage', label: 'Tirage ou épaules' },
  { id: 'abdos', label: 'Abdos ou gainage' },
];

// Les durées : échauffement (6 gestes), circuit (rounds × 3 exercices, effort
// puis pause), retour au calme (4 gestes de 30 s). 15 min et 20 min pile.
export const FORMATS = {
  15: { warm: 30, work: 35, rest: 15, rounds: 4, calm: 30 },
  20: { warm: 40, work: 40, rest: 16, rounds: 5, calm: 30 },
};
export const minutesOf = (m) => (FORMATS[m] ? Number(m) : 15);

const band = 'Prends l’élastique plus dur si tu en as un.';
// Les exercices, par catégorie. steps : du plus facile au plus dur ; min-max :
// répétitions par tour ; hold : une tenue jusqu'au bip (on passe à l'étape
// suivante quand elle est réussie). Les noms sont ceux des records : ne pas
// changer un nom existant (ses records y sont rangés).
export const MOVES = [
  // ——— Poussée ———
  {
    id: 'parallettes', cat: 'pousse', unit: 'pompes', target: 'Pectoraux et triceps · torse ferme',
    why: 'Descendre plus bas que les mains étire le pectoral : un torse ferme et dessiné, pas gonflé.',
    steps: [
      { name: 'Pompes (genoux, parallettes)', min: 6, max: 12, how: 'Genoux au sol, mains sur les parallettes sous les épaules. Descends en 2 s plus bas que les mains, remonte en 1 s.' },
      { name: 'Pompes (sur parallettes)', min: 6, max: 12, how: 'Parallettes sous les épaules, corps droit, ventre serré. Descends en 2 s plus bas que les mains, remonte en 1 s. Tu cales : finis sur les genoux.' },
      { name: 'Pompes (parallettes, descente en 3 s)', min: 5, max: 10, how: 'Comme les pompes aux parallettes, mais descends en 3 s. Remonte en 1 s.' },
      { name: 'Pompes (parallettes, pause en bas)', min: 5, max: 10, how: 'Descends en 3 s, tiens 1 s tout en bas, remonte en 1 s.' },
    ],
  },
  {
    id: 'classiques', cat: 'pousse', unit: 'pompes', target: 'Pectoraux, épaules et triceps · torse ferme',
    why: 'La pompe classique : poitrine, épaules et bras en un geste, sans matériel.',
    steps: [
      { name: 'Pompes sur les genoux', min: 8, max: 15, how: 'Mains sous les épaules, genoux au sol, corps droit des genoux à la tête. Poitrine au ras du tapis.' },
      { name: 'Pompes', min: 6, max: 15, how: 'Mains sous les épaules, corps droit, ventre serré. Poitrine au ras du tapis, remonte bras tendus. Tu cales : finis sur les genoux.' },
      { name: 'Pompes (descente en 3 s)', min: 5, max: 10, how: 'Pompes classiques, mais descends en 3 s. Remonte en 1 s.' },
      { name: 'Pompes (archer assistées)', min: 4, max: 8, how: 'Mains très écartées : descends vers une main, l’autre bras reste presque tendu. Alterne les côtés (le nombre compte les deux).' },
    ],
  },
  {
    id: 'pike', cat: 'pousse', unit: 'pompes pike', target: 'Épaules · dessinées, sans gonfler',
    why: 'Le haut des épaules s’arrondit : des épaules nettes font paraître la taille plus fine.',
    steps: [
      { name: 'Pompes pike (négatives)', min: 3, max: 6, how: 'Mains au sol, fesses en l’air : un V à l’envers. La tête descend en 3 s vers le tapis, puis remonte sur les genoux.' },
      { name: 'Pompes pike (tête sur un coussin)', min: 4, max: 8, how: 'En V à l’envers, la tête descend jusqu’à un coussin posé devant les mains, puis tu pousses.' },
      { name: 'Pompes pike', min: 4, max: 8, how: 'En V à l’envers, la tête descend jusqu’au tapis devant les mains, puis tu pousses bras tendus.' },
      { name: 'Pompes pike (pieds rapprochés)', min: 4, max: 8, how: 'Pieds plus près des mains : le poids passe sur les épaules. La tête frôle le tapis.' },
    ],
  },
  {
    id: 'diamant', cat: 'pousse', unit: 'pompes', target: 'Triceps et pectoraux · arrière des bras dessiné',
    why: 'Le triceps fait les deux tiers du bras : c’est lui qui dessine un bras sec, sans gros biceps.',
    steps: [
      { name: 'Pompes serrées (genoux)', min: 6, max: 12, how: 'Genoux au sol, mains sous la poitrine, pouces et index qui se touchent. Coudes collés aux côtes.' },
      { name: 'Pompes serrées (diamant)', min: 6, max: 10, how: 'Mains sous la poitrine en diamant, coudes collés aux côtes. Descends en 2 s, remonte en 1 s. Tu cales : finis sur les genoux.' },
      { name: 'Pompes serrées (descente en 3 s)', min: 5, max: 8, how: 'Pompes diamant, descente en 3 s, remontée en 1 s.' },
    ],
  },
  {
    id: 'declinees', cat: 'pousse', unit: 'pompes', target: 'Haut des pectoraux et épaules · buste droit',
    why: 'Pieds en hauteur, le haut du torse et l’avant des épaules travaillent : une ligne d’épaules nette.',
    steps: [
      { name: 'Pompes déclinées (pieds sur les parallettes)', min: 5, max: 10, how: 'Pieds posés sur les parallettes, mains au sol sous les épaules, corps droit. Poitrine vers le tapis.' },
      { name: 'Pompes déclinées (pieds sur le lit)', min: 5, max: 10, how: 'Pieds sur le bord du lit (plus haut), mains au sol, ventre serré. Descends en 2 s.' },
    ],
  },
  // ——— Tirage ou épaules (élastique) ———
  {
    id: 'laterales', cat: 'tirage', unit: 'élévations', target: 'Épaules (le côté) · le V vu de face',
    why: 'Le côté de l’épaule s’élargit un peu : au-dessus d’une taille fine, c’est le V vu de face.',
    steps: [
      { name: 'Élévations latérales à l’élastique', min: 10, max: 15, how: 'Debout en chaussures sur le milieu de l’élastique. Monte les bras sur les côtés jusqu’aux épaules en 1 s, coudes un peu pliés, épaules basses. Redescends en 2 s.' },
      { name: 'Élévations latérales à l’élastique (lentes)', min: 8, max: 12, how: `Même geste : tiens 1 s en haut, redescends en 3 s. ${band}` },
    ],
  },
  {
    id: 'rowing', cat: 'tirage', unit: 'rowings', target: 'Dos et arrière des épaules · dos en V',
    why: 'Le grand dorsal élargit le haut du dos : la taille paraît plus fine, c’est ça le V.',
    steps: [
      { name: 'Rowing penché à l’élastique', min: 10, max: 15, how: 'Pieds sur le milieu de l’élastique, genoux pliés, buste penché, dos plat. Tire les coudes vers les hanches, serre 1 s, redescends en 2 s.' },
      { name: 'Rowing penché à l’élastique (lent)', min: 8, max: 12, how: `Même geste : serre 2 s en haut, redescends en 3 s. ${band}` },
    ],
  },
  {
    id: 'tirage-assis', cat: 'tirage', unit: 'tirages', target: 'Dos et biceps · omoplates serrées',
    why: 'Les omoplates se serrent et les épaules s’ouvrent : tu te tiens droit, tu parais plus grand.',
    steps: [
      { name: 'Tirage assis à l’élastique', min: 10, max: 15, how: 'Assis, jambes tendues, élastique autour des pieds. Dos droit, tire les coudes jusqu’aux côtes, serre 1 s, reviens en 2 s.' },
      { name: 'Tirage assis à l’élastique (lent)', min: 8, max: 12, how: `Même geste : serre 2 s, reviens en 3 s. ${band}` },
    ],
  },
  {
    id: 'face-pull', cat: 'tirage', unit: 'tirages', target: 'Arrière des épaules · épaules en arrière, dos droit',
    why: 'L’arrière de l’épaule tire les épaules en arrière : fini le dos rond devant l’écran.',
    steps: [
      { name: 'Face pull assis à l’élastique', min: 10, max: 15, how: 'Assis, élastique autour des pieds. Tire les mains vers ton visage, coudes hauts et écartés, comme un double biceps. Serre 1 s, reviens en 2 s.' },
      { name: 'Face pull assis à l’élastique (lent)', min: 8, max: 12, how: `Même geste : serre 2 s, reviens en 3 s. ${band}` },
    ],
  },
  {
    id: 'developpe', cat: 'tirage', unit: 'développés', target: 'Épaules · rondes et nettes',
    why: 'Pousser au-dessus de la tête arrondit l’épaule et gaine le tronc, sans gonfler le cou.',
    steps: [
      { name: 'Développé épaules à l’élastique', min: 8, max: 12, how: 'Debout sur le milieu de l’élastique, mains aux épaules. Pousse les mains au-dessus de la tête, bras tendus, ventre serré. Redescends en 2 s.' },
      { name: 'Développé épaules à l’élastique (lent)', min: 6, max: 10, how: `Même geste : tiens 1 s en haut, redescends en 3 s. ${band}` },
    ],
  },
  {
    id: 'y-penche', cat: 'tirage', unit: 'Y', target: 'Bas du trapèze · épaules basses, dos droit',
    why: 'Le bas du trapèze descend les épaules : un cou plus long et un dos droit, sans trapèzes qui tassent.',
    steps: [
      { name: 'Y penché à l’élastique', min: 10, max: 15, how: 'Pieds sur le milieu de l’élastique, buste penché, dos plat. Monte les bras tendus en Y devant toi jusqu’aux oreilles, pouces vers le plafond. Redescends en 2 s.' },
      { name: 'Y penché à l’élastique (lent)', min: 8, max: 12, how: `Même geste : tiens 2 s en haut, redescends en 3 s. ${band}` },
    ],
  },
  // ——— Abdos ou gainage ———
  {
    id: 'russian', cat: 'abdos', unit: 'rotations', target: 'Obliques · taille dessinée',
    why: 'Les obliques tiennent la taille : une taille fine et dessinée quand le gras baisse.',
    steps: [
      { name: 'Russian twist (talons au sol)', min: 16, max: 24, how: 'Assis, buste penché en arrière, dos droit, talons au sol. Mains jointes : tourne les épaules d’un côté puis de l’autre.' },
      { name: 'Russian twist', min: 16, max: 24, how: 'Pareil, pieds décollés du tapis. Les pieds retombent : pose les talons et finis.' },
      { name: 'Russian twist (avec une bouteille)', min: 16, max: 24, how: 'Pieds décollés, une bouteille d’eau pleine dans les mains.' },
    ],
  },
  {
    id: 'planche', cat: 'abdos', unit: 'touches', target: 'Abdos profonds · ventre plat, dos protégé',
    why: 'La planche serre le ventre comme une ceinture : c’est elle qui le garde plat.',
    steps: [
      { name: 'Planche sur avant-bras', hold: true, how: 'Coudes sous les épaules, corps droit de la tête aux talons, ventre serré. Respire.' },
      { name: 'Planche sur avant-bras (une jambe levée)', hold: true, how: 'En planche, lève un pied de quelques cm, change de jambe toutes les 5 s.' },
      { name: 'Toucher d’épaules en planche', min: 16, max: 30, how: 'En planche bras tendus, pieds écartés. Touche une épaule avec la main opposée, puis l’autre, sans tourner le bassin.' },
    ],
  },
  {
    id: 'laterale', cat: 'abdos', target: 'Obliques · taille gainée',
    why: 'Les côtés du ventre se gainent : une taille plus fine, vue de face.',
    steps: [
      { name: 'Planche latérale (genou au sol)', hold: true, how: 'Sur le côté, coude sous l’épaule, genoux pliés au sol. Monte le bassin. À la moitié du temps, change de côté.' },
      { name: 'Planche latérale', hold: true, how: 'Sur le côté, coude sous l’épaule, pieds l’un sur l’autre, bassin haut en ligne droite. À la moitié du temps, change de côté.' },
      { name: 'Planche latérale (bras qui tourne)', hold: true, how: 'En planche latérale, passe la main libre sous le torse puis vers le plafond, en boucle. À la moitié du temps, change de côté.' },
    ],
  },
  {
    id: 'hollow', cat: 'abdos', target: 'Grand droit · la tablette',
    why: 'Le hollow serre tout le devant du ventre : le gainage des gymnastes.',
    steps: [
      { name: 'Hollow hold genoux pliés', hold: true, how: 'Sur le dos, bas du dos collé au tapis, épaules décollées, bras vers les pieds, genoux pliés en l’air.' },
      { name: 'Hollow hold (une jambe tendue)', hold: true, how: 'Pareil, une jambe tendue au ras du sol ; change de jambe à la moitié. Le dos décolle : replie-la.' },
      { name: 'Hollow hold (jambes tendues)', hold: true, how: 'Les deux jambes tendues, bras au-dessus de la tête, bas du dos collé. Le dos décolle : plie les genoux.' },
    ],
  },
  {
    id: 'dead-bug', cat: 'abdos', unit: 'mouvements', target: 'Abdos profonds · dos protégé',
    why: 'Bras et jambe opposés bougent, le ventre tient : un gainage qui protège le bas du dos.',
    steps: [
      { name: 'Dead bug', min: 10, max: 16, how: 'Sur le dos, bras vers le plafond, genoux pliés au-dessus des hanches. Allonge un bras et la jambe opposée au ras du sol, reviens, change. Bas du dos collé.' },
      { name: 'Dead bug (lent)', min: 8, max: 14, how: 'Même geste en 3 s aller, 3 s retour. Expire en allongeant.' },
    ],
  },
  {
    id: 'velo', cat: 'abdos', unit: 'touches', target: 'Abdos et obliques · ventre dessiné',
    why: 'L’un des exercices d’abdos qui travaillent le plus, sans matériel.',
    steps: [
      { name: 'Crunch vélo', min: 16, max: 24, how: 'Sur le dos, doigts derrière les oreilles, omoplates décollées. Un coude vers le genou opposé, l’autre jambe s’allonge, puis change. Lentement.' },
      { name: 'Crunch vélo (lent)', min: 16, max: 24, how: 'Même geste : serre 1 s coude contre genou à chaque touche.' },
    ],
  },
  {
    id: 'l-sit', cat: 'abdos', unit: 'tenues de 5 s', target: 'Abdos, triceps et avant-bras · abdos taillés',
    why: 'Les abdos serrent fort en tenue : ils deviennent durs, et les bras travaillent en plus.',
    steps: [
      { name: 'L-sit (un pied décollé)', min: 3, max: 6, how: 'Parallettes de chaque côté des hanches, bras tendus : décolle les fesses et un pied, 5 s. Change de pied.' },
      { name: 'L-sit (genoux groupés)', min: 3, max: 6, how: 'Bras tendus sur les parallettes, décolle les deux pieds, genoux vers la poitrine, 5 s.' },
      { name: 'L-sit (une jambe tendue)', min: 3, max: 6, how: 'Genoux groupés, puis tends une jambe devant toi, 5 s. Change de jambe à chaque tenue.' },
    ],
  },
];

// L'échauffement posture : épaules, haut du dos, nuque, sans mur. 6 sur 8 par
// séance, ceux qui manquent changent à chaque fois.
export const POSTURE = [
  { name: 'Cercles de bras', cue: 'Debout, bras tendus sur les côtés : petits cercles vers l’arrière, de plus en plus grands. Épaules basses.' },
  { name: 'Chin tucks', cue: 'Assis, dos droit, regard devant : recule la tête à l’horizontale (double menton), tiens 3 s, relâche. Sans baisser les yeux.' },
  { name: 'Chat-vache', cue: 'À quatre pattes, lentement : enroule le dos en rentrant le menton, puis creuse-le en levant la tête. Tout le dos bouge.' },
  { name: 'Rotation du haut du dos à quatre pattes', cue: 'À quatre pattes, une main derrière la tête : ouvre le coude vers le plafond en suivant du regard, puis vers le coude opposé. Change de côté à la moitié.' },
  { name: 'Passage d’épaules à l’élastique', cue: 'À genoux, élastique tenu bras tendus, mains très écartées : passe-le au-dessus de la tête puis derrière toi, et reviens. Ça coince : écarte les mains.' },
  { name: 'Écarté arrière à l’élastique', cue: 'Élastique bras tendus devant toi : ouvre les bras en T jusqu’à la poitrine, serre les omoplates 1 s, reviens en 2 s. Tranquille.' },
  { name: 'Superman W', cue: 'À plat ventre, front au-dessus du tapis : décolle la poitrine et tire les coudes vers les côtes en W, serre les omoplates 2 s.' },
  { name: 'Tirage superman', cue: 'À plat ventre, bras tendus devant toi : décolle bras et poitrine, tire les coudes vers les côtes, serre 2 s, retends.' },
];

// Le retour au calme : 4 gestes de 30 s.
export const CALM = [
  { name: 'Étirement des pectoraux mains dans le dos', cue: 'Debout, doigts croisés dans le dos, bras tendus : ouvre la poitrine, épaules basses, respire.' },
  { name: 'Posture de l’enfant', cue: 'À genoux, fesses sur les talons, bras tendus loin devant toi sur le tapis. Relâche le dos et respire lentement.' },
  { name: 'Étirement de la nuque', cue: 'Assis, dos droit : penche doucement l’oreille vers l’épaule, 15 s, puis de l’autre côté. Sans forcer.' },
  { name: 'Respiration 4-6', cue: 'Allongé sur le dos : inspire 4 s par le nez, expire 6 s par la bouche. Le cœur redescend.' },
];

export const moveById = (id) => MOVES.find((m) => m.id === id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Le niveau de départ d'un exercice jamais fait en S : la plus haute étape qui
// a déjà un record (tes anciennes séances comptent), à ce record ; sinon le début.
export function startOf(move, records = {}) {
  for (let i = move.steps.length - 1; i >= 0; i--) {
    const s = move.steps[i];
    const best = Math.max(0, ...Object.entries(records ?? {}).filter(([k]) => k.startsWith(`${s.name}#`)).map(([, r]) => (Number.isFinite(r?.best) ? r.best : 0)));
    if (best > 0) return { step: i, reps: s.hold ? null : clamp(best, s.min, s.max) };
  }
  return { step: 0, reps: move.steps[0].hold ? null : move.steps[0].min };
}

// Où en est un exercice : sa progression gardée, sinon son départ.
export function levelOf(move, sport, records) {
  const p = sport?.prog?.[move.id];
  if (p && Number.isInteger(p.step) && move.steps[p.step]) {
    const s = move.steps[p.step];
    return { step: p.step, reps: s.hold ? null : clamp(Number(p.reps) || s.min, s.min, s.max) };
  }
  return startOf(move, records);
}

// La fois suivante : réussi, un peu plus dur (+1 répétition ; en haut de la
// fourchette ou tenue réussie : l'étape suivante, à son bas) ; raté : pareil.
export function nextLevel(move, level, ok) {
  if (!ok) return level;
  const s = move.steps[level.step];
  const last = level.step >= move.steps.length - 1;
  if (!s.hold && level.reps < s.max) return { step: level.step, reps: level.reps + 1 };
  if (last) return level; // tout en haut : on y reste (élastique plus dur)
  const n = move.steps[level.step + 1];
  return { step: level.step + 1, reps: n.hold ? null : n.min };
}

// L'exercice d'une catégorie pour la prochaine séance : celui fait il y a le
// plus longtemps (jamais fait d'abord, dans l'ordre de la liste).
export function pickMove(cat, sport) {
  const used = sport?.used ?? {};
  const list = MOVES.filter((m) => m.cat === cat);
  return list.reduce((a, m) => ((used[m.id] ?? -1) < (used[a.id] ?? -1) ? m : a), list[0]);
}

// La prochaine séance : un exercice par catégorie (avec son étape et son
// objectif), les 6 gestes de posture et le retour au calme.
export function planSession(sport, records) {
  const n = Number(sport?.n) || 0;
  const moves = CATS.map(({ id }) => {
    const move = pickMove(id, sport);
    const level = levelOf(move, sport, records);
    const step = move.steps[level.step];
    return { cat: id, id: move.id, move, step: level.step, reps: level.reps, name: step.name, hold: !!step.hold };
  });
  const skip = [(n * 2) % POSTURE.length, (n * 2 + 1) % POSTURE.length];
  const warm = POSTURE.filter((_, i) => !skip.includes(i));
  return { n, moves, warm, calm: CALM };
}

// « Vise 8 pompes par tour » : l'objectif d'un exercice de la séance.
export const aimOf = (m) => (m.hold ? 'Tiens jusqu’au bip' : `Vise ${m.reps} ${m.move.unit} par tour`);

// Les étapes du minuteur (même forme que les autres séances).
export function sessionSteps(plan, minutes = 15) {
  const f = FORMATS[minutesOf(minutes)];
  const steps = [{ kind: 'prep', name: 'Prépare-toi', secs: 10, cue: 'Tapis au sol, élastique et parallettes à portée, téléphone posé à côté.' }];
  for (const w of plan.warm) steps.push({ kind: 'warm', name: w.name, secs: f.warm, cue: w.cue });
  const ms = plan.moves;
  for (let r = 1; r <= f.rounds; r++) {
    ms.forEach((m, i) => {
      const s = m.move.steps[m.step];
      steps.push({ kind: 'work', name: m.name, secs: f.work, cue: `${aimOf(m)}. ${s.how}`, target: m.move.target, why: m.move.why, round: r, rounds: f.rounds });
      const after = ms[i + 1] ?? (r < f.rounds ? ms[0] : null);
      steps.push({ kind: 'rest', name: 'Récupère', secs: f.rest, cue: after ? `Ensuite : ${after.name}` : 'Ensuite : retour au calme', round: r, rounds: f.rounds });
    });
  }
  for (const c of plan.calm) steps.push({ kind: 'calm', name: c.name, secs: f.calm, cue: c.cue });
  return steps;
}

// Séance finie : oks[i] = toutes les répétitions de l'exercice i réussies ?
// Renvoie le nouvel état du sport (rotation et progression).
export function finishSession(sport, plan, oks = []) {
  const n = Number(sport?.n) || 0;
  const used = { ...(sport?.used ?? {}) };
  const prog = { ...(sport?.prog ?? {}) };
  plan.moves.forEach((m, i) => {
    used[m.id] = n;
    prog[m.id] = nextLevel(m.move, { step: m.step, reps: m.reps }, !!oks[i]);
  });
  return { ...sport, n: n + 1, used, prog };
}

// ——— Course ———
// Une course notée : durée en minutes (1 à 600), distance en km (0 à 100,
// facultative). null si ce n'est pas lisible.
export function runOf(min, km) {
  const m = Number(String(min ?? '').replace(',', '.'));
  const k = km === '' || km === null || km === undefined ? null : Number(String(km).replace(',', '.'));
  if (!Number.isFinite(m) || m < 1 || m > 600) return null;
  if (k !== null && (!Number.isFinite(k) || k < 0 || k > 100)) return null;
  return k ? { min: Math.round(m), km: Math.round(k * 100) / 100 } : { min: Math.round(m) };
}

// L'allure d'une course (« 5:30 /km »), ou ''.
export function pace(run) {
  if (!run?.km || !run?.min) return '';
  const s = Math.round((run.min * 60) / run.km);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} /km`;
}

const mondayOf = (key) => addDays(key, -((fromKey(key).getDay() + 6) % 7));

// Les courses de la semaine d'un jour : nombre, minutes, km.
export function weekRuns(state, key) {
  const monday = mondayOf(key);
  const out = { count: 0, min: 0, km: 0 };
  for (let i = 0; i < 7; i++) {
    const r = state.days?.[addDays(monday, i)]?.run;
    if (!r?.min) continue;
    out.count++;
    out.min += r.min;
    out.km += r.km ?? 0;
  }
  out.km = Math.round(out.km * 10) / 10;
  return out;
}

// ——— Photo et tour de taille de la semaine ———
// Ce qui manque cette semaine (à partir du lundi) : le tour de taille, la photo.
export function bodyDue(state, today) {
  const monday = mondayOf(today);
  let waist = false;
  let photo = false;
  for (let k = monday; k <= today; k = addDays(k, 1)) {
    const d = state.days?.[k];
    if (Number.isFinite(d?.waist)) waist = true;
    if (d?.photo) photo = true;
  }
  return { waist: !waist, photo: !photo, any: !waist || !photo, monday };
}

// L'évolution : une ligne par semaine (la plus ancienne d'abord), avec le
// dernier tour de taille noté et le jour de la photo. Seulement les semaines
// où quelque chose est noté, les n dernières.
export function bodyWeeks(state, today, n = 12) {
  const weeks = new Map();
  for (const [k, d] of Object.entries(state.days ?? {})) {
    if (k > today || (!Number.isFinite(d?.waist) && !d?.photo)) continue;
    const m = mondayOf(k);
    const w = weeks.get(m) ?? { monday: m, waist: null, waistDay: null, photo: null };
    if (Number.isFinite(d.waist) && (!w.waistDay || k > w.waistDay)) Object.assign(w, { waist: d.waist, waistDay: k });
    if (d.photo && (!w.photo || k > w.photo)) w.photo = k;
    weeks.set(m, w);
  }
  const list = [...weeks.values()].sort((a, b) => a.monday.localeCompare(b.monday)).slice(-n);
  const first = list.find((w) => w.waist !== null)?.waist ?? null;
  return list.map((w) => ({ ...w, diff: w.waist !== null && first !== null ? Math.round((w.waist - first) * 10) / 10 : null }));
}
