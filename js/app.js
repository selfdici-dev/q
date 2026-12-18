// Cap : les écrans et les gestes (DOM). Refonte de décembre 2026 : 3 onglets
// (Aujourd'hui, Séance, Progrès) autour d'un symbole, l'orbite lumineuse, et
// les réglages derrière la roue dentée. Toute la logique est dans des modules
// sans DOM (logic.js, sport.js, orbit.js, summary.js…), testés dans tests/. Les données (objet
// state dans localStorage['cap-v1']) gardent exactement leur forme : les
// parties retirées de l'écran gardent leurs données, et elles comptent
// toujours pour l'XP et la chaîne.
import {
  todayKey, fromKey, dayStatus, sprintInfo,
  totalXP, levelInfo, regularityGrid, retireHabits, sessionKcal, lastValue, DEFAULT_WEIGHT,
  goalOf, nextTarget, logRecord, beatBy, combien, logChoices, toLog, recordKey, spokenStep,
  dropRecords, increased, XP,
} from './logic.js';
import {
  DEFAULT_HABITS, DEFAULT_RULES, workoutById, WEEK_PLAN, baseName, demoUrl,
} from './data.js';
import {
  planSession, sessionSteps, finishSession, aimOf, minutesOf, runOf, pace, CATS, MOVES,
} from './sport.js';
import { createMoney, DEFAULT_CALC, DEFAULT_WEALTH } from './money.js';
import { daySummary, weekSummary } from './summary.js';
import { backupStatus, validateBackup } from './backup.js';
import { wakeAt8 } from './routines.js';
import { icon } from './icons.js';
import { ringFill, rollDigits, countAt, shortCue } from './seance-fx.js';
import { silhouetteSVG, targetFor } from './silhouette.js';
import { muscleMapSVG, workedBy, labels } from './muscles.js';
import { dayOrbit, orbitPoint, sessionCount, starField, skyShadows } from './orbit.js';

const STORE = 'cap-v1';
const POMO_WORK = 25 * 60;
const MAX_IMPORT = 20 * 1024 * 1024; // une sauvegarde Cap pèse quelques centaines de Ko

// ---------- état (forme inchangée : voir CLAUDE.md, règle 2) ----------

function freshState() {
  return {
    version: 1,
    settings: {
      startDate: todayKey(),
      bedtimeTarget: '23:30',
      wakeTarget: '08:00',
      wakePlanStart: null,
      screenTarget: 180,
      weightTarget: 70,
      level: 1,
      lastExport: null,
      theme: 'dark', // plus lu : Cap est sombre
      voice: false, // coach vocal pendant la séance
      voiceURI: 'auto',
      creatine: true, // case « Créatine » dans Manger, hors chaîne
      decor: 'salle', // anciens décors (retirés, plus lus)
      decorsSeen: ['salle'],
      trophiesSeen: [], // anciens trophées (retirés de l'écran, gardés)
      outfit: [],
      gearSeen: [],
      sportMin: 15, // durée de la séance du jour : 15 ou 20 min (sport.js)
    },
    habits: structuredClone(DEFAULT_HABITS),
    rules: [...DEFAULT_RULES],
    days: {},
    reviews: {},
    tests: [],
    lessons: {},
    trades: [],
    calc: { ...DEFAULT_CALC },
    wealth: structuredClone(DEFAULT_WEALTH),
    books: {},
    setup: {},
    feels: [],
    records: {},
    srs: {},
    myCards: [],
    compass: { checks: {}, vision: {}, myths: {} }, // ancienne Boussole (retirée, gardée)
    sport: { n: 0, used: {}, prog: {} },
    games: {
      blocs: { best: 0, plays: 0, lines: 0, cur: null }, calc: { best: 0, plays: 0, streak: 0 },
      cristaux: { level: 1, top: 0, best: 0, plays: 0, cur: null }, sudoku: { solved: { facile: 0, moyen: 0, difficile: 0 }, best: {}, plays: 0, cur: null },
      serpent: { best: 0, plays: 0 }, paires: { level: 1, top: 0, best: {}, plays: 0, cur: null }, code: { wins: 0, plays: 0, best: 0, cur: null },
      briques: { best: 0, level: 0, plays: 0 }, taquin: { best: {}, plays: 0, cur: null }, echo: { best: 0, plays: 0 },
    },
    ui: { moneyTab: 'parcours', meTab: 'programme', lesson: null, lastLevel: 1 },
    timers: { pomo: { mode: 'work', endAt: null, remaining: POMO_WORK, label: '' }, urge: { endAt: null } },
  };
}

function load() {
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return freshState();
    const s = JSON.parse(raw);
    const base = freshState();
    const st = {
      ...base, ...s,
      settings: { ...base.settings, ...s.settings },
      timers: { ...base.timers, ...s.timers },
      calc: { ...base.calc, ...s.calc },
      wealth: { ...base.wealth, ...s.wealth },
      ui: { ...base.ui, ...s.ui, lesson: null },
      games: { ...base.games, ...s.games },
      sport: { ...base.sport, ...s.sport },
    };
    st.settings = wakeAt8(st.settings);
    const ids = st.habits.map((h) => h.id);
    for (const d of Object.values(st.days)) d.ids ??= ids;
    if (retireHabits(st, todayKey())) localStorage.setItem(STORE, JSON.stringify(st));
    return st;
  } catch {
    return freshState();
  }
}

let state = load();

const save = () => {
  try {
    localStorage.setItem(STORE, JSON.stringify(state));
  } catch {
    toast('Sauvegarde impossible : exporte tes données.');
  }
};

function day(key) {
  if (!state.days[key]) state.days[key] = { habits: {} };
  const d = state.days[key];
  if (!d.habits) d.habits = {};
  if (!d.ids || key === todayKey()) d.ids = state.habits.map((h) => h.id);
  return d;
}

// Ne fait que monter le niveau d'une habitude (jamais descendre automatiquement).
function raiseHabit(key, id, level) {
  if (!state.habits.some((h) => h.id === id)) return;
  const d = day(key);
  if ((d.habits[id] ?? 0) < level) d.habits[id] = level;
}

// ---------- utilitaires ----------

