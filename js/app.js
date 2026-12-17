// Cap : les écrans et les gestes (DOM). Refonte de décembre 2026 : 4 onglets
// (Aujourd'hui, Séance, Manger, Progrès) et les réglages derrière la roue
// dentée. Toute la logique est dans des modules sans DOM (logic.js, sport.js,
// summary.js, kitchen.js, picto.js…), testés dans tests/. Les données (objet
// state dans localStorage['cap-v1']) gardent exactement leur forme : les
// parties retirées de l'écran gardent leurs données, et elles comptent
// toujours pour l'XP et la chaîne.
import {
  todayKey, addDays, diffDays, fromKey, dayStatus, chain, sprintInfo, SPRINT_COUNT,
  totalXP, levelInfo, regularityGrid, retireHabits, sessionKcal, lastValue, DEFAULT_WEIGHT,
  proteinGrams, goalOf, nextTarget, logRecord, beatBy, combien, logChoices, toLog, recordKey, spokenStep,
  dropRecords, recordWall, kcalTarget, mealTotals, addMeal, nbsp, increased, XP, mondayOf,
} from './logic.js';
import {
  DEFAULT_HABITS, DEFAULT_RULES, WORKOUTS, workoutById, WEEK_PLAN, PLAN_WORDS, baseName, demoUrl,
  PROTEIN_GRAMS, FOODS, FOOD_CATS, RETIRED,
} from './data.js';
import {
  planSession, sessionSteps, finishSession, aimOf, minutesOf, runOf, pace, weekRuns, bodyWeeks, bodyDue, CATS,
} from './sport.js';
import { createMoney, DEFAULT_CALC, DEFAULT_WEALTH } from './money.js';
import { daySummary, weekSummary } from './summary.js';
import { backupStatus, validateBackup } from './backup.js';
import { wakeAt8 } from './routines.js';
import { icon } from './icons.js';
import { pictoSVG } from './picto.js';
import { ringFill, rollDigits, countAt } from './seance-fx.js';
import { KITCHEN, SPOONS, recipeById, recipeFood, foodById } from './kitchen.js';

const STORE = 'cap-v1';
const POMO_WORK = 25 * 60;
const URGE_DELAY = 10 * 60;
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
  { id: 'manger', label: 'Manger', icon: 'utensils' },
  { id: 'progres', label: 'Progrès', icon: 'chart' },
];
// Les anciennes adresses mènent au bon onglet (raccourcis, favoris).
const OLD = { jour: 'aujourdhui', focus: 'aujourdhui', revision: 'aujourdhui', sport: 'seance', moi: 'progres', bilan: 'progres', argent: 'progres' };
const PAGES = ['reglages'];
let progTab = 'bilan'; // sous-onglet de Progrès (écran seulement)

function currentTab() {
  const h = location.hash.slice(1);
  if (h === 'argent') progTab = 'argent';
  if (TABS.some((t) => t.id === h) || PAGES.includes(h)) return h;
  return OLD[h] ?? 'aujourdhui';
}

const ORDER = ['aujourdhui', 'seance', 'manger', 'progres', 'reglages'];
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
  const views = { aujourdhui: viewToday, seance: viewSession, manger: viewFood, progres: viewProgress, reglages: viewSettings };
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
  const lv = levelInfo(totalXP(state));
  if (lv.level > (state.ui.lastLevel ?? 1)) {
    state.ui.lastLevel = lv.level;
    save();
    celebrate(`Niveau ${lv.level} atteint : ${lv.rank}`);
  }
  if (sheetKind) refreshSheet();
  tick();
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

// ---------- Aujourd'hui ----------

function greeting() {
  const h = new Date().getHours();
  if (h < 5 || h >= 22) return 'Bonne nuit';
  if (h < 12) return 'Bonjour';
  if (h < 18) return 'Bon après-midi';
  return 'Bonsoir';
}

const planned = (key) => WEEK_PLAN[fromKey(key).getDay()];
const sessionDone = (key) => (state.days[key]?.workouts ?? []).some((x) => x !== 'M');
const thumb = (name) => `<figure><span class="picto-tile">${pictoSVG(name, { animate: !reduceMotion() })}</span><figcaption>${esc(baseName(name))}</figcaption></figure>`;

