/* ============================================================
   FatBurn30 — نظام الحرق الخارق 🔥
   Pure JS · LocalStorage · Offline-first
   ============================================================ */
'use strict';

const el = id => document.getElementById(id);

/* ---------- Storage ---------- */
const S = {
  get(k, d) {
    try {
      const v = localStorage.getItem('fb30_' + k);
      return v === null ? d : JSON.parse(v);
    } catch (e) { return d; }
  },
  set(k, v) {
    try { localStorage.setItem('fb30_' + k, JSON.stringify(v)); } catch (e) {}
  }
};

/* ---------- Profile & constants ---------- */
const PROFILE = Object.assign(
  { height: 170, age: 35, startWeight: 89, proteinTarget: 140, carbLimit: 120, walkGoalMin: 45 },
  S.get('profile', {})
);
S.set('profile', PROFILE);

const MET = { walk: 4.3, cycle: 6.8, lift: 5.0 };

const FOODS = [
  { id: 'eggs',    name: 'بيض مسلوق (2)',        icon: '🥚', p: 12,  c: 1,  kcal: 155, sugar: false },
  { id: 'chicken', name: 'صدر دجاج مشوي (150غ)', icon: '🍗', p: 46,  c: 0,  kcal: 250, sugar: false },
  { id: 'tuna',    name: 'تونة (علبة)',           icon: '🐟', p: 32,  c: 0,  kcal: 150, sugar: false },
  { id: 'rice',    name: 'أرز (كوب مطبوخ)',      icon: '🍚', p: 4,   c: 45, kcal: 205, sugar: false },
  { id: 'salad',   name: 'سلطة خضراء',            icon: '🥗', p: 2,   c: 8,  kcal: 45,  sugar: false },
  { id: 'yogurt',  name: 'زبادي يوناني',          icon: '🥛', p: 17,  c: 6,  kcal: 100, sugar: false },
  { id: 'oats',    name: 'شوفان (50غ)',           icon: '🌾', p: 6,   c: 33, kcal: 190, sugar: false },
  { id: 'nuts',    name: 'مكسرات (30غ)',          icon: '🥜', p: 6,   c: 6,  kcal: 180, sugar: false },
  { id: 'bread',   name: 'خبز أسمر',              icon: '🍞', p: 4,   c: 24, kcal: 130, sugar: false },
  { id: 'potato',  name: 'بطاطا مسلوقة',          icon: '🥔', p: 2,   c: 26, kcal: 110, sugar: false },
  { id: 'dates',   name: 'تمر (3 حبات)',          icon: '🌴', p: 1,   c: 54, kcal: 200, sugar: true  },
  { id: 'sweets',  name: 'حلويات / سكاكر',        icon: '🍬', p: 1,   c: 30, kcal: 220, sugar: true  },
  { id: 'soda',    name: 'مشروب غازي',            icon: '🥤', p: 0,   c: 35, kcal: 140, sugar: true  }
];

const WORKOUTS = {
  push: { name: 'دفع — Push', icon: '🔥', muscles: 'صدر · أكتاف · ترايسبس', ex: [
    { n: 'ضغط صدر بار / دمبل', s: 4, r: '8-10' },
    { n: 'ضغط صدر مائل بالدمبل', s: 3, r: '10' },
    { n: 'ضغط كتف بالدمبل', s: 4, r: '8-10' },
    { n: 'رفرفة جانبية', s: 3, r: '12-15' },
    { n: 'دفع ترايسبس بالكيبل', s: 3, r: '10-12' },
    { n: 'ترايسبس فوق الرأس', s: 3, r: '12' }
  ]},
  pull: { name: 'سحب — Pull', icon: '💪', muscles: 'ظهر · بايسبس', ex: [
    { n: 'سحب أمامي واسع', s: 4, r: '8-10' },
    { n: 'تجديف بار', s: 4, r: '10' },
    { n: 'تجديف كيبل جالس', s: 3, r: '10-12' },
    { n: 'سحب للوجه (Face Pull)', s: 3, r: '15' },
    { n: 'بايسبس بار', s: 3, r: '10-12' },
    { n: 'مطرقة دمبل', s: 3, r: '12' }
  ]},
  legs: { name: 'أرجل — Legs', icon: '🦵', muscles: 'أرجل · بطن', ex: [
    { n: 'سكوات', s: 4, r: '8-10' },
    { n: 'دفع أرجل (Leg Press)', s: 3, r: '10-12' },
    { n: 'رفعة رومانية', s: 3, r: '10' },
    { n: 'إطالة أرجل', s: 3, r: '12' },
    { n: 'ثني أرجل', s: 3, r: '12' },
    { n: 'سمانة واقف', s: 4, r: '15' },
    { n: 'بلانك', s: 3, r: '45 ث' }
  ]},
  rest: { name: 'راحة — Rest', icon: '🧘', muscles: 'استشفاء + مشي خفيف', ex: [] }
};
const SPLIT = ['push', 'pull', 'legs', 'push', 'pull', 'legs', 'rest'];
const SPLIT_AR = ['دفع', 'سحب', 'أرجل', 'دفع', 'سحب', 'أرجل', 'راحة'];

const QUOTES = [
  'قوتك أكبر من أعذارك — No excuses! 💪',
  'الجوع مؤقت... والنتيجة دائمة — Stay strong! 🔥',
  'كل تكرار يقرّبك من هدفك — Every rep counts!',
  'Discipline beats motivation — الالتزام يصنع المعجزات ⚡',
  'جسمك يحرق الآن — Keep pushing! 🔥',
  '٣٠ يوماً فقط... ثم نسخة جديدة منك — 30 days to a new you!',
  'الماء صديق الحرق — Hydrate & burn 💧',
  'لا سكر اليوم = انتصار الليلة — Sugar-free warrior 🚫',
  'التعب اليوم... قوة الغد — Pain today, power tomorrow!',
  'أنت أقوى مما تظن — Stronger than you think 🦁',
  'حركة قليلة خير من لا شيء — Just move!',
  'النار تشتعل بالاستمرار — Consistency is fire 🔥'
];

