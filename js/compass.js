// La Boussole : ton bilan de vie de 2 minutes, en touches, une fois par
// semaine (le dimanche, c'est idéal). 10 domaines, une question concrète sur
// les 7 derniers jours, 5 réponses (0 à 4). Elle te donne ton levier : le
// domaine à travailler d'abord (à égalité, la base passe devant : sommeil,
// moral, manger…), avec une seule action simple, ton point fort, et un texte
// à coller dans Claude pour qu'il te dise quoi changer et comment. Avec
// « Qui tu veux devenir » (ce qui compte pour toi, ta vie dans un an, ton vœu
// en WOOP : vœu, meilleur résultat, obstacle, plan) et ta journée type.
// Gardé dans state.compass : checks[lundi] = { domaine: 0..4, at }, vision,
// myths (les réponses de Vrai ou bullshit, maxing.js). Logique pure (sans
// DOM), testée par tests/compass.test.js.
import { mondayOf, fromKey, clockFr } from './logic.js';

const DAYS = ['Jamais', '1 ou 2 jours', '3 ou 4 jours', '5 ou 6 jours', 'Tous les jours'];

export const AREAS = [
  { id: 'sommeil', icon: 'moon', name: 'Sommeil', q: 'Levé à ton heure ({wake}), week-end compris', a: DAYS },
  { id: 'corps', icon: 'dumbbell', name: 'Corps', q: 'Séances faites, même en version flemme', a: ['Aucune', '1 séance', '2 séances', '3 séances', '4 ou plus'] },
  { id: 'dehors', icon: 'sun', name: 'Dehors', q: 'Au moins 20 minutes dehors, à la lumière du jour', a: DAYS },
  { id: 'manger', icon: 'utensils', name: 'Manger', q: 'Tes 2 vrais repas, sans grignoter le soir', a: DAYS },
  { id: 'soin', icon: 'sparkles', name: 'Soin de toi', q: 'Douche, dents, peau, cheveux, habits propres', a: ['Laissé aller', 'Le strict minimum', 'Correct', 'Bien', 'Au top'] },
  { id: 'ecrans', icon: 'phone-off', name: 'Écrans', q: 'Jeu et téléphone, par jour en moyenne', a: ['Plus de 8 h', '6 à 8 h', '4 à 6 h', '2 à 4 h', 'Moins de 2 h'] },
  { id: 'liens', icon: 'message', name: 'Les autres', q: 'Vu ou vraiment parlé avec un pote ou ta famille', a: ['Personne', '1 fois', '2 ou 3 fois', '4 ou 5 fois', 'Presque tous les jours'] },
  { id: 'argent', icon: 'briefcase', name: 'Argent', q: 'Avancé vers un job ou de l’argent (CV, candidature, appel)', a: ['Rien', 'J’y ai pensé', '1 action', '2 ou 3 actions', 'Je travaille déjà'] },
  { id: 'apprendre', icon: 'book-open', name: 'Apprendre', q: 'Appris quelque chose d’utile (leçon, livre, savoir-faire)', a: ['Rien', '1 fois', '2 ou 3 fois', '4 ou 5 fois', 'Tous les jours'] },
  { id: 'moral', icon: 'sprout', name: 'Moral', q: 'Ton moral, sur toute la semaine', a: ['Très bas', 'Bas', 'Moyen', 'Bien', 'Très bien'] },
];

// À égalité, on travaille d'abord la base : le sommeil et le moral portent le reste.
export const LEVER_ORDER = ['sommeil', 'moral', 'manger', 'dehors', 'corps', 'ecrans', 'soin', 'liens', 'argent', 'apprendre'];