function sessionHero(today) {
  const p = planned(today);
  const done = sessionDone(today);
  const d = state.days[today] ?? {};
  const plan = planSession(state.sport, state.records);
  const mins = minutesOf(state.settings.sportMin);
  const runBtn = (primary) => `<button class="btn ${primary ? 'primary lg' : ''} block" data-act="run-open">${icon('run')}${d.run ? 'Corriger ma course' : 'Noter une course'}</button>`;
  if (done) {
    return `<section class="card hero today-hero">
      <div class="hero-title"><p class="eyebrow">Séance du jour</p><h2 class="done-mark">${icon('check-circle')}Séance faite</h2>
      <p class="hint">La prochaine : ${esc(plan.moves.map((m) => baseName(m.name)).join(', '))}</p></div>
      ${runBtn(false)}
    </section>`;
  }
  if (p !== 'S') {
    const run = p === 'course';
    return `<section class="card hero today-hero">
      <div class="hero-title"><p class="eyebrow">${run ? 'Course dehors' : 'Jour de repos'}</p>
        <h2>${d.run ? `Course notée : ${d.run.min} min${d.run.km ? ` · ${dec(d.run.km)} km` : ''}` : run ? 'Aujourd’hui, on court' : 'Récupère, tu l’as mérité'}</h2>
        <p>${run ? 'Au retour, note la durée et la distance.' : 'Une séance en plus reste possible si tu en as envie.'}</p></div>
      ${run ? runBtn(true) : ''}
      <button class="btn block" data-act="start-workout">${icon('play')}Faire la séance quand même</button>
      ${run ? '' : runBtn(false)}
    </section>`;
  }
  return `<section class="card hero today-hero">
    <div class="hero-title"><p class="eyebrow">Séance du jour</p>
      <h2>${mins} minutes · 3 exercices</h2></div>
    <div class="picto-row">${plan.moves.map((m) => thumb(m.name)).join('')}</div>
    <button class="btn primary lg block" data-act="start-workout">${icon('play')}Commencer la séance</button>
    ${runBtn(false)}
  </section>`;
}

function questsCard(today) {
  const d = state.days[today] ?? { habits: {} };
  const st = dayStatus(state, today);
  return `<section class="card flush">
    <div class="card-head" style="padding-top:var(--s2)"><h2>Quêtes du jour</h2><span class="pill ${st.valid ? 'on' : ''}">${roll('quests', `${st.done}/${st.total}`)}</span></div>
    <ul class="list">${state.habits.map((h) => {
      const lvl = d.habits?.[h.id] ?? 0;
      const just = increased(seen, `q:${h.id}`, lvl);
      return `<li><button class="item quest lvl-${lvl}${just ? ' just' : ''}" data-act="quest" data-id="${h.id}" aria-label="${esc(h.name)} : ${lvl === 2 ? 'complet' : lvl === 1 ? 'minimum' : 'à faire'}. Touche pour changer.">
        <span class="q-dot" aria-hidden="true">${icon('check')}</span>
        <span class="item-text"><strong>${esc(h.name)}</strong><small>${esc(lvl === 2 ? h.full : h.min)}</small></span>
        <span class="item-end"><span class="pill ${lvl ? 'on' : ''}">${lvl === 2 ? 'Complet' : lvl === 1 ? 'Minimum' : 'À faire'}</span></span>
      </button></li>`;
    }).join('')}</ul>
    <p class="hint" style="padding-bottom:var(--s2)">Une touche : minimum fait. Deux : complet. Tous les minimums valident ta journée.</p>
  </section>`;
}

function chainCard(today) {
  const ch = chain(state, today);
  const monday = mondayOf(today);
  const start = state.settings.startDate;
  const letters = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const dots = letters.map((l, i) => {
    const k = addDays(monday, i);
    const cls = diffDays(start, k) < 0 ? 'pre' : dayStatus(state, k).valid ? 'ok' : k === today ? 'now' : diffDays(today, k) > 0 ? 'pre' : 'miss';
    return `<span class="${cls}"><i>${cls === 'ok' ? `<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#1c1007" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>` : ''}</i>${l}</span>`;
  }).join('');
  const bump = increased(seen, 'chain', ch.count);
  return `<section class="card">
    <div class="chain-main${bump ? ' bump' : ''}">
      <span class="flame" aria-hidden="true">${icon('flame')}</span>
      <div class="item-text"><b>${roll('chain', String(ch.count))}</b><small>${ch.count > 1 ? 'jours de chaîne' : 'jour de chaîne'}${ch.jokers ? ` · ${plural(ch.jokers, 'reprise')}` : ''}</small></div>
    </div>
    <div class="week-dots" role="img" aria-label="Cette semaine">${dots}</div>
    <p class="hint">Jamais deux fois de suite : un jour raté isolé ne casse pas la chaîne.</p>
  </section>`;
}