/* ---------- Dates ---------- */
function todayKey(d) {
  d = d || new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function parseKey(k) {
  const p = k.split('-').map(Number);
  return new Date(p[0], p[1] - 1, p[2]);
}
function addDays(dateObj, n) {
  return new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate() + n);
}

let startDate = S.get('startDate', null);
if (!startDate) { startDate = todayKey(); S.set('startDate', startDate); }

function dayNumber(key) {
  key = key || todayKey();
  return Math.round((parseKey(key) - parseKey(startDate)) / 86400000) + 1;
}
function todayProgIdx() { return ((dayNumber() - 1) % 7 + 7) % 7; }
function todayType() { return SPLIT[todayProgIdx()]; }

/* ---------- Daily log ---------- */
function blankLog() {
  return { walkSec: 0, cycleSec: 0, meals: [], workout: null, weight: null, waist: null };
}
function getLog(key) {
  key = key || todayKey();
  const logs = S.get('logs', {});
  return Object.assign(blankLog(), logs[key] || {});
}
function saveLog(patch, key) {
  key = key || todayKey();
  const logs = S.get('logs', {});
  logs[key] = Object.assign(blankLog(), logs[key] || {}, patch);
  S.set('logs', logs);
}

function currentWeight() {
  const logs = S.get('logs', {});
  const keys = Object.keys(logs).filter(k => logs[k].weight != null).sort();
  if (keys.length) return Number(logs[keys[keys.length - 1]].weight);
  return PROFILE.startWeight;
}

/* ---------- جسر قناديل المشترك (مزامنة الوزن مع قناديل فِت) ----------
   يعمل تلقائياً لأن كل تطبيقات قناديل على نفس النطاق تتشارك localStorage */
const QSHARED = 'qanadeel_shared_v1';
function qsRead() {
  try { return JSON.parse(localStorage.getItem(QSHARED)) || {}; } catch (e) { return {}; }
}
function qsPushWeights() {
  try {
    const logs = S.get('logs', {});
    const mine = Object.keys(logs).filter(k => logs[k].weight != null).sort()
      .map(k => ({ d: k, v: Number(logs[k].weight) }));
    const s = qsRead();
    const have = new Set(mine.map(x => x.d));
    (s.weights || []).forEach(x => { if (x && x.d && typeof x.v === 'number' && !have.has(x.d)) mine.push(x); });
    mine.sort((a, b) => (a.d < b.d ? -1 : 1));
    s.weights = mine;
    s.lastWeight = mine.length ? mine[mine.length - 1].v : null;
    s.updated = Date.now();
    s.lastSource = 'fatburn30';
    localStorage.setItem(QSHARED, JSON.stringify(s));
  } catch (e) {}
}
function qsPullWeights() {
  try {
    const s = qsRead();
    if (!Array.isArray(s.weights)) return;
    const logs = S.get('logs', {});
    let added = 0;
    s.weights.forEach(x => {
      if (!x || !x.d || typeof x.v !== 'number') return;
      const cur = logs[x.d];
      if (!cur || cur.weight == null) {
        logs[x.d] = Object.assign(blankLog(), cur || {}, { weight: x.v });
        added++;
      }
    });
    if (added) {
      S.set('logs', logs);
      setTimeout(() => toast('🔗 مزامنة: وصل ' + added + ' قياس وزن من قناديل فِت'), 800);
    }
  } catch (e) {}
}
function kcalPerMin(met) { return met * 3.5 * currentWeight() / 200; }

/* ---------- Cardio timers (persistent) ---------- */
let timers = S.get('timers', {
  walk: { running: false, startTs: 0, accum: 0 },
  cycle: { running: false, startTs: 0, accum: 0 }
});
function liveSec(type) {
  const t = timers[type];
  return (t.accum || 0) + (t.running ? Math.floor((Date.now() - t.startTs) / 1000) : 0);
}
function toggleTimer(type) {
  const t = timers[type];
  if (t.running) {
    t.accum += Math.floor((Date.now() - t.startTs) / 1000);
    t.running = false;
  } else {
    t.startTs = Date.now();
    t.running = true;
  }
  S.set('timers', timers);
  updateTimerUI('walk'); updateTimerUI('cycle');
}
function finishTimer(type) {
  const secs = liveSec(type);
  timers[type] = { running: false, startTs: 0, accum: 0 };
  S.set('timers', timers);
  if (secs >= 30) {
    const field = type === 'walk' ? 'walkSec' : 'cycleSec';
    const log = getLog();
    const patch = {}; patch[field] = (log[field] || 0) + secs;
    saveLog(patch);
    const min = Math.floor(secs / 60);
    const kc = Math.round((secs / 60) * kcalPerMin(MET[type]));
    toast('✅ حُفظت الجلسة: ' + min + ' دقيقة · 🔥 ' + kc + ' kcal');
  } else if (secs > 0) {
    toast('⏱️ الجلسة أقصر من نصف دقيقة — لم تُحفظ');
  }
  renderAll();
}
function fmt(sec) {
  sec = Math.max(0, sec);
  const m = Math.floor(sec / 60), s = sec % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}
function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