// Une seule action par domaine : [score 0-1, score 2-3, score 4].
// {wake} : ton réveil visé ; {off} : l'heure où la manette se range.
export const ADVICE = {
  sommeil: [
    'Un seul repère cette semaine : debout à {wake} tous les jours, même le week-end, volets ouverts tout de suite. Le coucher suivra tout seul.',
    'Tu y es presque : garde {wake} les 7 jours, et range la manette à {off}.',
    'Ton rythme tient : c’est la base de tout le reste. Ne change rien.',
  ],
  moral: [
    'Chaque matin, écris une chose utile et une chose agréable à faire, toutes petites, et fais-les. L’envie revient après l’action. Et parles-en à quelqu’un.',
    'Repère ce qui t’a fait du bien cette semaine, et refais-le exprès.',
    'Le moral est bon : note ce qui marche, pour t’en souvenir les jours sans.',
  ],
  manger: [
    'Juste tes 2 vrais repas, choisis en une touche dans Manger. Et n’achète plus ce que tu grignotes la nuit.',
    'Contre le grignotage du soir : brosse-toi les dents juste après le dîner, la cuisine est fermée.',
    'Tes repas tiennent. Garde des protéines à chaque repas.',
  ],
  dehors: [
    '10 minutes dehors juste après le réveil, même s’il fait gris : la lumière recale ton horloge et remonte le moral.',
    'Une marche de 20 minutes par jour avant la nuit (vers 17 h en hiver), une série ou un podcast dans les oreilles.',
    'Tu prends l’air tous les jours : continue, surtout en hiver.',
  ],
  corps: [
    'Une seule séance B cette semaine, même courte. Pas envie ? 5 pompes et 30 secondes de gainage : ça compte.',
    'Vise B un jour sur deux, à l’heure que tu veux. Quand c’est facile, ajoute une répétition.',
    'Tu t’entraînes bien. Dors et mange assez de protéines pour que ça paie.',
  ],
  ecrans: [
    'Le jeu vient après ton minimum du jour, jamais avant. Et la manette se range à {off}.',
    'Téléphone dans une autre pièce pendant ton bloc utile du matin.',
    'Tu gères tes écrans : c’est rare, garde-le.',
  ],
  soin: [
    'Le minimum chaque matin : douche, dents, déodorant, habits propres. 10 minutes qui changent comment tu te sens.',
    'Ajoute la crème solaire le matin et une coupe qui te va : c’est ce qui se voit le plus.',
    'Tu prends soin de toi : ça se voit.',
  ],
  liens: [
    'Envoie un message à un pote aujourd’hui, juste « ça dit quoi ? », et propose un truc simple : une marche, un jeu, un kebab.',
    'Vois quelqu’un en vrai cette semaine, pas seulement en ligne.',
    'Tu es bien entouré : c’est une force, même pour ta santé.',
  ],
  argent: [
    'Une seule action : écris ton CV avec Claude (colle-lui tout ce que tu as déjà fait, même petit).',
    '3 candidatures cette semaine, notées quelque part. Avec le permis, vise aussi les jobs avec voiture.',
    'Tu avances. La suite : un coussin de 500 € sur le Livret A avant d’investir plus.',
  ],
  apprendre: [
    'Une leçon de 5 minutes : Comprendre ton corps (dans Manger) ou une leçon d’Argent.',
    '10 pages par jour de ton livre, ou une leçon par jour.',
    'Tu apprends tous les jours : tu prends de l’avance sans le voir.',
  ],
};

// Ce qui compte pour toi : tu en choisis 3 au plus.
export const VALUES = ['Liberté', 'Indépendance', 'Argent', 'Physique', 'Santé', 'Famille', 'Amis', 'Amour', 'Respect', 'Réussir', 'Apprendre', 'Créer', 'Aventure', 'Aider les autres', 'Calme', 'Fun'];
export const VALUES_MAX = 3;