function urgeCard(today) {
  const u = state.timers.urge;
  const n = state.days[today]?.urges ?? 0;
  if (u.endAt) {
    const left = Math.max(0, (u.endAt - Date.now()) / 1000);
    const c = 2 * Math.PI * 42;
    return `<section class="card">
      <div class="card-head"><h2>Envie de scroller</h2><span class="pill on">En cours</span></div>
      <div class="urge-run">
        <div class="mini-ring"><svg viewBox="0 0 96 96" aria-hidden="true"><circle class="track" cx="48" cy="48" r="42"/><circle class="fill" id="urge-ring" cx="48" cy="48" r="42" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - left / URGE_DELAY)}"/></svg><span class="clock" id="urge-clock" role="timer">${fmtClock(Math.ceil(left))}</span></div>
        <p class="hint">Pendant ce temps : 10 pompes, un verre d’eau ou 2 minutes dehors. L’envie retombe souvent toute seule.</p>
      </div>
      <button class="btn quiet block" data-act="urge-stop">Arrêter le minuteur</button>
    </section>`;
  }
  return `<section class="card">
    <div class="card-head"><h2>Envie de scroller ?</h2>${n ? `<span class="pill">${plural(n, 'envie')} tenue${n > 1 ? 's' : ''}</span>` : ''}</div>
    <p class="hint">Pas besoin de résister pour toujours : attends juste 10 minutes avant d’ouvrir TikTok.</p>
    <button class="btn block" data-act="urge-start">${icon('phone-off')}J’attends 10 minutes</button>
  </section>`;
}

function backupNotice(today) {
  const b = backupStatus(state, today);
  if (!b.overdue) return '';
  return `<div class="notice"><span class="tile">${icon('download')}</span>
    <span class="item-text"><strong>${b.never ? 'Pas encore de sauvegarde' : `Sauvegarde il y a ${b.days} jours`}</strong><small>Un fichier sur ton téléphone, rien n’est envoyé.</small></span>
    <button class="btn small" data-act="export">Exporter</button></div>`;
}

function viewToday() {
  const today = todayKey();
  return `${head(longDate(today), greeting())}
    ${sessionHero(today)}
    ${questsCard(today)}
    ${urgeCard(today)}
    ${chainCard(today)}
    ${backupNotice(today)}`;
}

// ---------- Séance ----------

function viewSession() {
  const today = todayKey();
  const plan = planSession(state.sport, state.records);
  const mins = minutesOf(state.settings.sportMin);
  const dow = (fromKey(today).getDay() + 6) % 7;
  const letters = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const catName = Object.fromEntries(CATS.map((c) => [c.id, c.label]));
  const done = sessionDone(today);
  return `${head(`${plural(state.sport?.n ?? 0, 'séance')} faite${(state.sport?.n ?? 0) > 1 ? 's' : ''}`, 'Séance')}
    <section class="card hero">
      <div class="card-head"><h2>${done ? 'Faite aujourd’hui · voici la prochaine' : 'Ta séance du jour'}</h2></div>
      <div class="seg-ctl" data-seg="mins" role="group" aria-label="Durée">${[15, 20].map((m) => `<button class="seg ${mins === m ? 'on' : ''}" data-act="sport-min" data-v="${m}" aria-pressed="${mins === m}">${m} minutes</button>`).join('')}</div>
      <ul class="list">${plan.moves.map((m) => `<li class="item move">
        <span class="thumb">${pictoSVG(m.name, { animate: !reduceMotion() })}</span>
        <span class="item-text"><small>${esc(catName[m.cat])}</small><strong>${esc(m.name)}</strong><small>${esc(aimOf(m))}</small></span>
      </li>`).join('')}</ul>
      <button class="btn primary lg block" data-act="start-workout">${icon('play')}Commencer la séance</button>
    </section>
    <section class="card flush">
      <ul class="list">
        <li><button class="item" data-act="steps-open" data-v="warm"><span class="tile">${icon('refresh')}</span><span class="item-text"><strong>Échauffement posture</strong><small>${plan.warm.length} gestes · épaules, haut du dos, nuque</small></span><span class="item-end">${icon('chevron', 'chev')}</span></button></li>
        <li><button class="item" data-act="steps-open" data-v="calm"><span class="tile">${icon('moon')}</span><span class="item-text"><strong>Retour au calme</strong><small>${plan.calm.length} gestes · 2 minutes</small></span><span class="item-end">${icon('chevron', 'chev')}</span></button></li>
      </ul>
    </section>
    <section class="card">
      <div class="card-head"><h2>Ta semaine</h2></div>
      <div class="week-plan">${[1, 2, 3, 4, 5, 6, 0].map((d, i) => `<span class="${WEEK_PLAN[d]}${i === dow ? ' today' : ''}" title="${PLAN_WORDS[WEEK_PLAN[d]]}">${letters[i]}<b></b></span>`).join('')}</div>
      <div class="legend week-plan-legend"><span class="S"><b></b>Séance</span><span class="course"><b></b>Course</span><span class="repos"><b></b>Repos</span></div>
      <p class="hint">Chaque séance change d’exercices. Toutes tes répétitions réussies : la suivante est un peu plus dure.</p>
    </section>`;
}