function updateTimerUI(type) {
  const sess = liveSec(type);
  const disp = el(type + 'Display');
  if (!disp) return;
  disp.textContent = fmt(sess);
  const btn = el('btn' + cap(type) + 'Toggle');
  const running = timers[type].running;
  btn.textContent = running ? '⏸️ إيقاف مؤقت' : (sess > 0 ? '▶️ متابعة' : '▶️ ابدأ');
  btn.classList.toggle('btn-orange', running);
  btn.classList.toggle('btn-green', !running);
  const log = getLog();
  const totalSec = (type === 'walk' ? log.walkSec : log.cycleSec) + sess;
  const totalMin = Math.floor(totalSec / 60);
  const kc = Math.round((totalSec / 60) * kcalPerMin(MET[type]));
  if (type === 'walk') {
    el('walkSub').textContent = 'اليوم: ' + totalMin + ' / ' + PROFILE.walkGoalMin + ' دقيقة · ' + kc + ' kcal';
    el('walkBar').style.width = Math.min(100, totalMin / PROFILE.walkGoalMin * 100) + '%';
  } else {
    el('cycleSub').textContent = 'اليوم: ' + totalMin + ' دقيقة · ' + kc + ' kcal';
  }
}

function walkMinToday() { return Math.floor((getLog().walkSec + liveSec('walk')) / 60); }
function cycleMinToday() { return Math.floor((getLog().cycleSec + liveSec('cycle')) / 60); }

function kcalToday() {
  const log = getLog();
  const walkMin = (log.walkSec + liveSec('walk')) / 60;
  const cycMin = (log.cycleSec + liveSec('cycle')) / 60;
  let k = walkMin * kcalPerMin(MET.walk) + cycMin * kcalPerMin(MET.cycle);
  if (log.workout && log.workout.done) k += log.workout.kcal || 0;
  return Math.round(k);
}
function mealsCount(log) {
  const set = {};
  (log.meals || []).forEach(m => { set[m.mealNo] = 1; });
  return Object.keys(set).length;
}

/* ---------- Fasting & Fat Burn Mode ---------- */
function fastingHours() {
  const t = S.get('lastMealTime', null);
  if (!t) return null;
  return (Date.now() - t) / 3600000;
}
function fastingText() {
  const h = fastingHours();
  if (h === null) return '⏳ لم تسجّل وجبات بعد';
  const hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
  return '⏳ صائم منذ ' + hh + ' س ' + mm + ' د';
}
function fatBurnOn() {
  const h = fastingHours();
  const log = getLog();
  const active = (log.workout && log.workout.done) || (walkMinToday() + cycleMinToday()) >= 20;
  return h !== null && h >= 6 && active;
}

/* ---------- Daily score & streak ---------- */
function dayScore(key) {
  key = key || todayKey();
  if (key < startDate) return 0;
  const logs = S.get('logs', {});
  const log = Object.assign(blankLog(), logs[key] || {});
  const isToday = key === todayKey();
  const idx = ((Math.round((parseKey(key) - parseKey(startDate)) / 86400000)) % 7 + 7) % 7;
  const type = SPLIT[idx];

  let s = 0;
  const liveWalk = isToday ? liveSec('walk') : 0;
  const liveCyc = isToday ? liveSec('cycle') : 0;
  const wMin = Math.floor((log.walkSec + liveWalk) / 60);
  const cMin = Math.floor((log.walkSec + log.cycleSec + liveWalk + liveCyc) / 60);

  if (type === 'rest') { if (cMin >= 30) s += 40; }
  else if (log.workout && log.workout.done) s += 40;

  s += Math.min(30, Math.round(wMin / PROFILE.walkGoalMin * 30));

  const meals = log.meals || [];
  if (meals.length) {
    const sug = meals.some(m => m.sugar);
    const P = meals.reduce((a, m) => a + m.p, 0);
    const C = meals.reduce((a, m) => a + m.c, 0);
    if (!sug) s += 15;
    if (P >= PROFILE.proteinTarget) s += 10;
    if (C <= PROFILE.carbLimit) s += 5;
  }
  return Math.min(100, s);
}
function computeStreak() {
  let streak = dayScore(todayKey()) >= 60 ? 1 : 0;
  const base = parseKey(todayKey());
  for (let i = 1; i < 400; i++) {
    const key = todayKey(addDays(base, -i));
    if (key < startDate) break;
    if (dayScore(key) >= 60) streak++;
    else break;
  }
  return streak;
}

/* ---------- Toast & modal ---------- */
let toastTimer = null;
function toast(msg) {
  const t = el('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}
function showModal(title, html, buttons) {
  el('mTitle').textContent = title;
  el('mBody').innerHTML = html;
  const box = el('mBtns');
  box.innerHTML = '';
  buttons.forEach(b => {
    const btn = document.createElement('button');
    btn.className = 'btn-big ' + b.cls;
    btn.textContent = b.t;
    btn.addEventListener('click', b.fn);
    box.appendChild(btn);
  });
  el('modal').classList.remove('hidden');
}
function closeModal() { el('modal').classList.add('hidden'); }

/* ---------- Beep & vibrate ---------- */
function beep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.25, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    o.start();
    o.stop(ctx.currentTime + 0.4);
  } catch (e) {}
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
}

/* ============================================================
   RENDERING
   ============================================================ */
let currentView = 'home';
let quoteShift = 0;

