/* Category Rush - YouTube Playables build. No external requests; everything ships in the bundle. */
(() => {
'use strict';

/* ------------------------------------------------------------------ SDK glue */
const yt = (typeof ytgame !== 'undefined') ? ytgame : null;
const IN_YT = !!(yt && yt.IN_PLAYABLES_ENV);
const sdk = (fn) => { try { return fn(); } catch (e) { /* SDK calls are best effort */ } };

/* ------------------------------------------------------------------ helpers */
const $ = (s) => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);
const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
const hueDist = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
const fmtTime = (t) => { const s = Math.max(0, Math.ceil(t)); return ((s / 60) | 0) + ':' + String(s % 60).padStart(2, '0'); };

/* ------------------------------------------------------------------ tuning */
const START_TIME = 45, MAX_TIME = 60;
const RIGHT_BONUS = 0.4;      // seconds added per correct answer
const STREAK_BONUS = 1.5;     // seconds added every 5th correct in a row
const WRONG_PENALTY = 4;      // seconds lost per mistake
const UNLOCKS = [6, 16];      // correct answers needed to open bin 3 and bin 4

/* ------------------------------------------------------------------ DOM */
const el = {
  splash: $('#splash'), menu: $('#menu'), game: $('#game'), over: $('#over'), pause: $('#pause'),
  floaters: $('#floaters'), menuBest: $('#menu-best'),
  score: $('#score'), timeTxt: $('#timeTxt'), streakTxt: $('#streakTxt'), mult: $('#mult'),
  timebar: $('#timebar'), fill: $('#fill'), stage: $('#stage'),
  toast: $('#toast'), card: $('#card'), cardEmo: $('#cardEmo'), cardWord: $('#cardWord'), cd: $('#cd'),
  bins: $('#bins'),
  ovScore: $('#ov-score'), ovBest: $('#ov-best'), ovNew: $('#ov-new'), ovTitle: $('#ov-title'),
  stCorrect: $('#st-correct'), stAcc: $('#st-acc'), stStreak: $('#st-streak'), ovCats: $('#ov-cats'),
  btnPlay: $('#btn-play'), btnAgain: $('#btn-again'), btnMenu: $('#btn-menu')
};

/* ------------------------------------------------------------------ save data */
const SAVE_KEY = 'category-rush-save';
const Save = {
  data: { v: 1, best: 0, plays: 0, correct: 0, bestStreak: 0 },
  canSave: !IN_YT,   // in YouTube, saveData is only allowed once loadData has succeeded
  apply(str) {
    if (!str) return;
    let o; try { o = JSON.parse(str); } catch (e) { return; }
    if (!o || typeof o !== 'object') return;
    const n = (x) => (Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0);
    const d = this.data;
    d.best = Math.max(d.best, n(o.best)); d.plays = Math.max(d.plays, n(o.plays));
    d.correct = Math.max(d.correct, n(o.correct)); d.bestStreak = Math.max(d.bestStreak, n(o.bestStreak));
  },
  async load() {
    try {
      if (IN_YT) { this.apply(await yt.game.loadData()); this.canSave = true; }
      else { this.apply(localStorage.getItem(SAVE_KEY)); }
    } catch (e) { /* keep defaults */ }
    refreshBest();
  },
  async save() {
    if (!this.canSave) return false;
    const s = JSON.stringify(this.data);
    try { if (IN_YT) await yt.game.saveData(s); else localStorage.setItem(SAVE_KEY, s); return true; } catch (e) { return false; }
  }
};
const refreshBest = () => { el.menuBest.textContent = Save.data.best.toLocaleString(); };

/* ------------------------------------------------------------------ audio (synth, no files) */
const Snd = {
  ctx: null, master: null, on: true,
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.gain.value = 0.26; this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended' && this.on && !S.paused) this.ctx.resume();
  },
  tone(f, d, type = 'sine', vol = 1, delay = 0, slide = 0) {
    if (!this.ctx || !this.on || S.paused) return;
    const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + d + 0.03);
  },
  correct(streak) {
    const steps = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
    const f = 440 * Math.pow(2, steps[Math.min(streak, steps.length - 1)] / 12);
    this.tone(f, 0.16, 'triangle', 0.9); this.tone(f * 2, 0.1, 'sine', 0.25, 0.02);
  },
  wrong() { this.tone(190, 0.26, 'sawtooth', 0.55, 0, 80); },
  bonus() { this.tone(880, 0.1, 'triangle', 0.6, 0.05); this.tone(1318, 0.16, 'triangle', 0.5, 0.13); },
  unlock() { this.tone(300, 0.3, 'triangle', 0.7, 0, 900); this.tone(900, 0.2, 'sine', 0.4, 0.28); },
  tick() { this.tone(1000, 0.05, 'square', 0.18); },
  count(go) { this.tone(go ? 1046 : 660, go ? 0.3 : 0.12, 'triangle', 0.8); },
  over() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.7, i * 0.2)); },
  best() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.7, i * 0.11)); },
  suspend() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); },
  resume() { if (this.ctx && this.on && this.ctx.state === 'suspended') this.ctx.resume(); },
  setEnabled(v) { this.on = !!v; if (!this.on) this.suspend(); else if (!S.paused) this.resume(); }
};