function stepsSheet(which) {
  const plan = planSession(state.sport, state.records);
  const list = which === 'warm' ? plan.warm : plan.calm;
  openSheet(which === 'warm' ? 'Échauffement posture' : 'Retour au calme', `<ul class="list">${list.map((x) => `<li class="item move">
      <span class="thumb">${pictoSVG(x.name, { animate: !reduceMotion() })}</span>
      <span class="item-text"><strong>${esc(x.name)}</strong><small>${esc(x.cue)}</small></span></li>`).join('')}</ul>`);
}

// ---------- Manger ----------

function viewFood() {
  const today = todayKey();
  const d = state.days[today] ?? {};
  const meals = d.meals ?? [];
  const tot = mealTotals(meals);
  const target = kcalTarget(d.steps);
  const prot = proteinGrams(d);
  const half = (n) => (n % 1 ? `${Math.floor(n) || ''}½` : String(n));
  return `${head('Tes repas, tes recettes', 'Manger')}
    <section class="card">
      <div class="card-head"><h2>Aujourd’hui</h2><span class="pill ${prot >= PROTEIN_GRAMS ? 'on' : ''}">${roll('prot', String(prot))} g de protéines</span></div>
      <div class="kcal"><b>${roll('kcal', fmtInt(tot.kcal))}</b><span class="hint">sur ${fmtInt(target)} kcal</span></div>
      ${bar('kcal', (tot.kcal / target) * 100)}
      ${meals.length ? `<ul class="list">${meals.map((m) => {
        const f = foodById(m.f, FOODS);
        return `<li class="item meal"><span class="emoji" aria-hidden="true">${f?.emoji ?? '🍽️'}</span>
          <span class="item-text"><strong>${esc(nbsp(f?.name ?? m.f))}${m.n !== 1 ? ` ×${half(m.n)}` : ''}</strong><small>${fmtInt(m.n * m.kcal)} kcal · ${Math.round(m.n * m.p)} g prot.</small></span>
          <span class="step-btns"><button class="icon-btn" data-act="meal-step" data-f="${esc(m.f)}" data-v="-0.5" aria-label="Une demi-portion en moins">${icon('minus')}</button><button class="icon-btn" data-act="meal-step" data-f="${esc(m.f)}" data-v="0.5" aria-label="Une demi-portion en plus">${icon('plus')}</button></span></li>`;
      }).join('')}</ul>` : '<p class="hint">Rien de noté pour l’instant.</p>'}
      ${state.settings.creatine ? `<button class="item quest lvl-${d.creatine ? 2 : 0}" data-act="creatine" aria-pressed="${!!d.creatine}" style="border-top:1px solid var(--line)">
        <span class="q-dot" aria-hidden="true">${icon('check')}</span><span class="item-text"><strong>Créatine</strong><small>1 dose de 3 g · hors chaîne</small></span></button>` : ''}
      <button class="btn primary lg block" data-act="food-open">${icon('plus')}Ajouter un repas</button>
    </section>
    <div class="section-title"><h2>Recettes</h2><span class="hint">${KITCHEN.length} recettes</span></div>
    <section class="card flush">
      <ul class="list">${KITCHEN.map((r) => `<li><button class="item" data-act="recipe-open" data-id="${r.id}">
        <span class="tile">${icon('pan')}</span>
        <span class="item-text"><strong>${esc(r.name)}</strong><small>${r.time} min · ${fmtInt(r.kcal)} kcal · ${r.p} g prot.</small></span>
        <span class="item-end">${icon('chevron', 'chev')}</span></button></li>`).join('')}</ul>
    </section>`;
}