function nav(v) {
  currentView = v;
  document.querySelectorAll('.view').forEach(s => s.classList.remove('active'));
  el('view-' + v).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === v));
  window.scrollTo(0, 0);
  renderView(v);
}
function renderView(v) {
  if (v === 'home') renderHome();
  else if (v === 'workout') renderWorkout();
  else if (v === 'cardio') renderCardio();
  else if (v === 'food') renderFood();
  else if (v === 'progress') renderProgress();
  else if (v === 'alerts') renderAlerts();
}
function renderHeader() {
  const dn = Math.min(dayNumber(), 30);
  el('headSub').textContent = 'اليوم ' + dn + ' من 30 · ' + SPLIT_AR[todayProgIdx()];
  el('headStreak').textContent = '⚡ ' + computeStreak();
}
function renderAll() {
  renderHeader();
  renderView(currentView);
}

/* ---------- Home ---------- */
function renderHome() {
  const log = getLog();
  const dn = dayNumber();
  const type = todayType();
  const W = WORKOUTS[type];

  el('quoteText').textContent = QUOTES[((dn - 1 + quoteShift) % QUOTES.length + QUOTES.length) % QUOTES.length];

  const sc = dayScore();
  el('scoreVal').textContent = sc;
  const col = sc >= 60 ? 'var(--green)' : 'var(--orange)';
  el('scoreRing').style.background = 'conic-gradient(' + col + ' ' + (sc * 3.6) + 'deg, #26262E 0deg)';

  const fb = fatBurnOn();
  const chip = el('fatburnChip');
  chip.textContent = fb ? '🔥 Fat Burn: ON' : '🔥 Fat Burn: OFF';
  chip.classList.toggle('on', fb);
  el('fastingInfo').textContent = fastingText();
  el('streakInfo').textContent = '⚡ سلسلة الالتزام: ' + computeStreak() + ' يوم';

  const wm = walkMinToday();
  const walkDone = wm >= PROFILE.walkGoalMin;
  el('planWalk').innerHTML =
    '<div class="plan-info"><span class="plan-ic">🚶</span><div><b>مشي صباحي 45 دقيقة</b><small>' +
    wm + ' / ' + PROFILE.walkGoalMin + ' دقيقة</small></div></div>' +
    (walkDone ? '<span class="done">✓ تم</span>'
              : '<button class="btn-sm btn-green" data-act="quick-walk">ابدأ ▶</button>');

  const wdone = !!(log.workout && log.workout.done);
  el('planWorkout').innerHTML =
    '<div class="plan-info"><span class="plan-ic">' + W.icon + '</span><div><b>تمرين: ' + W.name +
    '</b><small>' + W.muscles + '</small></div></div>' +
    (type === 'rest' ? '<span class="done">🧘 راحة</span>'
      : (wdone ? '<span class="done">✓ تم</span>'
               : '<button class="btn-sm btn-orange" data-act="nav" data-view="workout">ابدأ ▶</button>'));

  const mc = mealsCount(log);
  el('planMeals').innerHTML =
    '<div class="plan-info"><span class="plan-ic">🍽️</span><div><b>الوجبات (صيام متقطع)</b><small>' +
    mc + ' / 2 وجبة مسجلة</small></div></div>' +
    (mc >= 2 ? '<span class="done">✓ تم</span>'
             : '<button class="btn-sm btn-green" data-act="nav" data-view="food">سجّل ▶</button>');

  el('statKcal').textContent = kcalToday();
  el('statWeight').textContent = currentWeight().toFixed(1);
  el('statDay').textContent = Math.min(dn, 30) + '/30';
}

/* ---------- Workout ---------- */
let selDay = null;

function renderWorkout() {
  if (selDay === null) selDay = todayProgIdx();
  const type = SPLIT[selDay];
  const W = WORKOUTS[type];
  const isToday = selDay === todayProgIdx();
  const log = getLog();
  const done = log.workout && log.workout.done;

  el('workoutHead').innerHTML =
    '<span class="big-ic">' + W.icon + '</span><div><h2>' + W.name + '</h2><small>' + W.muscles +
    (isToday ? '' : ' · معاينة يوم آخر') + '</small></div>' +
    (done && isToday ? '<span class="done">✓ تم اليوم</span>' : '');

  el('exList').innerHTML = type === 'rest'
    ? '<div class="card rest-card">🧘 يوم راحة واستشفاء<br><small>مشي خفيف 30–45 دقيقة + نوم جيد + ماء كثير 💧</small></div>'
    : W.ex.map((x, i) =>
        '<div class="card ex-row"><div><b>' + x.n + '</b><small>' + x.s + ' مجموعات × ' + x.r +
        '</small></div><span class="ex-num">' + (i + 1) + '</span></div>').join('');

  const btn = el('btnStartWorkout');
  btn.classList.toggle('hidden', type === 'rest');
  btn.textContent = (mode && mode.type === type)
    ? '⏯️ متابعة وضع التمرين — Continue'
    : '🏋️ ابدأ وضع التمرين — Workout Mode';

  el('weekStrip').innerHTML = SPLIT.map((t, i) =>
    '<button class="wchip' + (i === selDay ? ' sel' : '') + (i === todayProgIdx() ? ' today' : '') +
    '" data-act="wday" data-d="' + i + '">' + WORKOUTS[t].icon + '<small>' + SPLIT_AR[i] + '</small></button>'
  ).join('');
}

/* ---------- Workout Mode ---------- */
let mode = S.get('wmode', null);
let restLen = S.get('restLen', 90);
let restIv = null, restLeft = 0;