/* ------------------------------------------------------------------ game state */
const S = {
  mode: 'boot',            // boot | menu | countdown | playing | ending | over
  paused: false,
  clock: 0, time: START_TIME, score: 0, shown: 0,
  streak: 0, bestStreak: 0, correct: 0, wrong: 0,
  cats: [], active: 2, queues: {}, current: null, spawnAt: 0,
  lastCat: -1, repeat: 0, sinceUnlock: 99, lastItem: null,
  lock: 0, freeze: 0, spawnIn: 0, cd: 0, cdShown: 0, delay: 0, lastTickSec: -1, isBest: false, lastBin: -1, lastAt: -9
};

/* ------------------------------------------------------------------ view helpers */
const show = (name) => { for (const k of ['menu', 'game', 'over']) el[k].classList.toggle('hidden', k !== name); };
// Pick the lightest shade of this hue that still gives white text >= 4.6:1 contrast (WCAG AA for small text).
const lightFor = (h) => {
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const lumAt = (L) => {
    const s = 0.72, l = L / 100, a = s * Math.min(l, 1 - l);
    const f = (n) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return 0.2126 * lin(f(0)) + 0.7152 * lin(f(8)) + 0.0722 * lin(f(4));
  };
  let L = 50; while (L > 20 && 1.05 / (lumAt(L) + 0.05) < 4.6) L--;
  return L + '%';
};
const multFor = (streak) => Math.min(5, 1 + Math.floor(streak / 5));

function fit() { const h = window.innerHeight; if (h > 0) document.documentElement.style.setProperty('--app-h', h + 'px'); }