let foodCat = 'repas';
function foodSheetBody() {
  const cat = FOOD_CATS.some(([c]) => c === foodCat) ? foodCat : FOOD_CATS[0][0];
  return `<div class="chips" role="group" aria-label="Familles d’aliments">${FOOD_CATS.map(([c, label]) => `<button class="chip ${c === cat ? 'on' : ''}" data-act="food-cat" data-c="${c}" aria-pressed="${c === cat}">${esc(label)}</button>`).join('')}</div>
    <div class="food-grid">${FOODS.filter((f) => f.cat === cat).map((f) => `<button class="food" data-act="meal-add" data-f="${f.id}" aria-label="Noter ${esc(f.name)}, ${esc(f.portion)}, ${f.kcal} kcal">
      <span class="emoji-s" aria-hidden="true">${f.emoji}</span><b>${esc(nbsp(f.name))}</b><small>${esc(nbsp(f.portion))}</small><small>${f.kcal} kcal · ${f.p} g</small></button>`).join('')}</div>
    <p class="hint">Une touche = une portion. Des repères, pas une balance : c’est la tendance de la semaine qui compte.</p>`;
}

function recipeSheetBody(id) {
  const r = recipeById(id);
  if (!r) return '';
  return `<div class="row"><span class="pill on">${r.time} min</span><span class="pill">${fmtInt(r.kcal)} kcal</span><span class="pill">${r.p} g de protéines</span></div>
    <p class="hint">${esc(r.tools)}</p>
    <h3>Ingrédients</h3>
    <p class="hint">${SPOONS}</p>
    <ul class="ingredients">${r.ingredients.map((x) => `<li>${esc(nbsp(x))}</li>`).join('')}</ul>
    <h3>Étapes</h3>
    <ol class="recipe-steps">${r.steps.map((x) => `<li><span>${esc(nbsp(x))}</span></li>`).join('')}</ol>
    ${r.tip ? `<div class="notice"><span class="tile">${icon('lightbulb')}</span><span class="item-text"><small>${esc(r.tip)}</small></span></div>` : ''}
    <button class="btn primary lg block" data-act="recipe-eat" data-id="${r.id}">${icon('check')}J’ai mangé ça</button>`;
}

function refreshSheet() {
  const panel = $('#sheet .sheet-panel');
  if (!panel) return;
  if (sheetKind === 'food') {
    const top = panel.scrollTop;
    panel.querySelector('.sheet-head').nextElementSibling;
    panel.innerHTML = `${panel.querySelector('.sheet-head').outerHTML}${foodSheetBody()}`;
    panel.scrollTop = top;
  }
}

// ---------- Progrès ----------

const ALL_WORKOUTS = [...WORKOUTS, ...RETIRED.filter((w) => w.exercises)];
function recordGroups() {
  const groups = new Map();
  for (const w of ALL_WORKOUTS) {
    for (const e of w.exercises) {
      const goal = goalOf(e.cue);
      if (!goal) continue;
      const label = baseName(e.name);
      if (!groups.has(label)) groups.set(label, { label, names: [], unit: goal.unit, workout: w.id });
      groups.get(label).names.push(e.name);
    }
  }
  return [...groups.values()];
}