function openWorkoutMode() {
  const type = SPLIT[selDay];
  if (type === 'rest') return;
  if (!mode || mode.type !== type) {
    mode = { type: type, startTs: Date.now(), done: {} };
    S.set('wmode', mode);
  }
  el('workoutMode').classList.remove('hidden');
  document.body.classList.add('noscroll');
  renderMode();
}
function hideWorkoutMode() {
  el('workoutMode').classList.add('hidden');
  document.body.classList.remove('noscroll');
  renderWorkout();
}
function renderMode() {
  const W = WORKOUTS[mode.type];
  el('modeTitle').textContent = W.icon + ' ' + W.name;
  el('modeExercises').innerHTML = W.ex.map((x, i) => {
    let sets = '';
    for (let j = 0; j < x.s; j++) {
      const on = mode.done[i + '-' + j];
      sets += '<button class="setpill' + (on ? ' on' : '') + '" data-act="set" data-ex="' + i +
              '" data-set="' + j + '">' + (j + 1) + '</button>';
    }
    return '<div class="mode-ex"><div class="mode-ex-head"><b>' + x.n + '</b><small>' + x.r +
           ' تكرار</small></div><div class="setrow ltr">' + sets + '</div></div>';
  }).join('');
  updateModeProgress();
}
function updateModeProgress() {
  const W = WORKOUTS[mode.type];
  const total = W.ex.reduce((a, x) => a + x.s, 0);
  const done = Object.keys(mode.done).length;
  el('modeProg').textContent = done + '/' + total;
  el('btnFinishWorkout').classList.toggle('ready', done >= total);
}
function tapSet(ex, st) {
  const k = ex + '-' + st;
  if (mode.done[k]) {
    delete mode.done[k];
  } else {
    mode.done[k] = 1;
    if (navigator.vibrate) navigator.vibrate(40);
    startRest(restLen);
  }
  S.set('wmode', mode);
  renderMode();
}
function startRest(sec) {
  restLeft = sec;
  const bar = el('restBar');
  bar.classList.add('counting');
  clearInterval(restIv);
  el('restTime').textContent = '⏱️ راحة: ' + fmt(restLeft);
  restIv = setInterval(() => {
    restLeft--;
    if (restLeft <= 0) {
      clearInterval(restIv); restIv = null;
      beep();
      el('restTime').textContent = 'انتهت الراحة — GO! 💪';
      setTimeout(() => {
        bar.classList.remove('counting');
        el('restTime').textContent = '⏱️ راحة بين المجموعات';
      }, 2000);
    } else {
      el('restTime').textContent = '⏱️ راحة: ' + fmt(restLeft);
    }
  }, 1000);
}
function stopRest() {
  clearInterval(restIv); restIv = null;
  el('restBar').classList.remove('counting');
  el('restTime').textContent = '⏱️ راحة بين المجموعات';
}
function setRestLen(sec) {
  restLen = sec;
  S.set('restLen', sec);
  startRest(sec);
}
function finishWorkout() {
  const durMin = Math.max(5, Math.round((Date.now() - mode.startTs) / 60000));
  const kcal = Math.round(durMin * kcalPerMin(MET.lift));
  saveLog({ workout: { done: true, type: mode.type, durMin: durMin, kcal: kcal } });
  mode = null;
  S.set('wmode', null);
  stopRest();
  hideWorkoutMode();
  toast('🔥 تمرين مكتمل! +' + kcal + ' kcal — Beast Mode! 💪');
  renderAll();
}

/* ---------- Cardio ---------- */
function renderCardio() {
  updateTimerUI('walk');
  updateTimerUI('cycle');
  const wk = walkMinToday(), ck = cycleMinToday();
  const kc = Math.round(wk * kcalPerMin(MET.walk) + ck * kcalPerMin(MET.cycle));
  el('cardioSummary').innerHTML =
    '<h3>📊 كارديو اليوم <span class="en">TODAY</span></h3><div class="mini-stats">' +
    '<div><b class="ltr">' + wk + '</b><small>دقيقة مشي</small></div>' +
    '<div><b class="ltr">' + ck + '</b><small>دقيقة دراجة</small></div>' +
    '<div><b class="ltr good">' + kc + '</b><small>kcal 🔥</small></div></div>';
}
function addCycleManual() {
  const v = parseInt(el('inCycleMin').value, 10);
  if (!v || v < 1) { toast('أدخل عدد الدقائق أولاً'); return; }
  const log = getLog();
  saveLog({ cycleSec: log.cycleSec + v * 60 });
  el('inCycleMin').value = '';
  toast('✅ أُضيفت ' + v + ' دقيقة دراجة 🚴');
  renderAll();
}

/* ---------- Nutrition ---------- */
let currentMeal = 1;

function macroBar(label, val, max, unit, color, overBad) {
  const pct = Math.min(100, val / max * 100);
  const over = overBad && val > max;
  return '<div class="macro"><div class="macro-lab"><span>' + label +
    '</span><span class="ltr">' + Math.round(val) + ' / ' + max + ' ' + unit +
    '</span></div><div class="progress"><div class="fill ' + (over ? 'red' : color) +
    '" style="width:' + pct + '%"></div></div>' +
    (over ? '<small class="bad">⚠️ تجاوزت حد الكارب اليومي!</small>' : '') + '</div>';
}