// Qui tu veux devenir : ta vie dans un an, puis ton vœu en WOOP (Oettingen) :
// rêver, puis prévoir l'obstacle et le plan « si… alors… ».
export const VISION_FIELDS = [
  { id: 'year', label: 'Dans un an, si tout s’est bien passé : ta journée ressemble à quoi ?', ph: 'Ex. : je me lève à 8 h, je pars bosser en voiture, je m’entraîne 3 fois par semaine…' },
  { id: 'wish', label: 'Ton vœu : ce que tu veux le plus réussir dans les 4 semaines qui viennent', ph: 'Ex. : avoir mon permis et décrocher un job' },
  { id: 'outcome', label: 'Le meilleur résultat : qu’est-ce que ça changerait pour toi ?', ph: 'Ex. : aller où je veux, avoir mon propre argent' },
  { id: 'obstacle', label: 'L’obstacle en toi : ce qui risque le plus de te bloquer', ph: 'Ex. : la flemme le matin, le jeu tard le soir' },
  { id: 'plan', label: 'Ton plan : « Si [l’obstacle], alors je [une action simple] »', ph: 'Ex. : si j’ai la flemme, alors je mets juste mes chaussures et je descends' },
];
const TEXT_MAX = 1000;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isKey = (k) => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k);
const isLevel = (v) => Number.isInteger(v) && v >= 0 && v <= 4;

// Les réponses d'une semaine, nettoyées (domaines connus, 0 à 4).
function clean(answers) {
  const out = {};
  if (!isObj(answers)) return out;
  for (const a of AREAS) if (isLevel(answers[a.id])) out[a.id] = answers[a.id];
  return out;
}

// La Boussole gardée, toujours lisible (même vide ou abîmée).
export function compassOf(compass) {
  const c = isObj(compass) ? compass : {};
  const checks = {};
  if (isObj(c.checks)) for (const [k, v] of Object.entries(c.checks)) if (isKey(k) && isObj(v)) checks[k] = v;
  return { ...c, checks, vision: isObj(c.vision) ? c.vision : {}, myths: isObj(c.myths) ? c.myths : {} };
}

export const weekOf = (key) => mondayOf(key);
export const checkFor = (compass, key) => clean(compassOf(compass).checks[mondayOf(key)]);

// Une réponse : enregistrée dans la semaine du jour (lundi), sans rien toucher d'autre.
export function pickAnswer(compass, today, area, v) {
  const c = compassOf(compass);
  if (!AREAS.some((a) => a.id === area) || !isLevel(v) || !isKey(today)) return c;
  const week = mondayOf(today);
  return { ...c, checks: { ...c.checks, [week]: { ...clean(c.checks[week]), [area]: v, at: today } } };
}

// La semaine remplie juste avant (au moins une réponse), ou null.
export function previousCheck(compass, key) {
  const c = compassOf(compass);
  const week = mondayOf(key);
  const before = Object.keys(c.checks).filter((k) => k < week && Object.keys(clean(c.checks[k])).length).sort();
  const last = before.at(-1);
  return last ? { week: last, answers: clean(c.checks[last]) } : null;
}

// Les scores (0 à 100), le levier (le plus bas, la base d'abord à égalité)
// et le point fort (le plus haut), une fois les 10 questions remplies.
export function compassResult(answers) {
  const a = clean(answers);
  const scores = AREAS.map((ar) => ({ id: ar.id, v: a[ar.id] ?? null, pct: a[ar.id] === undefined ? null : a[ar.id] * 25 }));
  const done = scores.filter((s) => s.v !== null).length;
  const complete = done === AREAS.length;
  const overall = done ? Math.round((scores.reduce((t, s) => t + (s.v ?? 0), 0) / done) * 25) : null;
  let lever = null;
  let strong = null;
  if (complete) {
    const vals = scores.map((s) => s.v);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    lever = LEVER_ORDER.find((id) => a[id] === min);
    if (max > min) strong = AREAS.find((ar) => a[ar.id] === max).id;
  }
  return { scores, done, total: AREAS.length, complete, overall, lever, strong };
}