function viewProgress() {
  const tabs = [['bilan', 'Bilan'], ['sport', 'Sport'], ['argent', 'Argent']];
  const body = progTab === 'sport' ? progSport() : progTab === 'argent' ? `<div class="stack">${money.view()}</div>` : progBilan();
  return `${head(`Depuis le ${fromKey(state.settings.startDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`, 'Progrès')}
    <div class="seg-ctl" data-seg="prog" role="tablist">${tabs.map(([id, l]) => `<button class="seg ${progTab === id ? 'on' : ''}" role="tab" aria-selected="${progTab === id}" data-act="prog-tab" data-id="${id}">${l}</button>`).join('')}</div>
    ${body}`;
}

function progBilan() {
  const today = todayKey();
  const lv = levelInfo(totalXP(state));
  const ch = chain(state, today);
  const sp = sprintInfo(state, today);
  const g = regularityGrid(state, today);
  const weeks = g.weeks.slice(-12);
  return `<section class="card hero">
      <div class="card-head"><div class="item-text"><small class="eyebrow">Niveau</small><b class="t-l">${roll('level', String(lv.level))}</b></div><span class="pill on">${esc(lv.rank)}</span></div>
      ${bar('xp', (lv.into / lv.span) * 100)}
      <p class="hint">${fmtInt(lv.into)} / ${fmtInt(lv.span)} XP · encore ${fmtInt(lv.span - lv.into)} pour le niveau ${lv.level + 1}</p>
    </section>
    <div class="stats">
      <div class="stat stat-card"><b>${roll('s-chain', String(ch.count))}</b><small>jours de chaîne</small></div>
      <div class="stat stat-card"><b>${roll('s-best', String(g.best))}</b><small>meilleure série</small></div>
      <div class="stat stat-card"><b>${sp.current.number}<span class="hint">/${SPRINT_COUNT}</span></b><small>sprint · ${sp.current.valid} jour${sp.current.valid > 1 ? 's' : ''} validé${sp.current.valid > 1 ? 's' : ''}</small></div>
      <div class="stat stat-card"><b>${g.valid}</b><small>jours tenus sur ${g.elapsed}</small></div>
    </div>
    <section class="card">
      <div class="card-head"><h2>Régularité</h2><span class="pill">12 semaines</span></div>
      <div class="heat" style="--weeks:${weeks.length}" role="img" aria-label="${g.valid} jours tenus sur ${g.elapsed}">${weeks.map((w) => `<div class="heat-col">${w.days.map((d) => `<i class="cell ${d.level}${d.today ? ' today' : ''}"></i>`).join('')}</div>`).join('')}</div>
      <div class="legend"><span><i class="cell miss"></i>Raté</span><span><i class="cell min"></i>Minimum</span><span><i class="cell full"></i>Complet</span></div>
    </section>
    <section class="card">
      <div class="card-head"><h2>Ton bilan pour Claude</h2></div>
      <p class="hint">Copie-le et colle-le dans ta conversation avec Claude. Rien n’est envoyé.</p>
      <button class="btn primary block" data-act="copy-week">${icon('copy')}Copier ma semaine</button>
      <button class="btn block" data-act="copy-day">Copier ma journée</button>
    </section>`;
}

function sparkline(values) {
  if (values.length < 2) return '';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * 100, 8 + (1 - (v - min) / span) * 48]);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
  return `<svg class="spark" viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="spark-grad" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e8935a" stop-opacity="0.3"/><stop offset="1" stop-color="#e8935a" stop-opacity="0"/></linearGradient></defs>
    <path class="area" d="${d}L100 64L0 64Z"/><path d="${d}"/></svg>`;
}