function renderFood() {
  const h = fastingHours();
  const fb = fatBurnOn();
  el('fastCard').innerHTML =
    '<div class="fast-flex"><div><b>' + fastingText() + '</b><small>' +
    (h !== null && h >= 6 ? 'دخلت منطقة الحرق 🔥 (6+ ساعات صيام)' : 'منطقة الحرق تبدأ بعد 6 ساعات صيام') +
    '</small></div><span class="fatburn' + (fb ? ' on' : '') + '">🔥 ' + (fb ? 'ON' : 'OFF') + '</span></div>';

  document.querySelectorAll('.meal-tabs button').forEach(b =>
    b.classList.toggle('active', Number(b.dataset.m) === currentMeal));

  el('foodGrid').innerHTML = FOODS.map(f =>
    '<button class="food' + (f.sugar ? ' sugar' : '') + '" data-act="food-add" data-id="' + f.id +
    '"><span>' + f.icon + '</span><b>' + f.name + '</b><small>' + f.kcal + ' kcal · بروتين ' + f.p +
    'غ</small>' + (f.sugar ? '<i>⚠️ سكر</i>' : '') + '</button>').join('');

  const log = getLog();
  const items = log.meals || [];
  const rows = mealNo => {
    const arr = items.map((m, i) => ({ m: m, i: i })).filter(o => o.m.mealNo === mealNo);
    if (!arr.length) return '<div class="empty">لا شيء بعد — اضغط على صنف بالأعلى لإضافته</div>';
    return arr.map(o =>
      '<div class="meal-item"><span>' + (o.m.icon || '') + ' ' + o.m.name + '</span><small>' +
      o.m.kcal + ' kcal</small><button class="del" data-act="meal-del" data-i="' + o.i +
      '">✕</button></div>').join('');
  };
  el('mealLog').innerHTML =
    '<h3>🍽️ وجبات اليوم</h3><div class="meal-block"><h4>وجبة 1</h4>' + rows(1) +
    '</div><div class="meal-block"><h4>وجبة 2</h4>' + rows(2) + '</div>';

  const P = items.reduce((a, m) => a + m.p, 0);
  const C = items.reduce((a, m) => a + m.c, 0);
  const K = items.reduce((a, m) => a + m.kcal, 0);
  const sug = items.some(m => m.sugar);
  el('macroBars').innerHTML =
    '<h3>📊 ماكروز اليوم <span class="en">MACROS</span></h3>' +
    macroBar('بروتين 💪', P, PROFILE.proteinTarget, 'غ', 'green', false) +
    macroBar('كارب 🍚', C, PROFILE.carbLimit, 'غ', 'orange', true) +
    '<div class="macro-foot"><span>⚡ ' + Math.round(K) + ' kcal طعام</span><span class="' +
    (sug ? 'bad' : 'good') + '">' + (sug ? '🍬 سُجِّل سكر اليوم ⚠️' : '✅ يوم نظيف بلا سكر') +
    '</span></div>';
}

function tryAddFood(id) {
  const f = FOODS.find(x => x.id === id);
  if (!f) return;
  if (f.sugar) {
    showModal('⚠️ تحذير سكر — Sugar Alert!',
      'الحلويات توقف الحرق وتكسر نظافة يومك.<br>هل أنت متأكد؟ 🍬',
      [
        { t: 'سأقاوم 💪 No sugar!', cls: 'btn-green', fn: function () { closeModal(); toast('قرار بطل! Keep burning 🔥'); } },
        { t: 'سجّل على مسؤوليتي', cls: 'btn-ghost', fn: function () { closeModal(); addFood(f); } }
      ]);
  } else {
    addFood(f);
  }
}
function addFood(f) {
  const log = getLog();
  const meals = log.meals || [];
  meals.push({ mealNo: currentMeal, id: f.id, name: f.name, icon: f.icon, p: f.p, c: f.c, kcal: f.kcal, sugar: f.sugar, t: Date.now() });
  saveLog({ meals: meals });
  S.set('lastMealTime', Date.now());
  toast(f.sugar ? '⚠️ سُجِّل سكر — اليوم لم يعد نظيفاً' : '✅ تمت الإضافة: ' + f.name);
  renderAll();
}
function delMeal(i) {
  const log = getLog();
  const meals = log.meals || [];
  meals.splice(i, 1);
  saveLog({ meals: meals });
  renderFood();
}

/* ---------- Progress & chart ---------- */
let chart = null;

function series() {
  const logs = S.get('logs', {});
  const n = Math.max(30, dayNumber());
  const base = parseKey(startDate);
  const labels = [], ws = [], cs = [];
  for (let i = 0; i < n; i++) {
    const key = todayKey(addDays(base, i));
    labels.push('ي' + (i + 1));
    const L = logs[key] || {};
    ws.push(L.weight != null ? L.weight : null);
    cs.push(L.waist != null ? L.waist : null);
  }
  return { labels: labels, ws: ws, cs: cs };
}

function renderProgress() {
  const log = getLog();
  el('inWeight').value = log.weight != null ? log.weight : '';
  el('inWaist').value = log.waist != null ? log.waist : '';
  renderChart();
  const cw = currentWeight();
  const sw = PROFILE.startWeight;
  const diff = cw - sw;
  const left = Math.max(0, 30 - dayNumber() + 1);
  el('progStats').innerHTML =
    '<div class="stat card"><span class="ltr">' + sw + '</span><label>⚖️ وزن البداية</label></div>' +
    '<div class="stat card"><span class="ltr">' + cw.toFixed(1) + '</span><label>⚖️ الوزن الآن</label></div>' +
    '<div class="stat card"><span class="ltr ' + (diff <= 0 ? 'good' : 'bad') + '">' +
    (diff > 0 ? '+' : '') + diff.toFixed(1) + '</span><label>📉 التغير kg</label></div>' +
    '<div class="stat card"><span class="ltr">' + left + '</span><label>📅 يوم متبقٍ</label></div>';
}