// Ce qui a bougé depuis la semaine d'avant : { domaine: écart }, et la note globale.
export function compassTrend(compass, key) {
  const prev = previousCheck(compass, key);
  if (!prev) return null;
  const cur = checkFor(compass, key);
  const delta = {};
  for (const a of AREAS) if (cur[a.id] !== undefined && prev.answers[a.id] !== undefined) delta[a.id] = cur[a.id] - prev.answers[a.id];
  const now = compassResult(cur).overall;
  const before = compassResult(prev.answers).overall;
  return { week: prev.week, delta, overall: now === null || before === null ? null : now - before, before };
}

// Moral bas cette semaine : 'low' ; deux semaines remplies de suite : 'twice'.
export function moodAlert(compass, key) {
  const cur = checkFor(compass, key).moral;
  if (cur === undefined || cur > 1) return null;
  const prev = previousCheck(compass, key)?.answers.moral;
  return prev !== undefined && prev <= 1 ? 'twice' : 'low';
}

// La question d'un domaine, avec ton réveil glissé dedans.
export const areaQuestion = (area, vars = {}) => area.q.replace(/\{(\w+)\}/g, (m, k) => String(vars[k] ?? m));

// L'action à faire pour un domaine et un score, avec tes heures.
export function adviceFor(id, v, vars = {}) {
  const list = ADVICE[id];
  if (!list || !isLevel(v)) return '';
  const line = list[v <= 1 ? 0 : v <= 3 ? 1 : 2];
  return line.replace(/\{(\w+)\}/g, (m, k) => String(vars[k] ?? m));
}

// Ce qui compte pour toi : toucher une valeur la met ou l'enlève (3 au plus).
export function toggleValue(values, v) {
  const list = Array.isArray(values) ? values.filter((x) => VALUES.includes(x)) : [];
  if (!VALUES.includes(v)) return list;
  if (list.includes(v)) return list.filter((x) => x !== v);
  return list.length >= VALUES_MAX ? list : [...list, v];
}

// Une réponse de « Qui tu veux devenir » (champ connu, texte borné).
export function setVision(compass, field, value) {
  const c = compassOf(compass);
  if (field === 'values') return { ...c, vision: { ...c.vision, values: toggleValue(c.vision.values, value) } };
  if (!VISION_FIELDS.some((f) => f.id === field)) return c;
  return { ...c, vision: { ...c.vision, [field]: String(value ?? '').slice(0, TEXT_MAX) } };
}

export function visionOf(compass) {
  const v = compassOf(compass).vision;
  const out = { values: Array.isArray(v.values) ? v.values.filter((x) => VALUES.includes(x)).slice(0, VALUES_MAX) : [] };
  for (const f of VISION_FIELDS) out[f.id] = typeof v[f.id] === 'string' ? v[f.id].trim() : '';
  return out;
}

// ---------- Ta journée type ----------
// Calée sur ton réveil et ton coucher visés : seules ces deux heures comptent
// vraiment, le reste bouge comme tu veux. Le sport le matin ou l'après-midi
// avance l'horloge (Youngstedt 2019), la lumière du matin aussi.
const toMin = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm ?? ''));
  if (!m) return null;
  const t = Number(m[1]) * 60 + Number(m[2]);
  return Number(m[1]) < 24 && Number(m[2]) < 60 ? t : null;
};
const toHHMM = (t) => {
  const x = ((t % 1440) + 1440) % 1440;
  return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
};