function progSport() {
  const today = todayKey();
  const wall = recordWall(state.records, recordGroups(), 50, today);
  const w = weekRuns(state, today);
  const runs = Object.entries(state.days).filter(([k, d]) => d.run?.min && k <= today).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 4);
  const due = bodyDue(state, today);
  const weeks = bodyWeeks(state, today, 12).filter((x) => x.waist !== null);
  const d = state.days[today] ?? {};
  const last = weeks.at(-1);
  const thisWeek = weeks.find((x) => x.monday === due.monday);
  return `<section class="card">
      <div class="card-head"><h2>Tour de taille</h2><span class="pill ${due.waist ? '' : 'on'}">${due.waist ? 'À noter cette semaine' : '✓ Cette semaine'}</span></div>
      ${last ? `<div class="kcal"><b>${dec(Math.round(last.waist * 10) / 10)}</b><span class="hint">cm${last.diff ? ` · ${last.diff > 0 ? '+' : ''}${dec(last.diff)} depuis le début` : ''}</span></div>` : ''}
      ${sparkline(weeks.map((x) => x.waist))}
      ${due.waist || runEditWaist ? `<div class="row spread"><label class="field" style="flex:1">Ce matin, à jeun (cm)<input type="text" inputmode="decimal" placeholder="ex. 80,5" id="waist-in" value="${Number.isFinite(d.waist) ? dec(d.waist) : ''}"></label></div>
        <button class="btn block" data-act="waist-save">Enregistrer</button>` : `<button class="btn quiet block" data-act="waist-edit">Corriger (${dec(Math.round((thisWeek?.waist ?? 0) * 10) / 10)} cm)</button>`}
      <p class="hint">Une fois par semaine, le matin, mètre à hauteur du nombril. C’est la tendance qui compte.</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>Courses</h2><span class="pill">${plural(w.count, 'course')} cette semaine${w.km ? ` · ${dec(w.km)} km` : ''}</span></div>
      ${runs.length ? `<ul class="list">${runs.map(([k, dd]) => `<li class="item"><span class="tile">${icon('run')}</span>
        <span class="item-text"><strong>${dd.run.min} min${dd.run.km ? ` · ${dec(dd.run.km)} km` : ''}</strong><small>${esc(shortDate(k))}${pace(dd.run) ? ` · ${pace(dd.run)}` : ''}</small></span></li>`).join('')}</ul>` : '<p class="hint">Aucune course notée pour l’instant.</p>'}
      <button class="btn primary block" data-act="run-open">${icon('run')}Noter une course</button>
    </section>
    <section class="card flush">
      <div class="card-head" style="padding-top:var(--s2)"><h2>Records</h2>${wall.length ? `<span class="pill">${wall.length}</span>` : ''}</div>
      ${wall.length ? `<ul class="list">${wall.map((r) => `<li class="item record${r.fresh ? ' fresh' : ''}"><span class="tile">${icon('trophy')}</span>
        <span class="item-text"><strong>${esc(r.label)}</strong><small>${r.fresh ? `Nouveau · +${r.gain}` : esc(shortDate(r.date))}</small></span>
        <span class="item-end rec-val"><b>${r.best}</b><small>${esc(r.unit)}</small></span></li>`).join('')}</ul>`
        : '<p class="hint" style="padding-bottom:var(--s2)">Pendant les repos de la séance, touche le nombre que tu as fait : tes records s’affichent ici.</p>'}
    </section>`;
}
let runEditWaist = false;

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
      <div class="card-head"><h2>Autres</h2></div>
      <div class="row spread"><span class="item-text"><strong>Case créatine</strong><small>Dans Manger, hors chaîne.</small></span>
        <div class="seg-ctl" data-seg="crea">${[['0', 'Non'], ['1', 'Oui']].map(([v, l]) => `<button class="seg ${String(Number(s.creatine)) === v ? 'on' : ''}" data-act="creatine-show" data-v="${v}">${l}</button>`).join('')}</div></div>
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
      <div class="medal" aria-hidden="true"><svg viewBox="0 0 112 112"><circle cx="56" cy="56" r="52" pathLength="100"/></svg><span class="disc">${icon('trophy')}</span></div>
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
  const showName = s.kind === 'rest' ? next?.name : s.name;
  const t = stepTarget(s);
  const c = 2 * Math.PI * 88;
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
      <p class="eyebrow pl-phase" style="--i:0">${player.endAt ? esc(s.kind === 'rest' ? 'Repos · ensuite' : PHASE[s.kind]) : 'En pause'}</p>
      <h2 class="pl-name" style="--i:1">${esc(showName ?? s.name)}</h2>
      <div class="pl-picto" style="--i:2">${pictoSVG(showName, { animate: !reduceMotion() && !!player.endAt })}</div>
      ${s.kind === 'rest' ? logRow() : ''}
      <div class="dial" style="--i:3">
        <svg viewBox="0 0 192 192" aria-hidden="true"><circle class="track" cx="96" cy="96" r="88"/><circle class="fill" id="player-ring" cx="96" cy="96" r="88" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - fill)).toFixed(1)}"/></svg>
        <div class="clock" id="player-clock" role="timer"><span class="t-l num" id="player-digits">${fmtStep(player.remaining)}</span><small class="hint">${s.kind === 'work' ? 'secondes' : s.kind === 'rest' ? 'respire' : 'secondes'}</small></div>
      </div>
      ${s.kind === 'work' ? `<p class="pl-aim" style="--i:4">${t?.best != null ? `<span class="record-tag">Record ${t.best}</span> · vise ${t.target}` : esc(s.cue.split('. ')[0])}</p>` : ''}
      ${s.kind !== 'rest' ? `<p class="pl-cue" style="--i:5">${esc(s.kind === 'work' ? s.cue.split('. ').slice(1).join('. ') : s.cue)}</p>` : ''}
      ${s.kind === 'work' && t?.harder ? '<button class="btn ghost small" data-act="reps-reset">Version plus dure : record à zéro</button>' : ''}
      ${s.kind === 'work' ? `<a class="btn ghost small" href="${demoUrl(s.name)}" target="_blank" rel="noopener">Voir une démo vidéo</a>` : ''}
    </div>
    <div class="pl-ctrl">
      <button class="icon-btn" data-act="player-prev" aria-label="Étape précédente">${icon('skip-back')}</button>
      <button class="icon-btn main" data-act="player-toggle" aria-label="${player.endAt ? 'Pause' : 'Reprendre'}">${icon(player.endAt ? 'pause' : 'play')}</button>
      <button class="icon-btn" data-act="player-next" aria-label="Étape suivante">${icon('skip-fwd')}</button>
    </div>`;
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

function tick() {
  const u = state.timers.urge;
  if (u.endAt && Date.now() >= u.endAt) {
    u.endAt = null;
    save();
    beep(2);
    celebrate('10 minutes tenues. Bravo.');
    if (currentTab() === 'aujourdhui') render();
  }
  if (u.endAt) {
    const left = Math.max(0, (u.endAt - Date.now()) / 1000);
    const uc = $('#urge-clock');
    if (uc) uc.textContent = fmtClock(Math.ceil(left));
    const ring = $('#urge-ring');
    if (ring) ring.setAttribute('stroke-dashoffset', (2 * Math.PI * 42 * (1 - left / URGE_DELAY)).toFixed(1));
  }
  if (player?.endAt && !player.done) {
    const s = player.steps[player.i];
    const leftExact = (player.endAt - Date.now()) / 1000;
    player.remaining = Math.max(0, Math.ceil(leftExact));
    const dg = $('#player-digits');
    if (dg) dg.textContent = fmtStep(player.remaining);
    const c = 2 * Math.PI * 88;
    $('#player-ring')?.setAttribute('stroke-dashoffset', (c * (1 - ringFill(leftExact, s.secs))).toFixed(1));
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
    const before = chain(state, today).count;
    const wasValid = dayStatus(state, today).valid;
    const d = day(today);
    const id = el.dataset.id;
    d.habits[id] = ((d.habits[id] ?? 0) + 1) % 3;
    haptic(d.habits[id] ? 10 : 6);
    save();
    render();
    if (!wasValid && dayStatus(state, today).valid) celebrate(chain(state, today).count > before ? 'Journée validée · chaîne +1' : 'Journée validée');
  },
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
  'waist-edit'() {
    runEditWaist = true;
    render();
    $('#waist-in')?.focus();
  },
  'waist-save'() {
    const raw = $('#waist-in')?.value.trim().replace(',', '.') ?? '';
    const v = Number(raw);
    if (!raw || !Number.isFinite(v) || v < 40 || v > 200) return toast('Indique ton tour de taille en centimètres.');
    const today = todayKey();
    // un seul tour de taille par semaine : on corrige celui de la semaine s'il existe
    const monday = mondayOf(today);
    for (let k = monday; k < today; k = addDays(k, 1)) if (Number.isFinite(state.days[k]?.waist)) delete state.days[k].waist;
    day(today).waist = Math.round(v * 10) / 10;
    runEditWaist = false;
    save();
    render();
    toast('Tour de taille enregistré.');
  },
  'urge-start'() {
    const d = day(todayKey());
    d.urges = (d.urges ?? 0) + 1;
    state.timers.urge.endAt = Date.now() + URGE_DELAY * 1000;
    try { audioCtx ??= new AudioContext(); } catch { /* son indisponible */ }
    haptic(10);
    save();
    render();
  },
  'urge-stop'() {
    state.timers.urge.endAt = null;
    save();
    render();
  },
  'food-open'() {
    openSheet('Ajouter un repas', foodSheetBody(), 'food');
  },
  'food-cat'(el) {
    foodCat = el.dataset.c;
    refreshSheet();
  },
  'meal-add'(el) {
    const food = FOODS.find((f) => f.id === el.dataset.f);
    if (!food) return;
    const d = day(todayKey());
    const before = proteinGrams(d);
    d.meals = addMeal(d.meals, food, 1);
    haptic(8);
    save();
    render();
    toast(`${food.name} noté`);
    const again = $(`#sheet [data-f="${food.id}"]`);
    again?.classList.add('added');
    if (before < PROTEIN_GRAMS && proteinGrams(d) >= PROTEIN_GRAMS) celebrate('Objectif protéines atteint');
  },
  'meal-step'(el) {
    const d = day(todayKey());
    const known = foodById(el.dataset.f, FOODS) ?? { id: el.dataset.f };
    d.meals = addMeal(d.meals, known, Number(el.dataset.v));
    if (!d.meals.length) delete d.meals;
    haptic(6);
    save();
    render();
  },
  'recipe-open'(el) {
    const r = recipeById(el.dataset.id);
    if (r) openSheet(esc(r.name), recipeSheetBody(r.id));
  },
  'recipe-eat'(el) {
    const food = recipeFood(recipeById(el.dataset.id), FOODS);
    if (!food) return;
    const d = day(todayKey());
    d.meals = addMeal(d.meals, food, 1);
    save();
    closeSheet();
    render();
    toast(`Noté : ${food.name}`);
  },
  creatine() {
    const d = day(todayKey());
    d.creatine = !d.creatine;
    haptic(8);
    save();
    render();
  },
  'creatine-show'(el) {
    state.settings.creatine = el.dataset.v === '1';
    save();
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