const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtClock = (secs) => `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
const fmtStep = (secs) => (secs < 60 ? String(Math.max(0, Math.ceil(secs))) : `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`);
const fmtInt = (n) => Math.round(n).toLocaleString('fr-FR');
const dec = (v) => String(v).replace('.', ',');
const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const longDate = (key) => {
  const t = fromKey(key).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return t.charAt(0).toUpperCase() + t.slice(1);
};
const shortDate = (key) => fromKey(key).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
const seen = new Map(); // ce qui était affiché (écran seulement) : n'animer que ce qui change

function toast(msg, ms = 3000) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.remove('out');
  t.style.animation = 'none';
  void t.offsetWidth;
  t.style.animation = '';
  t.hidden = false;
  clearTimeout(toast.h);
  toast.h = setTimeout(() => {
    t.classList.add('out');
    toast.h = setTimeout(() => (t.hidden = true), 220);
  }, ms);
}

// Vibration aux moments clés. Android : navigator.vibrate. iPhone : un
// interrupteur caché qu'on bascule déclenche le petit « clic » (iOS 18+).
let hapticSwitch = null;
function haptic(pattern = 10) {
  if (navigator.vibrate?.(pattern)) return;
  try {
    if (!hapticSwitch) {
      hapticSwitch = document.createElement('label');
      hapticSwitch.className = 'haptic';
      hapticSwitch.setAttribute('aria-hidden', 'true');
      hapticSwitch.innerHTML = '<input type="checkbox" switch tabindex="-1">';
      document.body.appendChild(hapticSwitch);
    }
    hapticSwitch.click();
  } catch { /* pas de vibration */ }
}

// Confettis aux couleurs de l'accent (cuivre, crème, cuivre foncé).
function celebrate(msg) {
  toast(msg);
  haptic([30, 40, 30]);
  if (reduceMotion()) return;
  const box = document.createElement('div');
  box.className = 'confetti';
  const colors = ['#e8935a', '#f4efe8', '#b8683a', '#f2b48a'];
  for (let i = 0; i < 36; i++) {
    const c = document.createElement('i');
    c.style.left = `${Math.random() * 100}%`;
    c.style.background = colors[i % colors.length];
    c.style.animationDelay = `${Math.random() * 0.3}s`;
    c.style.setProperty('--dx', `${(Math.random() - 0.5) * 160}px`);
    c.style.setProperty('--rot', `${Math.random() * 720}deg`);
    box.appendChild(c);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 2200);
}

// Une gerbe d'étincelles depuis un élément (fin de séance, record battu).
function sparks(from, count = 30) {
  if (reduceMotion()) return;
  const r = from?.getBoundingClientRect?.();
  const x = r ? r.left + r.width / 2 : innerWidth / 2;
  const y = r ? r.top + r.height / 2 : innerHeight * 0.36;
  const box = document.createElement('div');
  box.className = 'sparks';
  for (let i = 0; i < count; i++) {
    const c = document.createElement('i');
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const v = 70 + Math.random() * 110;
    c.style.cssText = `left:${x}px;top:${y}px;--bx:${(Math.cos(a) * v).toFixed(1)}px;--by:${(Math.sin(a) * v - 30).toFixed(1)}px;--s:${(0.5 + Math.random()).toFixed(2)};animation-delay:${(Math.random() * 0.08).toFixed(2)}s`;
    box.appendChild(c);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 1400);
}

// Chiffres qui défilent : <span data-roll="clé">valeur</span>. Après chaque
// affichage, seuls les chiffres qui ont changé glissent.
const rolled = new Map();
const roll = (key, value) => `<span class="roll" data-roll="${key}">${esc(value)}</span>`;
function runRolls(root = document) {
  for (const el of root.querySelectorAll('[data-roll]')) {
    const key = el.dataset.roll;
    const next = el.textContent;
    const prev = rolled.get(key);
    rolled.set(key, next);
    if (prev === undefined || prev === next || reduceMotion()) continue;
    const padded = prev.padStart(next.length, ' ');
    el.innerHTML = rollDigits(prev, next).map((d, i) => (d.changed
      ? `<span class="dg go"><b class="out">${esc(padded.at(i - next.length) ?? '')}</b><b class="in">${esc(d.ch)}</b></span>`
      : `<span class="dg"><b>${esc(d.ch)}</b></span>`)).join('');
  }
}

// Les nombres de la fin de séance montent de 0 à leur valeur.
function countUp(root) {
  const els = [...root.querySelectorAll('[data-count]')];
  if (!els.length || reduceMotion()) return;
  const t0 = performance.now();
  const step = (now) => {
    const t = (now - t0) / 1100;
    for (const e of els) e.textContent = countAt(Number(e.dataset.count), t);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Copie dans le presse-papiers (rien ne sort de l'appareil).
async function copyText(text, okMsg) {
  try {
    await navigator.clipboard.writeText(text);
    toast(okMsg);
    haptic(15);
  } catch {
    openSheet('Texte à copier', `<p class="hint">La copie automatique n’a pas marché : appuie longuement dans le texte, puis « Tout sélectionner » et « Copier ».</p><textarea readonly rows="12">${esc(text)}</textarea>`);
    $('#sheet textarea')?.select();
  }
}

// ---------- fiche qui monte du bas ----------

let sheetOpener = null;
let lastTouch = null;
addEventListener('pointerdown', (e) => { lastTouch = { x: e.clientX, y: e.clientY, at: Date.now() }; }, { capture: true, passive: true });
let sheetKind = null; // quelle fiche est ouverte (pour la redessiner après un geste)
function openSheet(title, body, kind = null) {
  const el = $('#sheet');
  if (el.hidden) sheetOpener = document.activeElement;
  sheetKind = kind;
  el.classList.remove('out');
  el.innerHTML = `<div class="sheet-back" data-act="sheet-close"></div>
    <div class="sheet-panel" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <div class="sheet-head"><h2 id="sheet-title">${title}</h2><button class="icon-btn" data-act="sheet-close" aria-label="Fermer">${icon('x')}</button></div>
      ${body}
    </div>`;
  el.hidden = false;
  // la fiche s'ouvre depuis l'endroit touché
  const panel = $('.sheet-panel', el);
  if (lastTouch && Date.now() - lastTouch.at < 800) {
    const r = panel.getBoundingClientRect();
    panel.style.transformOrigin = `${Math.round(lastTouch.x - r.left)}px ${Math.round(lastTouch.y - r.top)}px`;
    panel.classList.add('from-touch');
  }
  $('#view').inert = true;
  $('#tabs').inert = true;
}
function closeSheet() {
  const el = $('#sheet');
  if (el.hidden) return;
  sheetKind = null;
  $('#view').inert = false;
  $('#tabs').inert = false;
  const done = () => {
    el.hidden = true;
    el.innerHTML = '';
  };
  if (reduceMotion()) done();
  else {
    el.classList.add('out');
    setTimeout(done, 230);
  }
  if (sheetOpener?.isConnected) sheetOpener.focus({ preventScroll: true });
  sheetOpener = null;
}

// ---------- son, voix, écran allumé ----------

let audioCtx;
const synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;
const frVoices = () => (synth?.getVoices() ?? []).filter((v) => v.lang?.toLowerCase().startsWith('fr'));
function say(text, force = false) {
  if (!synth || !text || (!force && !state.settings.voice)) return;
  try {
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR';
    const v = frVoices().find((x) => x.voiceURI === state.settings.voiceURI);
    if (v) u.voice = v;
    synth.speak(u);
  } catch { /* la voix ne doit jamais bloquer la séance */ }
}
const hush = () => synth?.cancel();
function tone(freq, secs, vol = 0.18) {
  try {
    audioCtx ??= new AudioContext();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.frequency.value = freq;
    o.connect(g).connect(audioCtx.destination);
    const t0 = audioCtx.currentTime;
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + secs);
    o.start(t0);
    o.stop(t0 + secs + 0.02);
  } catch { /* son indisponible */ }
}
function beep(times = 1) {
  for (let i = 0; i < times; i++) setTimeout(() => tone(880, 0.25, 0.25), i * 350);
  navigator.vibrate?.(times > 1 ? [200, 100, 200] : 200);
}
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && !wakeLock && 'wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
    if (!on && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch { /* non supporté */ }
}

// ---------- Argent (js/money.js, dans Progrès) ----------

const money = createMoney({
  get state() { return state; },
  save: () => save(),
  render: () => render(),
  toast: (m) => toast(m),
  celebrate: (m) => celebrate(m),
  raiseHabit: (k, id, l) => raiseHabit(k, id, l),
  todayKey,
  esc,
});

// ---------- navigation ----------

const TABS = [
  { id: 'aujourdhui', label: 'Aujourd’hui', icon: 'home' },
  { id: 'seance', label: 'Séance', icon: 'dumbbell' },
  { id: 'progres', label: 'Progrès', icon: 'chart' },
];
// Les anciennes adresses mènent au bon onglet (raccourcis, favoris).
const OLD = { jour: 'aujourdhui', focus: 'aujourdhui', revision: 'aujourdhui', manger: 'aujourdhui', sport: 'seance', moi: 'progres', bilan: 'progres', argent: 'progres' };
const PAGES = ['reglages'];
let progTab = 'moi'; // sous-onglet de Progrès (écran seulement)

function currentTab() {
  const h = location.hash.slice(1);
  if (h === 'argent') progTab = 'argent';
  if (TABS.some((t) => t.id === h) || PAGES.includes(h)) return h;
  return OLD[h] ?? 'aujourdhui';
}

const ORDER = ['aujourdhui', 'seance', 'progres', 'reglages'];
let shownTab = null;

function moveTabIndicator(instant = false) {
  const ind = $('#tabs .tab-ind');
  const a = $('#tabs a[aria-current="page"]');
  if (!ind) return;
  ind.style.opacity = a ? '1' : '0';
  if (!a) return;
  if (instant) ind.style.transition = 'none';
  ind.style.width = `${a.offsetWidth}px`;
  ind.style.transform = `translateX(${a.offsetLeft}px)`;
  if (instant) {
    ind.getBoundingClientRect();
    ind.style.transition = '';
  }
}

// Le pouce des contrôles segmentés glisse sous le choix allumé.
function placeThumbs(root = document) {
  for (const ctl of root.querySelectorAll('.seg-ctl')) {
    let th = $('.seg-thumb', ctl);
    const on = $('.seg.on', ctl);
    if (!on) continue;
    if (!th) {
      th = document.createElement('span');
      th.className = 'seg-thumb';
      th.setAttribute('aria-hidden', 'true');
      ctl.prepend(th);
    }
    ctl.classList.add('has-thumb');
    const key = ctl.dataset.seg;
    const from = key && seen.get(`seg:${key}`);
    const to = { x: on.offsetLeft, w: on.offsetWidth };
    if (from && !reduceMotion()) {
      th.style.transition = 'none';
      th.style.width = `${from.w}px`;
      th.style.transform = `translateX(${from.x}px)`;
      th.getBoundingClientRect();
      th.style.transition = '';
    }
    th.style.width = `${to.w}px`;
    th.style.transform = `translateX(${to.x}px)`;
    if (key) seen.set(`seg:${key}`, to);
  }
}

// Barres qui glissent de leur ancienne valeur vers la nouvelle.
function bar(key, pct) {
  const from = seen.has(`bar:${key}`) ? seen.get(`bar:${key}`) : 0;
  seen.set(`bar:${key}`, pct);
  return `<div class="bar"><span style="width:${from}%" data-to="${Math.max(0, Math.min(100, pct))}"></span></div>`;
}
function runBars() {
  const els = document.querySelectorAll('#view [data-to]');
  if (!els.length) return;
  document.body.getBoundingClientRect();
  requestAnimationFrame(() => { for (const el of els) el.style.width = `${el.dataset.to}%`; });
}

const head = (eyebrow, title) => `<header class="page-head">
    <div>${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ''}<h1>${esc(title)}</h1></div>
    <a class="icon-btn gear" href="#reglages" aria-label="Réglages">${icon('gear')}</a>
  </header>`;

let renders = 0;
function render(enter = false) {
  renders++;
  const tab = currentTab();
  const views = { aujourdhui: viewToday, seance: viewSession, progres: viewProgress, reglages: viewSettings };
  const v = $('#view');
  v.innerHTML = views[tab]();
  v.dataset.tab = tab;
  [...v.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 8)));
  if (enter && !document.startViewTransition && !reduceMotion()) {
    v.classList.remove('enter');
    void v.offsetWidth;
    v.classList.add('enter');
  } else if (!enter) v.classList.remove('enter');
  document.querySelectorAll('#tabs a').forEach((a) => a.setAttribute('aria-current', a.dataset.tab === tab ? 'page' : 'false'));
  moveTabIndicator();
  placeThumbs(v);
  runBars();
  runRolls(v);
  runArcs(v);
  const lv = levelInfo(totalXP(state));
  if (lv.level > (state.ui.lastLevel ?? 1)) {
    state.ui.lastLevel = lv.level;
    save();
    celebrate(`Niveau ${lv.level} atteint : ${lv.rank}`);
  }
  orbitCelebrate();
  tick();
}

// Les arcs d'orbite glissent de leur ancienne valeur vers la nouvelle.
function runArcs(root) {
  const arcs = root.querySelectorAll('[data-arc]');
  if (!arcs.length) return;
  root.getBoundingClientRect();
  requestAnimationFrame(() => { for (const a of arcs) a.style.strokeDashoffset = a.dataset.arc; });
}

// Changement d'onglet : l'écran glisse vers la gauche ou la droite.
function swap(update, dir) {
  if (!dir || reduceMotion()) return update();
  document.documentElement.dataset.dir = dir;
  if (document.startViewTransition) {
    document.startViewTransition(update);
    return;
  }
  update();
}

// ---------- Aujourd'hui : la journée en orbite ----------

function greeting() {
  const h = new Date().getHours();
  if (h < 5 || h >= 22) return 'Bonne nuit';
  if (h < 12) return 'Bonjour';
  if (h < 18) return 'Bon après-midi';
  return 'Bonsoir';
}

const planned = (key) => WEEK_PLAN[fromKey(key).getDay()];
const sessionDone = (key) => (state.days[key]?.workouts ?? []).some((x) => x !== 'M');
const lvlWord = (l) => (l === 2 ? 'Complet' : l === 1 ? 'Minimum' : 'À faire');

function todayOrbit(today) {
  const d = state.days[today] ?? {};
  return dayOrbit({
    plan: planned(today),
    session: sessionDone(today),
    run: d.run,
    quests: state.habits.map((h) => ({ id: h.id, name: h.name, level: d.habits?.[h.id] ?? 0 })),
  });
}

// Le grand anneau : les points de lumière en orbite, l'arc qui se remplit.
function orbitRing(o) {
  const R = 132;
  const C = 2 * Math.PI * R;
  const frac = o.total ? o.lit / o.total : 0;
  const from = seen.has('orbit') ? seen.get('orbit') : 0;
  seen.set('orbit', frac);
  const nodes = o.nodes.map((n) => {
    const p = orbitPoint(160, 160, R, n.angle);
    const just = increased(seen, `node:${n.id}`, n.done ? 1 : 0);
    return `<span class="node-l ${n.done ? 'lit' : ''}${n.needed ? '' : ' bonus'}${just ? ' just' : ''}" style="left:${(p.x / 320) * 100}%;top:${(p.y / 320) * 100}%" aria-hidden="true">${icon(n.icon)}</span>`;
  }).join('');
  const label = o.complete ? 'Journée bouclée' : 'Ta journée';
  return `<section class="orbit-day${o.complete ? ' complete' : ''}" role="img" aria-label="${o.lit} sur ${o.total} fait aujourd’hui${o.complete ? ' : journée bouclée' : ''}">
    <div class="orbit-stage">
      <svg viewBox="0 0 320 320" aria-hidden="true">
        <defs><linearGradient id="og" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4e6"/><stop offset="1" stop-color="var(--accent)"/></linearGradient></defs>
        <circle class="o-track" cx="160" cy="160" r="${R}"/>
        <circle class="o-inner" cx="160" cy="160" r="${R - 22}"/>
        <circle class="o-arc" cx="160" cy="160" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - from)).toFixed(1)}" data-arc="${(C * (1 - frac)).toFixed(1)}"/>
      </svg>
      <span class="o-glow" aria-hidden="true"></span>
      ${nodes}
      <div class="o-center">
        <b class="t-xl num">${roll('orbit-lit', String(o.lit))}<span class="o-of">/${o.total}</span></b>
        <span class="eyebrow">${label}</span>
      </div>
    </div>
  </section>`;
}

function dayList(today, o) {
  const d = state.days[today] ?? {};
  const p = planned(today);
  const mins = minutesOf(state.settings.sportMin);
  const plan = planSession(state.sport, state.records);
  const done = sessionDone(today);
  const row = (n, inner) => `<li>${inner.replace('§', `<span class="node-s ${n.done ? 'lit' : ''}" aria-hidden="true">${icon(n.icon)}</span>`)}</li>`;
  const byId = Object.fromEntries(o.nodes.map((n) => [n.id, n]));
  const seance = row(byId.seance, `<button class="item" data-act="${done ? 'tab-seance' : 'start-workout'}">§<span class="item-text"><strong>${done ? 'Séance faite' : p === 'S' ? 'Séance du jour' : 'Séance en bonus'}</strong><small>${done ? 'La prochaine est prête dans Séance' : `${mins} minutes · 3 exercices`}</small></span><span class="item-end">${icon('chevron', 'chev')}</span></button>`);
  const quests = state.habits.map((h) => {
    const n = byId[`q:${h.id}`];
    const lvl = n.level;
    return row(n, `<button class="item quest lvl-${lvl}" data-act="quest" data-id="${h.id}" aria-label="${esc(h.name)} : ${lvlWord(lvl).toLowerCase()}. Touche pour changer.">§<span class="item-text"><strong>${esc(h.name)}</strong><small>${esc(lvl === 2 ? h.full : h.min)}</small></span><span class="item-end"><span class="pill ${lvl ? 'on' : ''}">${lvlWord(lvl)}</span></span></button>`);
  }).join('');
  const course = row(byId.course, `<button class="item" data-act="run-open">§<span class="item-text"><strong>${d.run ? `Course : ${d.run.min} min${d.run.km ? ` · ${dec(d.run.km)} km` : ''}` : p === 'course' ? 'Course du jour' : 'Course en bonus'}</strong><small>${d.run ? 'Touche pour corriger' : 'Note la durée et la distance au retour'}</small></span><span class="item-end">${icon('chevron', 'chev')}</span></button>`);
  return `<section class="card glass flush"><ul class="list">${seance}${quests}${course}</ul></section>`;
}

function mainAction(today) {
  const p = planned(today);
  const d = state.days[today] ?? {};
  if (!sessionDone(today) && p === 'S') return `<button class="btn primary lg block" data-act="start-workout">${icon('play')}Commencer la séance</button>`;
  if (p === 'course' && !d.run) return `<button class="btn primary lg block" data-act="run-open">${icon('run')}Noter ma course</button>`;
  return '';
}

function backupNotice(today) {
  const b = backupStatus(state, today);
  if (!b.overdue) return '';
  return `<div class="notice glass"><span class="item-text"><strong>${b.never ? 'Pas encore de sauvegarde' : `Sauvegarde il y a ${b.days} jours`}</strong><small>Un fichier sur ton téléphone, rien n’est envoyé.</small></span>
    <button class="btn small" data-act="export">Exporter</button></div>`;
}

function viewToday() {
  const today = todayKey();
  const o = todayOrbit(today);
  return `${head(longDate(today), greeting())}
    ${orbitRing(o)}
    ${mainAction(today)}
    ${dayList(today, o)}
    <p class="hint center">Une touche sur une quête : minimum. Deux : complet.</p>
    ${backupNotice(today)}`;
}

// Quand tout ce qui est prévu est fait : l'anneau s'embrase, une seule fois par jour.
function orbitCelebrate() {
  const today = todayKey();
  if (currentTab() !== 'aujourdhui' || !todayOrbit(today).complete || state.ui.orbitDay === today) return;
  state.ui.orbitDay = today;
  save();
  const stage = $('.orbit-stage');
  stage?.classList.add('burst');
  setTimeout(() => {
    sparks($('.o-center') ?? stage, 48);
    haptic([20, 40, 20, 40, 60]);
    toast('Journée bouclée. L’anneau brille.');
  }, 650);
}

// ---------- Séance ----------

function viewSession() {
  const today = todayKey();
  const plan = planSession(state.sport, state.records);
  const mins = minutesOf(state.settings.sportMin);
  const catName = Object.fromEntries(CATS.map((c) => [c.id, c.label]));
  const done = sessionDone(today);
  const n = state.sport?.n ?? 0;
  return `${head(`${plural(n, 'séance')} faite${n > 1 ? 's' : ''}`, 'Séance')}
    <section class="card glass hero">
      <div class="card-head"><h2>${done ? 'Faite aujourd’hui · voici la prochaine' : 'Ta séance du jour'}</h2></div>
      <div class="seg-ctl" data-seg="mins" role="group" aria-label="Durée">${[15, 20].map((m) => `<button class="seg ${mins === m ? 'on' : ''}" data-act="sport-min" data-v="${m}" aria-pressed="${mins === m}">${m} minutes</button>`).join('')}</div>
      <ol class="list moves">${plan.moves.map((m) => `<li class="item move" data-act="move-open" data-name="${esc(m.name)}" role="button" tabindex="0">
        <span class="sil-tile">${silhouetteSVG(m.name, { animate: !reduceMotion(), target: m.move?.target ?? '', tight: true })}</span>
        <span class="item-text"><small>${esc(catName[m.cat])}</small><strong>${esc(m.name)}</strong><small>${esc(aimOf(m))}</small></span>
        <a class="icon-btn small" href="${demoUrl(m.name)}" target="_blank" rel="noopener" aria-label="Voir une démo vidéo de ${esc(m.name)}">${icon('play')}</a>
      </li>`).join('')}</ol>
      <button class="btn primary lg block" data-act="start-workout">${icon('play')}Commencer la séance</button>
    </section>
    <section class="card glass flush">
      <ul class="list">
        <li><button class="item" data-act="steps-open" data-v="warm"><span class="node-s" aria-hidden="true">${icon('refresh')}</span><span class="item-text"><strong>Échauffement posture</strong><small>${plan.warm.length} gestes · épaules, haut du dos, nuque</small></span><span class="item-end">${icon('chevron', 'chev')}</span></button></li>
        <li><button class="item" data-act="steps-open" data-v="calm"><span class="node-s" aria-hidden="true">${icon('moon')}</span><span class="item-text"><strong>Retour au calme</strong><small>${plan.calm.length} gestes · 2 minutes</small></span><span class="item-end">${icon('chevron', 'chev')}</span></button></li>
      </ul>
    </section>
    <p class="hint center">Chaque séance change d’exercices. Toutes tes répétitions réussies : la suivante est un peu plus dure.</p>`;
}

// La fiche d'un exercice : le personnage, la carte des muscles, la consigne, la démo.
function moveSheet(name) {
  const plan = planSession(state.sport, state.records);
  const m = plan.moves.find((x) => x.name === name);
  const extra = [...plan.warm, ...plan.calm].find((x) => x.name === name);
  const how = m?.move.steps[m.step]?.how ?? extra?.cue ?? '';
  const w = workedBy(name, MOVES);
  openSheet(esc(name), `<div class="move-sheet">
      <div class="ms-fig">${silhouetteSVG(name, { animate: !reduceMotion(), target: targetFor(name, MOVES) })}</div>
      ${m ? `<p class="pill on">${esc(aimOf(m))}</p>` : ''}
      ${w.primary.length ? muscleMapSVG(w) : ''}
      ${how ? `<p class="ms-how">${esc(how)}</p>` : ''}
      ${m ? `<a class="btn block" href="${demoUrl(name)}" target="_blank" rel="noopener">${icon('play')}Voir une démo vidéo</a>` : ''}
    </div>`);
}

function stepsSheet(which) {
  const plan = planSession(state.sport, state.records);
  const list = which === 'warm' ? plan.warm : plan.calm;
  openSheet(which === 'warm' ? 'Échauffement posture' : 'Retour au calme', `<ol class="list">${list.map((x) => `<li class="item move" data-act="move-open" data-name="${esc(x.name)}" role="button" tabindex="0">
      <span class="sil-tile">${silhouetteSVG(x.name, { animate: !reduceMotion(), tight: true })}</span>
      <span class="item-text"><strong>${esc(x.name)}</strong><small>${esc(x.cue)}</small></span></li>`).join('')}</ol>`);
}

// ---------- Progrès : le niveau en orbite, les séances en étoiles ----------

function viewProgress() {
  if (progTab !== 'argent') progTab = 'moi';
  const tabs = [['moi', 'Moi'], ['argent', 'Argent']];
  const body = progTab === 'argent' ? `<div class="stack">${money.view()}</div>` : progMoi();
  return `${head(`Depuis le ${fromKey(state.settings.startDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`, 'Progrès')}
    <div class="seg-ctl glass" data-seg="prog" role="tablist">${tabs.map(([id, l]) => `<button class="seg ${progTab === id ? 'on' : ''}" role="tab" aria-selected="${progTab === id}" data-act="prog-tab" data-id="${id}">${l}</button>`).join('')}</div>
    ${body}`;
}

function progMoi() {
  const today = todayKey();
  const lv = levelInfo(totalXP(state));
  const g = regularityGrid(state, today);
  // les semaines déjà commencées (12 au plus), pas celles à venir
  const weeks = g.weeks.filter((w) => w.days.some((d) => d.level !== 'future')).slice(-12);
  const n = sessionCount(state.days);
  const stars = starField(Math.min(n, 160), 23).map((s) => `<i class="${s.recent ? 'new' : ''}" style="left:${s.x}%;top:${s.y}%;--z:${s.size}px;--o:${s.opacity};--d:${s.delay}s"></i>`).join('');
  const R = 112;
  const C = 2 * Math.PI * R;
  const frac = lv.span ? lv.into / lv.span : 0;
  const from = seen.has('lvl') ? seen.get('lvl') : 0;
  seen.set('lvl', frac);
  const head = orbitPoint(140, 140, R, frac * 360);
  return `<section class="card glass level-card">
      <div class="star-bg" aria-hidden="true">${stars}</div>
      <div class="lvl-orbit" role="img" aria-label="Niveau ${lv.level}, ${Math.round(frac * 100)} % vers le niveau ${lv.level + 1}">
        <svg viewBox="0 0 280 280" aria-hidden="true">
          <circle class="o-track" cx="140" cy="140" r="${R}"/>
          <circle class="o-arc" cx="140" cy="140" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - from)).toFixed(1)}" data-arc="${(C * (1 - frac)).toFixed(1)}"/>
        </svg>
        <span class="lvl-head" style="left:${(head.x / 280) * 100}%;top:${(head.y / 280) * 100}%" aria-hidden="true"></span>
        <div class="o-center"><span class="eyebrow">Niveau</span><b class="t-xl num">${roll('level', String(lv.level))}</b><span class="pill on">${esc(lv.rank)}</span></div>
      </div>
      <p class="hint center"><span class="num">${fmtInt(lv.into)} / ${fmtInt(lv.span)} XP</span> · encore ${fmtInt(lv.span - lv.into)} pour le niveau ${lv.level + 1}</p>
      <p class="star-count"><b class="num">${n}</b> ${n > 1 ? 'séances' : 'séance'} · une étoile chacune</p>
    </section>
    <section class="card glass">
      <div class="card-head"><h2>Régularité</h2><span class="hint">${plural(weeks.length, 'semaine')}</span></div>
      <div class="big-stat"><b class="t-xl num">${roll('s-valid', String(g.valid))}</b><span class="hint">jours tenus sur ${g.elapsed}</span></div>
      <div class="heat" style="--weeks:${weeks.length}" role="img" aria-label="${g.valid} jours tenus sur ${g.elapsed}">${weeks.map((w) => `<div class="heat-col">${w.days.map((d) => `<i class="cell ${d.level}${d.today ? ' today' : ''}"></i>`).join('')}</div>`).join('')}</div>
      <div class="legend"><span><i class="cell miss"></i>Raté</span><span><i class="cell min"></i>Minimum</span><span><i class="cell full"></i>Complet</span></div>
    </section>`;
}

// ---------- Réglages (roue dentée) ----------

function viewSettings() {
  const today = todayKey();
  const s = state.settings;
  const bk = backupStatus(state, today);
  return `<header class="page-head"><div><h1>Réglages</h1></div><a class="icon-btn" href="#aujourdhui" aria-label="Fermer les réglages">${icon('x')}</a></header>
    <section class="card">
      <div class="card-head"><h2>Tes données</h2></div>
      <p class="hint">Tout reste sur ce téléphone, rien n’est envoyé. Exporte chaque semaine : c’est ta seule sauvegarde. ${bk.never ? '<strong>Jamais exporté.</strong>' : `Dernier export il y a ${plural(bk.days, 'jour')}.`}</p>
      <button class="btn primary block" data-act="export">${icon('download')}Exporter une sauvegarde</button>
      <label class="btn block">Importer une sauvegarde<input type="file" id="import" accept="application/json" hidden></label>
    </section>
    <section class="card">
      <div class="card-head"><h2>Séance</h2></div>
      <div class="seg-ctl" data-seg="mins2" role="group" aria-label="Durée">${[15, 20].map((m) => `<button class="seg ${minutesOf(s.sportMin) === m ? 'on' : ''}" data-act="sport-min" data-v="${m}">${m} minutes</button>`).join('')}</div>
      ${synth ? `<div class="row spread"><span class="item-text"><strong>Coach vocal</strong><small>Une voix annonce chaque exercice (voix du téléphone, rien n’est envoyé).</small></span>
        <div class="seg-ctl" data-seg="voice">${[['0', 'Non'], ['1', 'Oui']].map(([v, l]) => `<button class="seg ${String(Number(s.voice)) === v ? 'on' : ''}" data-act="voice" data-v="${v}">${l}</button>`).join('')}</div></div>
      ${s.voice ? `<label class="field">Voix<select data-setting="voiceURI"><option value="auto" ${s.voiceURI === 'auto' ? 'selected' : ''}>Voix française par défaut</option>${frVoices().map((v) => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === s.voiceURI ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>
        <button class="btn block" data-act="voice-test">${icon('volume')}Écouter un exemple</button>` : ''}` : ''}
    </section>
    <section class="card">
      <div class="card-head"><h2>Quêtes du jour</h2></div>
      <p class="hint">Un minimum doit se faire en 2 minutes, même un mauvais jour. Les changements comptent à partir d’aujourd’hui : les jours passés ne bougent pas.</p>
      ${state.habits.map((h, i) => `<div class="sub">
        <label class="field">Nom<input data-habit="${i}" data-k="name" value="${esc(h.name)}"></label>
        <label class="field">Minimum<input data-habit="${i}" data-k="min" value="${esc(h.min)}"></label>
        <label class="field">Complet<input data-habit="${i}" data-k="full" value="${esc(h.full)}"></label>
        <button class="btn quiet small" data-act="habit-del" data-i="${i}">Retirer cette quête</button></div>`).join('')}
      <button class="btn block" data-act="habit-add" ${state.habits.length >= 5 ? 'disabled' : ''}>${icon('plus')}Ajouter une quête</button>
    </section>
    <section class="card">
      <div class="card-head"><h2>Ton bilan pour Claude</h2></div>
      <p class="hint">Copie-le et colle-le dans ta conversation avec Claude. Rien n’est envoyé.</p>
      <button class="btn block" data-act="copy-week">${icon('copy')}Copier ma semaine</button>
      <button class="btn quiet block" data-act="copy-day">Copier ma journée</button>
    </section>
    <section class="card">
      <div class="card-head"><h2>Autres</h2></div>
      <label class="field">Date de départ du programme<input type="date" data-setting="startDate" value="${s.startDate}" max="${today}"></label>
      <button class="btn quiet block" data-act="reset">Tout effacer</button>
    </section>`;
}

// ---------- Noter une course (fiche) ----------

function runSheet() {
  const d = state.days[todayKey()] ?? {};
  const r = d.run;
  openSheet(r ? 'Corriger ma course' : 'Noter une course', `
    <div class="grid2">
      <label class="field">Durée (minutes)<input type="number" id="run-min" inputmode="numeric" min="1" max="600" value="${r?.min ?? ''}"></label>
      <label class="field">Distance (km)<input type="text" id="run-km" inputmode="decimal" placeholder="ex. 5,2" value="${r?.km ? dec(r.km) : ''}"></label>
    </div>
    <p class="hint">La distance est facultative. Une course compte pour « Bouger », comme une séance.</p>
    <button class="btn primary lg block" data-act="run-save">${icon('check')}Enregistrer</button>
    ${r ? '<button class="btn quiet block" data-act="run-del">Effacer la course du jour</button>' : ''}`);
  setTimeout(() => $('#run-min')?.focus({ preventScroll: true }), 350);
}

// ---------- Lecteur de séance ----------

let player = null;

function stepTarget(s) {
  if (s?.kind !== 'work') return null;
  return nextTarget(goalOf(s.cue), state.records?.[recordKey(s.name, s.round)]);
}

function speakStep() {
  if (!player || player.done) return;
  const s = player.steps[player.i];
  const toNote = loggables().find((l) => !l.noted);
  say(spokenStep(s, player.steps[player.i + 1], stepTarget(s), toNote?.goal.unit));
}

// Ce qu'on peut noter : au repos, l'effort qui vient de finir ; à la fin, les oublis.
function loggables() {
  if (!player?.steps) return [];
  const ids = player.done ? player.doneList ?? [] : player.steps[player.i]?.kind === 'rest' ? [player.i - 1] : [];
  return ids.flatMap((idx) => {
    const s = player.steps[idx];
    const goal = s?.kind === 'work' && goalOf(s.cue);
    if (!goal) return [];
    const target = stepTarget(s).target;
    return [{ idx, s, goal, target, center: player.logVal?.[idx] ?? target, noted: player.noted?.[idx] }];
  });
}

function plaque() {
  const p = player?.plaque;
  if (!p) return '';
  const lit = !p.shown;
  p.shown = true;
  return `<div class="plaque${lit ? ' lit' : ''}"${lit ? ' role="status"' : ''}>
    <span class="eyebrow record-tag">Nouveau record${p.round > 1 ? ` · tour ${p.round}` : ''}</span>
    <b class="t-l num">${p.value}</b><small>${esc(p.unit)} · ${esc(p.name)} · +${p.gain} (avant ${p.was})</small></div>`;
}

function logRow() {
  const list = loggables();
  if (!list.length) return '';
  const name = (l) => (player.done && l.s.rounds > 1 ? `${l.s.name} · tour ${l.s.round}` : l.s.name);
  const rows = list.map((l) => {
    if (l.noted) {
      const fix = `<button class="btn ghost small" data-act="reps-undo" data-idx="${l.idx}">Corriger</button>`;
      return `<div class="pl-log">${player.plaque?.idx === l.idx ? plaque() : `<p class="done-mark">${icon('check')}${esc(name(l))}\u00a0: ${l.noted.value}\u00a0${esc(l.goal.unit)}</p>`}${fix}</div>`;
    }
    return `<div class="pl-log"><p class="hint">${esc(name(l))}\u00a0: ${esc(combien(l.goal.unit))}\u00a0?</p>
      <div class="chips"><button class="chip" data-act="reps-shift" data-idx="${l.idx}" data-v="-5" aria-label="Plus bas">‹</button>
      ${logChoices(l.center).map((v) => `<button class="chip${v === l.target ? ' aim' : ''}" data-act="reps-pick" data-idx="${l.idx}" data-v="${v}" aria-label="Noter ${v} ${esc(l.goal.unit)}">${v}</button>`).join('')}
      <button class="chip" data-act="reps-shift" data-idx="${l.idx}" data-v="5" aria-label="Plus haut">›</button></div></div>`;
  });
  return rows.join('');
}

function sessionEnd() {
  const { plan, oks, answered } = player;
  const rounds = player.steps.filter((x) => x.kind === 'work').at(-1)?.round ?? 1;
  const kcal = sessionKcal(player.steps, player.workout.met, lastValue(state, 'weight') ?? DEFAULT_WEIGHT);
  const mins = Math.round(player.steps.reduce((t, x) => t + x.secs, 0) / 60);
  const next = answered ? planSession(state.sport, state.records).moves : null;
  return `<div class="pl-top"><span style="width:48px"></span><p class="eyebrow">Séance terminée</p><span style="width:48px"></span></div>
    <div class="pl-main">
      <div class="medal" aria-hidden="true"><svg viewBox="0 0 160 160"><circle class="m-track" cx="80" cy="80" r="74"/><circle class="m-arc" cx="80" cy="80" r="74" pathLength="100"/></svg><span class="m-orbit"><i></i></span><span class="disc">${icon('trophy')}</span></div>
      <h1>Bien joué.</h1>
      <div class="stats" style="grid-template-columns:repeat(3,1fr);width:100%;max-width:360px">
        <div class="stat"><b data-count="${XP.workout}">${XP.workout}</b><small>XP</small></div>
        <div class="stat"><b data-count="${mins}">${mins}</b><small>minutes</small></div>
        <div class="stat"><b data-count="${kcal}">${kcal}</b><small>kcal estimées</small></div>
      </div>
      ${logRow()}
      ${plan ? (answered
        ? `<p class="pl-cue">${oks.some(Boolean) ? 'Ce que tu as réussi sera un peu plus dur la prochaine fois.' : 'Même niveau la prochaine fois : tu y arriveras.'}</p><p class="hint">Prochaine séance : ${next.map((m) => esc(baseName(m.name))).join(' · ')}</p>`
        : `<p class="pl-cue">Toutes tes répétitions, à chaque tour ? Sois honnête : ça règle la suite.</p>
          ${plan.moves.map((m, i) => `<div class="end-q"><span class="item-text"><strong>${esc(baseName(m.name))}</strong><small>${m.hold ? `tenu ${rounds} fois` : `${m.reps} ${esc(m.move.unit)} × ${rounds} tours`}</small></span>
            <div class="seg-ctl accent" data-seg="end${i}">${[['1', 'Oui'], ['0', 'Non']].map(([v, t]) => `<button class="seg ${oks[i] === (v === '1') ? 'on' : ''}" data-act="end-ok" data-i="${i}" data-v="${v}" aria-pressed="${oks[i] === (v === '1')}">${t}</button>`).join('')}</div></div>`).join('')}`) : ''}
    </div>
    <div class="stack" style="gap:var(--s1)">${plan && !answered
      ? `<button class="btn primary lg block" data-act="end-save"${oks.every((x) => x !== null) ? '' : ' disabled'}>Valider</button><button class="btn quiet block" data-act="end-close">Plus tard</button>`
      : '<button class="btn primary lg block" data-act="end-close">Fermer</button>'}</div>`;
}

const PHASE = { work: 'Effort', rest: 'Repos', warm: 'Posture', calm: 'Retour au calme', prep: 'Départ' };
const TOP = { warm: 'Échauffement', calm: 'Retour au calme', prep: 'C’est parti' };

function renderPlayer() {
  const el = $('#player');
  document.body.classList.toggle('playing', !!player);
  if (!player) {
    el.hidden = true;
    el.innerHTML = '';
    return;
  }
  el.hidden = false;
  if (player.done) {
    const first = !player.winShown;
    el.className = `done${first ? '' : ' still'}`;
    el.innerHTML = sessionEnd();
    player.winShown = true;
    placeThumbs(el);
    if (first) {
      countUp(el);
      setTimeout(() => sparks($('.medal', el), 44), 500);
      haptic([30, 50, 30, 50, 60]);
    }
    return;
  }
  const s = player.steps[player.i];
  const next = player.steps[player.i + 1];
  const fresh = player.shown !== player.i;
  player.shown = player.i;
  el.className = `${s.kind}${player.endAt ? '' : ' paused'}`;
  const t = stepTarget(s);
  const fill = ringFill(player.remaining, s.secs);
  // les étapes en segments : ce qui est fait, l'étape en cours, la suite
  const segs = ['prep', 'warm', 'work', 'calm'];
  const groups = segs.map((k) => player.steps.map((x, i) => [x, i]).filter(([x]) => (k === 'work' ? x.kind === 'work' || x.kind === 'rest' : x.kind === k)));
  const seg = groups.filter((g) => g.length).map((g) => {
    const first = g[0][1];
    const last = g.at(-1)[1];
    if (player.i > last) return '<i class="done"></i>';
    if (player.i < first) return '<i></i>';
    return `<i class="now" style="--p:${Math.round(((player.i - first) / (last - first + 1)) * 100)}%"></i>`;
  }).join('');
  const rest = s.kind === 'rest';
  const title = rest ? 'Repos' : s.name;
  // une seule ligne de consigne : l'objectif (record) ou la première phrase
  const line = rest ? 'Respire lentement, relâche les épaules'
    : s.kind === 'work' && t?.best != null ? `Record ${t.best} · vise ${t.target}`
      : shortCue(s.cue);
  const upNext = rest ? next : player.steps.slice(player.i + 1).find((x) => x.kind !== 'rest');
  el.innerHTML = `
    <div class="pl-top">
      <button class="icon-btn" data-act="player-stop" aria-label="Arrêter la séance">${icon('x')}</button>
      <p class="eyebrow">${s.round ? `Tour ${s.round} sur ${s.rounds}` : (() => {
        const same = player.steps.filter((x) => x.kind === s.kind);
        return same.length > 1 ? `${esc(TOP[s.kind])} · ${same.indexOf(s) + 1} sur ${same.length}` : esc(TOP[s.kind]);
      })()}</p>
      ${synth ? `<button class="icon-btn" data-act="voice-toggle" aria-pressed="${state.settings.voice}" aria-label="${state.settings.voice ? 'Couper le coach vocal' : 'Activer le coach vocal'}">${icon(state.settings.voice ? 'volume' : 'volume-x')}</button>` : '<span style="width:48px"></span>'}
    </div>
    <div class="pl-steps" aria-hidden="true">${seg}</div>
    <div class="pl-main${fresh ? ' enter' : ''}">
      <div class="pl-head">
        <p class="eyebrow pl-phase" style="--i:0">${player.endAt ? esc(PHASE[s.kind]) : 'En pause'}</p>
        <h2 class="pl-name" style="--i:1">${esc(title)}</h2>
        <p class="pl-line" style="--i:2">${esc(line)}</p>
      </div>
      <div class="dial orbit-dial" id="player-dial" style="--i:3;--a:${(fill * 360).toFixed(2)}deg">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle class="d-track" cx="100" cy="100" r="92"/>
          <circle class="d-ticks" cx="100" cy="100" r="82" pathLength="60"/>
          <circle class="d-arc" id="player-ring" cx="100" cy="100" r="92" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${(100 * (1 - fill)).toFixed(2)}"/>
        </svg>
        <span class="d-trail" aria-hidden="true"></span>
        <span class="d-dot" aria-hidden="true"></span>
        <div class="clock" id="player-clock" role="timer">${rest && next ? `<span class="pl-map">${muscleMapSVG(workedBy(next.name, MOVES), { legend: false })}</span>` : `<span class="pl-fig" aria-hidden="true">${silhouetteSVG(s.name, { animate: !reduceMotion() && !!player.endAt, target: targetFor(s.name, MOVES) })}</span>`}<span class="num roll" data-roll="pl" id="player-digits">${fmtStep(player.remaining)}</span><small>${rest ? 'respire' : s.secs >= 60 && player.remaining >= 60 ? 'minutes' : 'secondes'}</small></div>
      </div>
      ${rest ? logRow() : ''}
      ${s.kind === 'work' && t?.harder ? '<button class="btn ghost small" data-act="reps-reset">Version plus dure : record à zéro</button>' : ''}
      ${upNext ? `<p class="pl-next" style="--i:4"><span class="eyebrow">Ensuite</span>${esc(upNext.kind === 'work' || upNext.kind === 'rest' ? upNext.name : upNext.name)}</p>` : '<p class="pl-next" style="--i:4"><span class="eyebrow">Ensuite</span>La fin, bravo</p>'}
    </div>
    <div class="pl-ctrl">
      <button class="icon-btn" data-act="player-prev" aria-label="Étape précédente">${icon('skip-back')}</button>
      <button class="icon-btn main" data-act="player-toggle" aria-label="${player.endAt ? 'Pause' : 'Reprendre'}">${icon(player.endAt ? 'pause' : 'play')}</button>
      <button class="icon-btn" data-act="player-next" aria-label="Étape suivante">${icon('skip-fwd')}</button>
    </div>`;
  orbitLoop();
  if (fresh && player.i > 0) haptic(12);
}

function startWorkout() {
  const w = workoutById('S');
  const plan = planSession(state.sport, state.records);
  const steps = sessionSteps(plan, state.settings.sportMin);
  player = { workout: w, plan, steps, i: 0, remaining: steps[0].secs, endAt: Date.now() + steps[0].secs * 1000 };
  try {
    audioCtx ??= new AudioContext();
    audioCtx.resume?.();
  } catch { /* son indisponible */ }
  keepAwake(true);
  renderPlayer();
  speakStep();
}

function playerGoto(i) {
  if (i >= player.steps.length) return finishWorkout();
  player.i = Math.max(0, i);
  player.remaining = player.steps[player.i].secs;
  player.endAt = Date.now() + player.remaining * 1000;
  renderPlayer();
  speakStep();
}

function finishWorkout() {
  const today = todayKey();
  const d = day(today);
  d.workouts = [...(d.workouts ?? []), player.workout.id];
  raiseHabit(today, 'sport', 2);
  const plan = player.plan;
  const before = state.sport;
  state.sport = finishSession(before, plan, []);
  d.sport = [...(Array.isArray(d.sport) ? d.sport : []), { m: plan.moves.map((m) => m.id), ok: [] }];
  save();
  player = { workout: player.workout, plan, before, oks: plan.moves.map(() => null), done: true, steps: player.steps, logged: player.logged, logVal: player.logVal, noted: player.noted, doneList: toLog(player.steps, player.logged ?? new Set()) };
  keepAwake(false);
  beep(3);
  say('Séance terminée. Bien joué.');
  renderPlayer();
  render();
}

// ---------- minuteurs ----------

// Le point lumineux du minuteur avance en continu (60 images par seconde),
// pas seconde par seconde. Avec « réduire les animations », tick() le place.
function setDial(f) {
  const dial = $('#player-dial');
  if (!dial) return;
  dial.style.setProperty('--a', `${(f * 360).toFixed(2)}deg`);
  $('#player-ring')?.setAttribute('stroke-dashoffset', (100 * (1 - f)).toFixed(2));
}
let orbitFrame = 0;
function orbitLoop() {
  cancelAnimationFrame(orbitFrame);
  if (reduceMotion()) return;
  const step = () => {
    if (!player || player.done || !player.endAt) return;
    const s = player.steps[player.i];
    setDial(ringFill((player.endAt - Date.now()) / 1000, s.secs));
    orbitFrame = requestAnimationFrame(step);
  };
  orbitFrame = requestAnimationFrame(step);
}

function tick() {
  if (player?.endAt && !player.done) {
    const s = player.steps[player.i];
    const leftExact = (player.endAt - Date.now()) / 1000;
    player.remaining = Math.max(0, Math.ceil(leftExact));
    const dg = $('#player-digits');
    const txt = fmtStep(player.remaining);
    if (dg && dg.textContent !== txt) {
      dg.textContent = txt;
      runRolls(dg.parentElement);
    }
    if (reduceMotion()) setDial(ringFill(leftExact, s.secs));
    $('#player-clock')?.classList.toggle('hurry', player.remaining <= 3 && player.remaining > 0);
    if (player.remaining <= 3 && player.remaining > 0 && player.lastBeep !== `${player.i}:${player.remaining}`) {
      player.lastBeep = `${player.i}:${player.remaining}`;
      haptic(40);
      tone(660, 0.09);
    }
    if (player.remaining === 0) {
      beep(1);
      playerGoto(player.i + 1);
    }
  }
}

// ---------- gestes ----------

const actions = {
  quest(el) {
    const today = todayKey();
    const wasValid = dayStatus(state, today).valid;
    const d = day(today);
    const id = el.dataset.id;
    d.habits[id] = ((d.habits[id] ?? 0) + 1) % 3;
    haptic(d.habits[id] ? 10 : 6);
    save();
    render();
    if (!wasValid && dayStatus(state, today).valid && !todayOrbit(today).complete) toast('Toutes tes quêtes sont lancées : journée validée.');
  },
  'tab-seance'() { location.hash = '#seance'; },
  'start-workout'(el, e) {
    e?.preventDefault();
    startWorkout();
  },
  'sport-min'(el) {
    state.settings.sportMin = minutesOf(Number(el.dataset.v));
    save();
    render();
  },
  'steps-open'(el) { stepsSheet(el.dataset.v); },
  'move-open'(el) { moveSheet(el.dataset.name); },
  'run-open'() { runSheet(); },
  'run-save'() {
    const r = runOf($('#run-min')?.value, $('#run-km')?.value);
    if (!r) return toast('Indique au moins la durée, en minutes.');
    const today = todayKey();
    const d = day(today);
    const first = !d.run;
    d.run = r;
    raiseHabit(today, 'sport', 2);
    save();
    closeSheet();
    render();
    if (first) celebrate(`Course notée · +${XP.run} XP${r.km ? ` · ${pace(r)}` : ''}`);
    else toast('Course corrigée.');
  },
  'run-del'() {
    delete day(todayKey()).run;
    save();
    closeSheet();
    render();
  },
  'prog-tab'(el) {
    progTab = el.dataset.id;
    state.ui.lesson = null;
    render();
  },
  'copy-day'() { copyText(daySummary(state, todayKey()), 'Ta journée est copiée : colle-la dans Claude.'); },
  'copy-week'() { copyText(weekSummary(state, sprintInfo(state, todayKey()).current.first, todayKey()), 'Ta semaine est copiée : colle-la dans Claude.'); },
  voice(el) {
    state.settings.voice = el.dataset.v === '1';
    save();
    render();
    if (state.settings.voice) say('Coach vocal activé.');
    else hush();
  },
  'voice-test'() { say('Pompes sur parallettes. Vise 10 pompes.', true); },
  'voice-toggle'() {
    state.settings.voice = !state.settings.voice;
    save();
    if (state.settings.voice) speakStep();
    else hush();
    renderPlayer();
  },
  'habit-add'() {
    state.habits.push({ id: `h${Date.now().toString(36)}`, emoji: '⭐', name: 'Nouvelle quête', min: 'Version 2 minutes', full: 'Version complète' });
    day(todayKey());
    save();
    render();
  },
  'habit-del'(el) {
    const h = state.habits[Number(el.dataset.i)];
    if (!confirm(`Retirer « ${h.name} » de tes quêtes ? Les jours passés ne changent pas.`)) return;
    state.habits.splice(Number(el.dataset.i), 1);
    day(todayKey());
    save();
    render();
  },
  'player-toggle'() {
    if (!player || player.done) return;
    if (player.endAt) {
      player.remaining = Math.ceil((player.endAt - Date.now()) / 1000);
      player.endAt = null;
      hush();
    } else {
      player.endAt = Date.now() + player.remaining * 1000;
    }
    haptic(10);
    renderPlayer();
  },
  'player-next'() { if (player && !player.done) playerGoto(player.i + 1); },
  'player-prev'() { if (player && !player.done) playerGoto(player.i - 1); },
  'player-stop'() {
    if (!confirm('Arrêter la séance ? Elle ne sera pas enregistrée (tes records notés restent).')) return;
    player = null;
    hush();
    keepAwake(false);
    renderPlayer();
    render();
  },
  'reps-reset'() {
    const s = player?.steps?.[player.i];
    if (!s || !confirm(`Passer à la version plus dure de « ${s.name} » ? Ton record repart de zéro.`)) return;
    state.records = dropRecords(state.records, s.name);
    save();
    renderPlayer();
  },
  'reps-shift'(el) {
    const l = loggables().find((x) => x.idx === Number(el.dataset.idx) && !x.noted);
    if (!l) return;
    player.logVal = { ...player.logVal, [l.idx]: Math.max(2, l.center + Number(el.dataset.v)) };
    renderPlayer();
  },
  'reps-pick'(el) {
    const l = loggables().find((x) => x.idx === Number(el.dataset.idx) && !x.noted);
    if (!l) return;
    const value = Number(el.dataset.v);
    const key = recordKey(l.s.name, l.s.round);
    const prev = state.records?.[key];
    const gain = beatBy(prev, value);
    state.records = logRecord(state.records, key, value, todayKey());
    player.logged = new Set([...(player.logged ?? []), l.idx]);
    player.noted = { ...player.noted, [l.idx]: { key, prev, value } };
    if (gain !== null) player.plaque = { idx: l.idx, name: baseName(l.s.name), round: l.s.round ?? 1, value, unit: l.goal.unit, gain, was: prev.best };
    haptic(gain !== null ? [20, 60, 20, 60, 40] : 8);
    save();
    renderPlayer();
    if (gain !== null) {
      say(`Nouveau record : ${value} ${l.goal.unit}.`);
      sparks($('.plaque'), 34);
      celebrate(`Nouveau record : ${value} ${l.goal.unit}`);
    }
  },
  'reps-undo'(el) {
    const idx = Number(el.dataset.idx);
    const n = player?.noted?.[idx];
    if (!n) return;
    const records = { ...state.records };
    if (n.prev) records[n.key] = n.prev;
    else delete records[n.key];
    state.records = records;
    player.logged = new Set([...(player.logged ?? [])].filter((x) => x !== idx));
    const { [idx]: _gone, ...noted } = player.noted;
    player.noted = noted;
    if (player.plaque?.idx === idx) player.plaque = null;
    save();
    renderPlayer();
  },
  'end-ok'(el) {
    if (!player?.oks || player.answered) return;
    player.oks[Number(el.dataset.i)] = el.dataset.v === '1';
    haptic(8);
    renderPlayer();
  },
  'end-save'() {
    if (!player?.plan || player.answered || player.oks.some((x) => x === null)) return;
    const today = todayKey();
    const d = day(today);
    const { plan, oks } = player;
    state.sport = finishSession(player.before, plan, oks);
    const last = (d.sport ?? []).at(-1);
    if (last) last.ok = oks;
    const won = [];
    plan.moves.forEach((m, i) => {
      if (!oks[i] || m.hold) return;
      const key = recordKey(m.name, 1);
      if (beatBy(state.records?.[key], m.reps) !== null) won.push(`${m.reps} ${m.move.unit}`);
      state.records = logRecord(state.records, key, m.reps, today);
    });
    player.answered = true;
    save();
    renderPlayer();
    render();
    // record battu : la fête aussi
    if (won.length) {
      celebrate(`Nouveau record : ${won.join(', ')}`);
      sparks($('#player .medal'), 40);
    }
  },
  'end-close'() {
    player = null;
    renderPlayer();
    render();
  },
  'sheet-close'() { closeSheet(); },
  export() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cap-sauvegarde-${todayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    state.settings.lastExport = new Date().toISOString();
    save();
    render();
    toast('Sauvegarde exportée. Le fichier est dans tes téléchargements.');
  },
  reset() {
    if (!confirm('Tout effacer ? Exporte d’abord si tu veux garder tes données.')) return;
    if (!confirm('Vraiment ? C’est définitif.')) return;
    state = freshState();
    save();
    render();
  },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = actions[el.dataset.act] ?? money.actions[el.dataset.act];
  if (fn) fn(el, e);
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (money.onChange(el)) return;
  if (el.dataset.setting) {
    if (!el.value) return;
    state.settings[el.dataset.setting] = el.value;
    save();
    toast('Réglage enregistré.');
  } else if (el.dataset.habit !== undefined) {
    state.habits[Number(el.dataset.habit)][el.dataset.k] = el.value.trim() || '—';
    save();
    toast('Quête enregistrée.');
  } else if (el.id === 'import' && el.files[0]) {
    importFile(el.files[0]);
    el.value = '';
  }
});

document.addEventListener('input', (e) => { money.onInput(e.target); });

// Import : rien n'est remplacé tant que le fichier n'est pas vérifié et confirmé.
async function importFile(file) {
  const no = (why) => toast(`Import annulé, rien n’a changé. ${why}`, 6000);
  if (file.size > MAX_IMPORT) return no('Fichier trop gros pour être une sauvegarde Cap.');
  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    return no('Ce fichier n’est pas un export de Cap.');
  }
  const check = validateBackup(data);
  if (!check.ok) return no(check.error);
  const { days, habits, first, last } = check.info;
  const when = (k) => fromKey(k).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  const range = first ? ` (du ${when(first)} au ${when(last)})` : '';
  if (!confirm(`Sauvegarde vérifiée : ${days} jour${days > 1 ? 's' : ''}${range}, ${habits} habitude${habits > 1 ? 's' : ''}.\n\nRemplacer TOUTES les données de cet appareil par ce fichier ?`)) return;
  delete data.timers;
  try {
    localStorage.setItem(STORE, JSON.stringify(data));
  } catch {
    return no('Stockage du navigateur plein.');
  }
  state = load();
  render();
  toast('Import réussi.');
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet();
  // les lignes d'exercice s'ouvrent aussi au clavier (Entrée ou Espace)
  const row = e.target.closest?.('[data-act="move-open"]');
  if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); moveSheet(row.dataset.name); }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    if (player?.endAt) keepAwake(true);
    tick();
  }
});

window.addEventListener('hashchange', () => {
  const tab = currentTab();
  if (tab !== 'progres') state.ui.lesson = null;
  const dir = tab === shownTab ? null : ORDER.indexOf(tab) < ORDER.indexOf(shownTab) ? 'back' : 'fwd';
  shownTab = tab;
  closeSheet();
  swap(() => {
    render(true);
    window.scrollTo(0, 0);
  }, dir);
});

// ---------- démarrage ----------

// La poussière d'étoiles du fond : 3 couches, de la plus lointaine à la plus proche.
function paintSky() {
  const w = Math.max(innerWidth, 320) + 80;
  const h = Math.max(innerHeight, 568) + 80;
  [['s1', 90, 5, 0.6], ['s2', 40, 9, 0.85], ['s3', 14, 13, 1]].forEach(([c, n, seed, a]) => {
    const el = $(`.sky .${c}`);
    if (el) el.style.boxShadow = skyShadows(n, seed, w, h, a);
  });
}
paintSky();

$('#tabs').innerHTML = `<span class="tab-ind" aria-hidden="true"></span>${TABS.map((t) => `<a href="#${t.id}" data-tab="${t.id}">${icon(t.icon)}<span>${t.label}</span></a>`).join('')}`;
addEventListener('resize', () => { moveTabIndicator(true); placeThumbs(); });
state.ui.lastLevel = Math.max(state.ui.lastLevel ?? 1, levelInfo(totalXP(state)).level);
save();
if (location.search) history.replaceState(null, '', location.pathname + location.hash);
shownTab = currentTab();
render(true);
moveTabIndicator(true);
setInterval(tick, 250);
let shownDay = todayKey();
setInterval(() => {
  if (todayKey() !== shownDay) {
    shownDay = todayKey();
    render();
  }
}, 60000);

navigator.storage?.persist?.();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => { /* hébergeur sans service worker */ });
}