export function dayTemplate(wake, bed) {
  const w = toMin(wake) ?? 8 * 60;
  let b = toMin(bed) ?? 23 * 60 + 30;
  if (b <= w) b += 1440; // coucher après minuit
  return [
    { at: toHHMM(w), icon: 'alarm', title: 'Debout', text: 'Volets ouverts tout de suite, un grand verre d’eau, puis ta routine du matin.' },
    { at: toHHMM(w + 15), icon: 'sun', title: '10 minutes dehors', text: 'La lumière du matin recale ton horloge, même quand il fait gris.' },
    { at: toHHMM(w + 60), icon: 'target', title: 'Ton bloc utile, 45 minutes', text: 'La chose la plus importante du jour, téléphone dans une autre pièce : ton CV, une candidature, une leçon.' },
    { at: toHHMM(w + 120), icon: 'dumbbell', title: 'Bouger', text: 'La séance B un jour sur deux, sinon une marche. Le matin ou l’après-midi, ça aide aussi à te recaler.' },
    { at: toHHMM(w + 240), icon: 'utensils', title: '1er repas', text: 'Un de tes repas, en une touche dans Manger.' },
    { at: toHHMM(w + 360), icon: 'map', title: 'Dehors avant la nuit', text: '20 minutes de marche tant qu’il fait jour. Ensuite, temps libre : jeu, potes, série.' },
    { at: toHHMM(b - 240), icon: 'utensils', title: '2e repas', text: 'Puis les dents : la cuisine est fermée jusqu’à demain.' },
    { at: toHHMM(b - 60), icon: 'phone-off', title: 'Manette rangée', text: 'Téléphone en charge loin du lit, lumière douce : ta routine du soir.' },
    { at: toHHMM(b), icon: 'moon', title: 'Au lit', text: 'Même heure chaque soir : c’est la régularité qui compte le plus.' },
  ];
}

// L'heure où la manette se range : une heure avant le coucher.
export const screensOff = (bed) => toHHMM((toMin(bed) ?? 23 * 60 + 30) - 60);

// ---------- Le texte à coller dans Claude ----------
export const COMPASS_ASK = 'Claude : dis-moi quel point améliorer en premier, comment faire concrètement cette semaine, et pose-moi les questions qui m’aident à y voir plus clair.';

const fmtDelta = (d) => (d > 0 ? ` (+${d})` : d < 0 ? ` (${d})` : '');

// vars : { wake, bed } au format « HH:MM ».
export function compassSummary(compass, today, vars = {}) {
  const week = mondayOf(today);
  const cur = checkFor(compass, today);
  const res = compassResult(cur);
  const trend = compassTrend(compass, today);
  const times = { wake: clockFr(vars.wake ?? '08:00'), off: clockFr(screensOff(vars.bed)) };
  const name = (id) => AREAS.find((a) => a.id === id).name;
  const lines = [`Ma boussole Cap · semaine du ${fromKey(week).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}`];
  if (!res.done) lines.push('Bilan de la semaine : pas encore rempli.');
  else {
    lines.push(`Note globale : ${res.overall}/100${trend?.overall != null ? ` (semaine d’avant : ${trend.before}/100)` : ''}${res.complete ? '' : ` · ${res.done}/${res.total} questions`}`);
    for (const a of AREAS) {
      if (cur[a.id] === undefined) continue;
      const q = areaQuestion(a, times);
      lines.push(`${a.name} : ${a.a[cur[a.id]]} · ${cur[a.id]}/4${fmtDelta(trend?.delta[a.id] ?? 0)} · ${q[0].toLowerCase()}${q.slice(1)}`);
    }
    if (res.lever) lines.push(`Mon levier de la semaine : ${name(res.lever)}. ${adviceFor(res.lever, cur[res.lever], times)}`);
    if (res.strong) lines.push(`Mon point fort : ${name(res.strong)}`);
    const mood = moodAlert(compass, today);
    if (mood === 'twice') lines.push('Moral bas deux semaines de suite.');
  }
  const v = visionOf(compass);
  if (v.values.length) lines.push(`Ce qui compte pour moi : ${v.values.join(', ')}`);
  const said = { year: 'Dans un an', wish: 'Mon vœu (4 semaines)', outcome: 'Le meilleur résultat', obstacle: 'L’obstacle en moi', plan: 'Mon plan si… alors…' };
  for (const f of VISION_FIELDS) if (v[f.id]) lines.push(`${said[f.id]} : ${v[f.id].replace(/\s*\n\s*/g, ' / ')}`);
  lines.push(`Réveil visé : ${times.wake} · coucher visé : ${clockFr(vars.bed ?? '23:30')}`);
  return lines.join('\n');
}