function popText(text, cls, x, y) {
  const p = document.createElement('div'); p.className = 'pop ' + cls; p.textContent = text;
  p.style.left = x + 'px'; p.style.top = y + 'px'; document.body.appendChild(p);
  const a = p.animate([{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 }, { transform: 'translate(-50%,-90%) scale(1.1)', opacity: 1, offset: .2 },
    { transform: 'translate(-50%,-220%) scale(1)', opacity: 0 }], { duration: 800, easing: 'ease-out' });
  a.onfinish = a.oncancel = () => p.remove();
}
function toast(msg) {
  el.toast.textContent = msg;
  el.toast.animate([{ opacity: 0, transform: 'translate(-50%,-8px)' }, { opacity: 1, transform: 'translate(-50%,0)', offset: .12 },
    { opacity: 1, transform: 'translate(-50%,0)', offset: .8 }, { opacity: 0, transform: 'translate(-50%,0)' }], { duration: 1700 });
}
function flyCard(binEl, kind) {
  const r = el.card.getBoundingClientRect(), b = binEl.getBoundingClientRect();
  const g = el.card.cloneNode(true); g.removeAttribute('id'); g.classList.add('ghost', kind);
  g.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
  Object.assign(g.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: '0' });
  document.body.appendChild(g);
  const dx = (b.left + b.width / 2) - (r.left + r.width / 2), dy = (b.top + b.height / 2) - (r.top + r.height / 2);
  const a = g.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(.22)`, opacity: .15 }],
    { duration: 260, easing: 'cubic-bezier(.45,0,.9,.45)', fill: 'forwards' });
  a.onfinish = a.oncancel = () => g.remove();
}
function flash(binEl, cls) { binEl.classList.remove(cls); void binEl.offsetWidth; binEl.classList.add(cls); }

/* ------------------------------------------------------------------ run setup */
function pickCategories() {
  const pool = shuffle(window.CATEGORIES.slice()), chosen = [];
  for (const c of pool) { if (chosen.every((o) => hueDist(o.hue, c.hue) >= 38)) chosen.push(c); if (chosen.length === 4) break; }
  for (const c of pool) { if (chosen.length === 4) break; if (!chosen.includes(c)) chosen.push(c); }
  return chosen;
}
function addBin(i) {
  const c = S.cats[i], b = document.createElement('button');
  b.className = 'bin'; b.type = 'button'; b.dataset.i = i; b.style.setProperty('--h', c.hue); b.style.setProperty('--l', lightFor(c.hue));
  b.setAttribute('aria-label', c.name);
  b.innerHTML = '<span class="k">' + (i + 1) + '</span><span class="e"></span><span class="n"></span>';
  b.querySelector('.e').textContent = c.emoji; b.querySelector('.n').textContent = c.name;
  el.bins.appendChild(b); el.bins.dataset.n = el.bins.children.length;
  return b;
}
function startRun() {
  Snd.unlock();
  Object.assign(S, { clock: 0, time: START_TIME, score: 0, shown: 0, streak: 0, bestStreak: 0, correct: 0, wrong: 0, active: 2, queues: {},
    current: null, lastCat: -1, repeat: 0, sinceUnlock: 99, lastItem: null, lastBin: -1, lastAt: -9, lock: 0, freeze: 0, spawnIn: 0, cd: 1.7, cdShown: 0, delay: 0, lastTickSec: -1, isBest: false });
  S.cats = pickCategories();
  el.bins.innerHTML = ''; addBin(0); addBin(1);
  el.card.classList.add('off'); el.cd.textContent = '';
  S.mode = 'countdown'; show('game'); renderHud(); renderTime();
  el.bins.children[0].focus({ preventScroll: true });
}

/* ------------------------------------------------------------------ spawning items */
function nextItem(ci) {
  let q = S.queues[ci];
  if (!q || !q.length) {
    q = shuffle(S.cats[ci].items.slice());
    if (q.length > 1 && q[q.length - 1] === S.lastItem) q.unshift(q.pop());
    S.queues[ci] = q;
  }
  return q.pop();
}
function spawn() {
  const weights = [];
  for (let i = 0; i < S.active; i++) {
    let w = (i === S.active - 1 && S.sinceUnlock < 4) ? 2.2 : 1;
    if (i === S.lastCat && S.repeat >= 2) w = 0;
    weights.push(w);
  }
  let r = Math.random() * weights.reduce((a, b) => a + b, 0), ci = 0;
  for (; ci < weights.length - 1; ci++) { r -= weights[ci]; if (r <= 0) break; }
  S.repeat = ci === S.lastCat ? S.repeat + 1 : 1; S.lastCat = ci;
  const item = nextItem(ci); S.lastItem = item;
  S.current = { ci, emoji: item[0], word: item[1] };
  el.cardEmo.textContent = item[0]; el.cardWord.textContent = item[1];
  el.card.classList.remove('off');
  el.card.animate([{ transform: 'translateY(-26px) scale(.82)', opacity: 0 }, { transform: 'translateY(0) scale(1)', opacity: 1 }],
    { duration: 170, easing: 'cubic-bezier(.2,1.5,.4,1)' });
  S.spawnAt = S.clock;
}

/* ------------------------------------------------------------------ answering */
function answer(i) {
  if (S.mode !== 'playing' || S.paused || S.lock > 0 || !S.current || i >= S.active) return;
  // Only a repeat tap on the same bin within 120 ms (a double-tap) is dropped, so it can't hit the next card by accident.
  if (i === S.lastBin && S.clock - S.lastAt < 0.12) return;
  S.lastBin = i; S.lastAt = S.clock;
  const binEl = el.bins.children[i], cur = S.current, ok = i === cur.ci;
  const rect = el.card.getBoundingClientRect(), cx = rect.left + rect.width / 2, cy = rect.top + rect.height * 0.25;
  S.current = null;
  if (ok) {
    const react = S.clock - S.spawnAt, speed = react < 0.8 ? 10 : react < 1.5 ? 5 : react < 2.5 ? 2 : 0;
    const pts = (10 + speed) * multFor(S.streak);
    S.score += pts; S.correct++; S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak);
    S.time = Math.min(MAX_TIME, S.time + RIGHT_BONUS);
    flyCard(binEl, 'good'); Snd.correct(S.streak - 1); popText('+' + pts, 'good', cx, cy);
    if (S.streak % 5 === 0) {
      S.time = Math.min(MAX_TIME, S.time + STREAK_BONUS);
      const t = el.timeTxt.getBoundingClientRect(); popText('+' + STREAK_BONUS + 's', 'gold', t.left + t.width / 2, t.top + t.height);
      Snd.bonus(); toast('🔥 ' + S.streak + ' in a row  ×' + multFor(S.streak));
    }
    el.score.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 180 });
    S.sinceUnlock++;
    const want = 2 + UNLOCKS.filter((t) => S.correct >= t).length;
    if (want > S.active) {
      S.active = want; S.sinceUnlock = 0;
      const nb = addBin(want - 1);
      nb.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,1.6,.4,1)' });
      flash(nb, 'hint'); toast('New category  ' + S.cats[want - 1].emoji + ' ' + S.cats[want - 1].name);
      Snd.unlock(); S.freeze = S.lock = S.spawnIn = 0.75;
      el.card.classList.add('off');
    } else spawn();
  } else {
    S.wrong++; S.streak = 0; S.time -= WRONG_PENALTY; Snd.wrong();
    flash(binEl, 'wrong'); flash(el.bins.children[cur.ci], 'hint'); flyCard(el.bins.children[cur.ci], 'bad');
    const t = el.timeTxt.getBoundingClientRect(); popText('−' + WRONG_PENALTY + 's', 'bad', t.left + t.width / 2, t.top + t.height);
    if (S.time <= 0) { S.time = 0; renderHud(); renderTime(); endRun(); return; }
    spawn();
  }
  renderHud();
}

/* ------------------------------------------------------------------ HUD */
function renderHud() {
  el.score.textContent = S.score.toLocaleString();
  el.streakTxt.textContent = S.streak; el.streakTxt.classList.toggle('on', S.streak >= 3);
  const m = multFor(S.streak); el.mult.textContent = '×' + m; el.mult.classList.toggle('hot', m > 1);
}
function renderTime() {
  el.fill.style.transform = 'scaleX(' + Math.max(0, S.time / MAX_TIME).toFixed(4) + ')';
  el.timeTxt.textContent = fmtTime(S.time);
  const low = S.time < 10; el.timebar.classList.toggle('low', low); el.timeTxt.classList.toggle('low', low);
}

/* ------------------------------------------------------------------ end of run */
function endRun() {
  if (S.mode === 'ending' || S.mode === 'over') return;
  S.mode = 'ending'; S.delay = 0.8; S.current = null; el.card.classList.add('off');
  Snd.over();
  const d = Save.data; S.isBest = S.score > d.best;
  d.plays++; d.correct += S.correct; d.bestStreak = Math.max(d.bestStreak, S.bestStreak);
  if (S.isBest) d.best = S.score;
  const sc = Math.floor(S.score), saved = Save.save();
  // Only submit a new personal best, and only once the save holding it has succeeded,
  // so the best score sent always matches the best score in the cloud save.
  if (IN_YT && S.isBest && sc > 0) saved.then((ok) => { if (ok) sdk(() => yt.engagement.sendScore({ value: sc }).catch(() => {})); });
}
function showOver() {
  S.mode = 'over'; S.shown = 0;
  const total = S.correct + S.wrong;
  el.ovScore.textContent = '0'; el.ovBest.textContent = Save.data.best.toLocaleString();
  el.stCorrect.textContent = S.correct; el.stAcc.textContent = total ? Math.round(S.correct / total * 100) + '%' : '–';
  el.stStreak.textContent = S.bestStreak;
  el.ovNew.classList.toggle('hidden', !S.isBest || S.score === 0);
  el.ovCats.innerHTML = '';
  S.cats.slice(0, S.active).forEach((c) => { const s = document.createElement('span'); s.style.setProperty('--h', c.hue); s.style.setProperty('--l', lightFor(c.hue)); s.textContent = c.emoji + ' ' + c.name; el.ovCats.appendChild(s); });
  show('over'); if (S.isBest && S.score > 0) Snd.best();
  el.btnAgain.focus({ preventScroll: true });
}
function toMenu() { S.mode = 'menu'; refreshBest(); show('menu'); el.btnPlay.focus({ preventScroll: true }); }

/* ------------------------------------------------------------------ main loop */
let rafId = 0, last = 0;
function frame(ts) {
  if (S.paused) return;
  rafId = requestAnimationFrame(frame);
  if (!last) last = ts;
  const dt = Math.min(0.1, (ts - last) / 1000); last = ts;
  S.clock += dt;

  if (S.mode === 'countdown') {
    S.cd -= dt;
    const n = S.cd > 1.15 ? 3 : S.cd > 0.6 ? 2 : S.cd > 0 ? 1 : 0;
    if (n !== S.cdShown) {
      S.cdShown = n; el.cd.textContent = n ? n : 'GO!'; Snd.count(!n);
      el.cd.animate([{ transform: 'scale(1.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .25 }, { transform: 'scale(.9)', opacity: n ? .9 : 0 }], { duration: n ? 550 : 600, easing: 'ease-out', fill: 'forwards' });
      if (!n) { S.mode = 'playing'; spawn(); }
    }
  } else if (S.mode === 'playing') {
    if (S.lock > 0) S.lock -= dt;
    if (S.spawnIn > 0) { S.spawnIn -= dt; if (S.spawnIn <= 0) spawn(); }
    if (S.freeze > 0) S.freeze -= dt;
    else {
      S.time -= dt * (1 + Math.min(1.5, S.correct / 50));      // pace quickens as you get better
      if (S.time > 0 && S.time < 5) { const sec = Math.ceil(S.time); if (sec !== S.lastTickSec) { S.lastTickSec = sec; Snd.tick(); } }
    }
    if (S.time <= 0) { S.time = 0; renderTime(); endRun(); } else renderTime();
  } else if (S.mode === 'ending') {
    S.delay -= dt; if (S.delay <= 0) showOver();
  } else if (S.mode === 'over') {
    if (S.shown < S.score) { S.shown = Math.min(S.score, S.shown + Math.max(1, S.score * dt / 0.9)); el.ovScore.textContent = Math.floor(S.shown).toLocaleString(); }
  }
}
function startLoop() { cancelAnimationFrame(rafId); last = 0; rafId = requestAnimationFrame(frame); }

/* ------------------------------------------------------------------ pause / resume (YouTube controls these) */
let frozen = [];
function onPause() {
  if (S.paused) return;
  S.paused = true; cancelAnimationFrame(rafId);
  frozen = (document.getAnimations ? document.getAnimations() : []).filter((a) => a.playState === 'running');
  frozen.forEach((a) => { try { a.pause(); } catch (e) {} });
  Snd.suspend(); el.pause.classList.remove('hidden');
  Save.save();                                   // save progress on pause
}
function onResume() {
  if (!S.paused) return;
  S.paused = false; el.pause.classList.add('hidden');
  frozen.forEach((a) => { try { if (a.playState === 'paused') a.play(); } catch (e) {} }); frozen = [];
  Snd.resume(); startLoop();
}

/* ------------------------------------------------------------------ input */
el.bins.addEventListener('pointerdown', (e) => { const b = e.target.closest('.bin'); if (b) { e.preventDefault(); answer(+b.dataset.i); } });
el.bins.addEventListener('click', (e) => { const b = e.target.closest('.bin'); if (b && e.detail === 0) answer(+b.dataset.i); });   // keyboard / remote "Enter"
window.addEventListener('keydown', (e) => {
  if (e.repeat || S.paused) return;
  if (S.mode === 'playing') {
    if (e.key >= '1' && e.key <= '4') { answer(+e.key - 1); return; }
    const dir = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (dir) {                                   // arrows / D-pad move focus, Enter or Space picks the focused bin
      const bs = Array.prototype.slice.call(el.bins.children);
      let i = bs.indexOf(document.activeElement);
      i = i < 0 ? (dir > 0 ? 0 : bs.length - 1) : (i + dir + bs.length) % bs.length;
      bs[i].focus({ preventScroll: true }); e.preventDefault();
    }
  } else if (e.key === 'Escape' && S.mode === 'over') toMenu();     // Esc closes the results panel (never preventDefault'd)
});
const guard = (fn) => () => { if (!S.paused) { Snd.unlock(); fn(); } };
el.btnPlay.addEventListener('click', guard(startRun));
el.btnAgain.addEventListener('click', guard(startRun));
el.btnMenu.addEventListener('click', guard(toMenu));
document.addEventListener('pointerdown', () => Snd.unlock(), { passive: true });
document.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('resize', fit);
window.addEventListener('error', () => sdk(() => yt.health.logError()));

/* ------------------------------------------------------------------ boot */
function buildFloaters() {
  const emo = ['🍎', '🐘', '🚗', '⚽', '🌳', '🪐', '🍰', '🦋', '👕', '📱', '🐠', '🔧'];
  emo.forEach((e, i) => {
    const s = document.createElement('span'); s.className = 'floater'; s.textContent = e;
    s.style.setProperty('--x', (4 + i * 8.2) + '%'); s.style.setProperty('--d', rand(16, 28).toFixed(1) + 's');
    s.style.setProperty('--dl', '-' + rand(0, 24).toFixed(1) + 's'); s.style.setProperty('--r', rand(-40, 40).toFixed(0) + 'deg');
    el.floaters.appendChild(s);
  });
}
const timeout = (ms) => new Promise((r) => setTimeout(r, ms));

async function boot() {
  fit(); buildFloaters(); startLoop();
  if (yt && yt.system) {
    sdk(() => yt.system.onPause(onPause)); sdk(() => yt.system.onResume(onResume));
    sdk(() => { Snd.on = yt.system.isAudioEnabled(); });
    sdk(() => yt.system.onAudioEnabledChange((v) => Snd.setEnabled(v)));
  }
  // The splash is already on screen: tell YouTube frames are showing.
  const firstFrame = new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => { sdk(() => yt.game.firstFrameReady()); res(); })));
  await Promise.race([Save.load(), timeout(3500)]);
  await firstFrame;                               // firstFrameReady must always precede gameReady
  S.mode = 'menu'; refreshBest(); show('menu'); el.splash.classList.add('hidden');
  sdk(() => yt.game.gameReady());                 // menu is interactive now
}
boot();
})();