function renderChart() {
  const d = series();
  const canvas = el('chartCanvas');
  const hasData = d.ws.some(v => v !== null) || d.cs.some(v => v !== null);
  el('chartMsg').textContent = hasData ? '' : 'سجّل وزنك يومياً ليظهر خط التقدم 📈';
  if (window.Chart) {
    if (chart) { chart.destroy(); chart = null; }
    chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: d.labels,
        datasets: [
          { label: 'الوزن (kg)', data: d.ws, borderColor: '#39FF14',
            backgroundColor: 'rgba(57,255,20,.12)', fill: true, tension: .35,
            spanGaps: true, pointRadius: 3, pointBackgroundColor: '#39FF14' },
          { label: 'الخصر (cm)', data: d.cs, borderColor: '#FF6B1A',
            backgroundColor: 'rgba(255,107,26,.08)', fill: false, tension: .35,
            spanGaps: true, pointRadius: 3, pointBackgroundColor: '#FF6B1A' }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        scales: {
          x: { ticks: { color: '#8A8A96', maxTicksLimit: 10 }, grid: { color: 'rgba(255,255,255,.05)' } },
          y: { ticks: { color: '#8A8A96' }, grid: { color: 'rgba(255,255,255,.07)' } }
        },
        plugins: { legend: { labels: { color: '#EDEDF2', font: { family: 'Cairo', weight: '700' } } } }
      }
    });
  } else {
    drawFallback(canvas, d.ws);
  }
}

/* Minimal offline fallback if Chart.js was never cached */
function drawFallback(canvas, ws) {
  const box = canvas.parentElement;
  canvas.width = box.clientWidth * 2;
  canvas.height = box.clientHeight * 2;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const pts = ws.map((v, i) => ({ v: v, i: i })).filter(p => p.v !== null);
  if (!pts.length) return;
  const min = Math.min.apply(null, pts.map(p => p.v)) - 1;
  const max = Math.max.apply(null, pts.map(p => p.v)) + 1;
  const X = i => 30 + (i / Math.max(1, ws.length - 1)) * (W - 60);
  const Y = v => H - 30 - ((v - min) / ((max - min) || 1)) * (H - 60);
  ctx.strokeStyle = 'rgba(255,255,255,.08)';
  ctx.lineWidth = 2;
  for (let g = 0; g <= 4; g++) {
    const y = 30 + g * (H - 60) / 4;
    ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(W - 30, y); ctx.stroke();
  }
  ctx.strokeStyle = '#39FF14';
  ctx.lineWidth = 5;
  ctx.beginPath();
  pts.forEach((p, idx) => {
    const x = X(p.i), y = Y(p.v);
    if (idx) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  });
  ctx.stroke();
  ctx.fillStyle = '#39FF14';
  pts.forEach(p => {
    ctx.beginPath(); ctx.arc(X(p.i), Y(p.v), 7, 0, 7); ctx.fill();
  });
}

function saveProgress() {
  const w = parseFloat(el('inWeight').value);
  const ws = parseFloat(el('inWaist').value);
  const patch = {};
  if (!isNaN(w) && w >= 30 && w <= 300) patch.weight = w;
  if (!isNaN(ws) && ws >= 40 && ws <= 200) patch.waist = ws;
  if (!Object.keys(patch).length) { toast('أدخل قيمة صحيحة أولاً'); return; }
  saveLog(patch);
  if (patch.weight != null) qsPushWeights();
  toast('💾 حُفظت قياسات اليوم — استمر! 📉');
  renderAll();
}

/* ---------- Smart alerts ---------- */
const ALERT_DEFAULTS = {
  wake: { on: true, time: '05:00' },
  workout: { on: true, time: '17:00' },
  hydrate: { on: true },
  sugar: { on: true, time: '20:00' }
};
function getAlerts() {
  const a = S.get('alerts', null);
  return a || JSON.parse(JSON.stringify(ALERT_DEFAULTS));
}
function saveAlertsFromUI() {
  const A = {
    wake: { on: el('aWake').checked, time: el('tWake').value || '05:00' },
    workout: { on: el('aWorkout').checked, time: el('tWorkout').value || '17:00' },
    hydrate: { on: el('aHydrate').checked },
    sugar: { on: el('aSugar').checked, time: el('tSugar').value || '20:00' }
  };
  S.set('alerts', A);
}
function renderAlerts() {
  const A = getAlerts();
  el('tWake').value = A.wake.time; el('aWake').checked = A.wake.on;
  el('tWorkout').value = A.workout.time; el('aWorkout').checked = A.workout.on;
  el('aHydrate').checked = A.hydrate.on;
  el('tSugar').value = A.sugar.time; el('aSugar').checked = A.sugar.on;
  updatePermBtn();
}
function updatePermBtn() {
  const b = el('btnNotifyPerm');
  if (!('Notification' in window)) { b.textContent = '🚫 الإشعارات غير مدعومة هنا'; return; }
  if (Notification.permission === 'granted') b.textContent = '✅ الإشعارات مفعّلة';
  else if (Notification.permission === 'denied') b.textContent = '🚫 مرفوضة — فعّلها من إعدادات المتصفح';
  else b.textContent = '🔔 تفعيل الإشعارات';
}
async function notify(title, body) {
  toast(title);
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const opts = { body: body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', vibrate: [200, 100, 200] };
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (reg) reg.showNotification(title, opts);
    else new Notification(title, opts);
  } catch (e) {
    try { new Notification(title, opts); } catch (e2) {}
  }
}
function pruneFired() {
  const fired = S.get('firedAlerts', {});
  const tk = todayKey();
  const clean = {};
  Object.keys(fired).forEach(k => { if (k.indexOf(tk) === 0) clean[k] = 1; });
  S.set('firedAlerts', clean);
}
function fireOnce(id, title, body) {
  const fired = S.get('firedAlerts', {});
  const k = todayKey() + '_' + id;
  if (fired[k]) return;
  fired[k] = 1;
  S.set('firedAlerts', fired);
  notify(title, body);
}
function checkAlerts() {
  const A = getAlerts();
  const now = new Date();
  const hm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  if (A.wake.on && hm === A.wake.time)
    fireOnce('wake', '⏰ صباح الحرق يا بطل!', 'انهض — مشي 45 دقيقة الآن! Morning walk time 🚶🔥');
  if (A.workout.on && hm === A.workout.time)
    fireOnce('workout', '🏋️ وقت التمرين!', 'تمرين اليوم: ' + WORKOUTS[todayType()].name + ' — Time to train!');
  if (A.sugar.on && hm === A.sugar.time)
    fireOnce('sugar', '🚫 لا سكر الليلة!', 'قاوم الحلويات — النتيجة أحلى. No sugar tonight! 💪');
  if (A.hydrate.on) {
    const h = now.getHours();
    if (h >= 8 && h <= 22 && h % 2 === 0 && now.getMinutes() === 0)
      fireOnce('hyd' + h, '💧 اشرب ماء الآن', 'كوب ماء = حرق أفضل. Hydrate now!');
  }
}

/* ---------- Reset ---------- */
function resetAll() {
  showModal('🗑️ إعادة ضبط كاملة',
    'سيتم حذف كل البيانات: التمارين، الوجبات، الأوزان، والسلسلة.<br><b class="bad">لا يمكن التراجع!</b>',
    [
      { t: 'نعم — احذف كل شيء', cls: 'btn-ghost', fn: function () {
          const keys = [];
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.indexOf('fb30_') === 0) keys.push(k);
          }
          keys.forEach(k => localStorage.removeItem(k));
          location.reload();
        } },
      { t: 'إلغاء — أكمل رحلتي 💪', cls: 'btn-green', fn: closeModal }
    ]);
}

/* ---------- PWA install ---------- */
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPrompt = e;
  el('btnInstall').classList.remove('hidden');
});
async function installApp() {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  el('btnInstall').classList.add('hidden');
}

/* ============================================================
   EVENTS & INIT
   ============================================================ */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  if (!t) return;
  const act = t.dataset.act;
  if (act === 'nav') nav(t.dataset.view);
  else if (act === 'quick-walk') { if (!timers.walk.running) toggleTimer('walk'); nav('cardio'); }
  else if (act === 'food-add') tryAddFood(t.dataset.id);
  else if (act === 'meal-del') delMeal(Number(t.dataset.i));
  else if (act === 'meal-tab') { currentMeal = Number(t.dataset.m); renderFood(); }
  else if (act === 'set') tapSet(Number(t.dataset.ex), Number(t.dataset.set));
  else if (act === 'wday') { selDay = Number(t.dataset.d); renderWorkout(); }
  else if (act === 'rest-set') setRestLen(Number(t.dataset.sec));
  else if (act === 'rest-skip') stopRest();
});

function bindStatic() {
  el('quoteCard').addEventListener('click', () => {
    quoteShift = Math.floor(Math.random() * QUOTES.length);
    renderHome();
  });
  el('btnStartWorkout').addEventListener('click', openWorkoutMode);
  el('modeClose').addEventListener('click', hideWorkoutMode);
  el('btnFinishWorkout').addEventListener('click', finishWorkout);
  el('btnWalkToggle').addEventListener('click', () => toggleTimer('walk'));
  el('btnCycleToggle').addEventListener('click', () => toggleTimer('cycle'));
  el('btnWalkFinish').addEventListener('click', () => finishTimer('walk'));
  el('btnCycleFinish').addEventListener('click', () => finishTimer('cycle'));
  el('btnCycleAdd').addEventListener('click', addCycleManual);
  el('btnSaveProgress').addEventListener('click', saveProgress);
  el('btnReset').addEventListener('click', resetAll);
  el('btnInstall').addEventListener('click', installApp);
  el('btnNotifyPerm').addEventListener('click', async () => {
    if (!('Notification' in window)) return;
    await Notification.requestPermission();
    updatePermBtn();
    if (Notification.permission === 'granted') notify('🔥 FatBurn30 جاهز!', 'التنبيهات الذكية مفعّلة الآن.');
  });
  ['tWake', 'aWake', 'tWorkout', 'aWorkout', 'aHydrate', 'tSugar', 'aSugar'].forEach(id => {
    el(id).addEventListener('change', () => { saveAlertsFromUI(); toast('✅ حُفظت إعدادات التنبيهات'); });
  });
}

/* ---------- Tick loop ---------- */
let tickCount = 0;
let lastDayKey = todayKey();

setInterval(() => {
  tickCount++;
  if (timers.walk.running || timers.cycle.running) {
    if (currentView === 'cardio') { updateTimerUI('walk'); updateTimerUI('cycle'); }
  }
  if (mode && !el('workoutMode').classList.contains('hidden')) {
    el('modeElapsed').textContent = fmt(Math.floor((Date.now() - mode.startTs) / 1000));
  }
  if (tickCount % 30 === 0) {
    checkAlerts();
    if (currentView === 'home') renderHome();
    if (currentView === 'food') renderFood();
    const tk = todayKey();
    if (tk !== lastDayKey) {
      lastDayKey = tk;
      selDay = null;
      pruneFired();
      renderAll();
    }
  }
}, 1000);

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  pruneFired();
  qsPullWeights();   // اجلب أوزان قناديل فِت أولاً
  qsPushWeights();   // ثم انشر سجلّك الموحّد للجسر
  bindStatic();
  renderAll();
  if (mode) {
    const idx = SPLIT[todayProgIdx()] === mode.type ? todayProgIdx() : SPLIT.indexOf(mode.type);
    selDay = idx >= 0 ? idx : todayProgIdx();
    openWorkoutMode();
  }
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('service-worker.js').catch(() => {});
  });
}
