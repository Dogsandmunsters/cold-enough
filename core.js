/* The frame loop, input, scenes, small ink widgets, saving. Everything is drawn on two stacked canvases:
   #gl (WebGL: the glass and the stars) and #ink (2D: pen lines and lettering). */
const INK = '#17112b', RED = '#d0005e', GREEN = '#00845a', BLUE = '#1b37d2', GREY = '#8b8798', PALE = '#cfccd8';
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) }, ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const gauss = r => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * r()) };
const $ = s => document.querySelector(s);

const App = {
  W: 0, H: 0, D: 1, z: 1, t: 0, dt: 0, n: 0, scenes: {}, scene: null, name: '', from: null, trans: 1,
  m: { x: -999, y: -999, dx: 0, dy: 0, down: false, hit: false, rel: false, click: false, wheel: 0, moved: 0, shift: false, button: 0 }, keys: {}, pressed: [], grab: null, cursor: 'default', busy: false, hud: true
};

/* ---------- saving ---------- */
const Save = {
  key: 'cold-enough-1', d: { words: {}, seen: [], guards: {}, tunes: [], said: {}, universes: [], opts: { sound: 1 } },
  load() { try { const s = JSON.parse(localStorage.getItem(this.key)); if (s && s.words) this.d = Object.assign(this.d, s) } catch (e) { } },
  put() { clearTimeout(this.q); this.q = setTimeout(() => { try { localStorage.setItem(this.key, JSON.stringify(this.d)) } catch (e) { } }, 300) },
  wipe() { try { localStorage.removeItem(this.key) } catch (e) { } location.reload() }
};
const known = w => !!Save.d.words[w], guard = g => !!Save.d.guards[g];

/* ---------- input ---------- */
(() => {
  const m = App.m, el = () => $('#ink');
  const at = e => { const x = e.clientX / App.z, y = e.clientY / App.z; m.dx += x - m.x; m.dy += y - m.y; if (m.down) m.moved += Math.abs(x - m.x) + Math.abs(y - m.y); m.x = x; m.y = y; m.shift = e.shiftKey };
  addEventListener('pointermove', at);
  addEventListener('pointerdown', e => { if (e.target !== el()) return; m.x = e.clientX / App.z; m.y = e.clientY / App.z; m.dx = m.dy = 0; m.moved = 0; m.down = m.hit = true; m.button = e.button; m.t0 = performance.now(); Snd.wake(); el().setPointerCapture?.(e.pointerId) });
  addEventListener('pointerup', e => { if (!m.down) return; at(e); m.down = false; m.rel = true; m.click = m.moved < 7 });
  addEventListener('pointercancel', () => { m.down = false; m.rel = true });
  addEventListener('wheel', e => { m.wheel += clamp(e.deltaY * (e.deltaMode ? 30 : 1), -240, 240); m.shift = e.shiftKey; if (e.shiftKey && !e.deltaY) m.wheel += e.deltaX; if (e.target === el()) e.preventDefault() }, { passive: false });
  addEventListener('contextmenu', e => { if (e.target === el()) e.preventDefault() });
  addEventListener('keydown', e => { if (e.target.closest?.('dialog')) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (!App.keys[k]) App.pressed.push(k); App.keys[k] = true; Snd.wake(); if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab'].includes(e.key)) e.preventDefault() });
  addEventListener('keyup', e => { App.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false });
  addEventListener('blur', () => { App.keys = {}; m.down = false; App.grab = null });
})();
const pressed = k => App.pressed.includes(k);

/* ---------- immediate-mode widgets ---------- */
const over = (x, y, w, h) => { const m = App.m; return !App.shut && m.x >= x && m.x <= x + w && m.y >= y && m.y <= y + h };
const Ui = {
  /* a clickable region: true on click */
  hot(id, x, y, w, h) { const o = over(x, y, w, h) && (!App.grab || App.grab === id); if (o) App.cursor = 'pointer'; if (o && App.m.hit) { App.grab = id; App.m.hit = false } this.o = o; if (App.grab === id && App.m.rel) { const c = o && App.m.click; App.grab = null; if (c) { Snd.tick(); App.m.click = false; return true } } return false },
  btn(c, label, x, y, size = 15, o = {}) {
    const f = o.font || 'firm', w = Pen.width(label, size, f), x0 = x - w * (o.align || 0), hit = this.hit(label + (o.id || ''), x0 - 10, y - size - 11, w + 20, size + 24, o.off);
    const col = o.off ? PALE : this.o ? RED : o.color || INK; Pen.text(c, label, x0, y, size, { font: f, color: col });
    c.strokeStyle = col; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x0, y + 9); c.lineTo(x0 + w, y + 9); if (o.key && !o.off) { } c.stroke(); this.w = w; return hit || (o.key && !o.off && pressed(o.key));
  },
  hit(id, x, y, w, h, off) { if (off) { this.o = false; return false } return this.hot(id, x, y, w, h) },
  /* a ruled scale. v in 0..1. ticks: [[v,label],...] . returns new v */
  rule(c, id, x, y, w, v, o = {}) {
    const m = App.m, col = o.color || INK, on = over(x - 16, y - 30, w + 32, 52) && (!App.grab || App.grab === id); if (on || App.grab === id) App.cursor = 'ew-resize';
    if (on && m.hit) { App.grab = id; m.hit = false } if (App.grab === id) { const f = m.shift ? .1 : 1; if (f === 1) v = clamp((m.x - x) / w); else v = clamp(v + m.dx / w * f); if (m.rel) App.grab = null }
    if (on && m.wheel) { v = clamp(v - m.wheel * (m.shift ? .00002 : .0002)); m.wheel = 0 }
    c.strokeStyle = col; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); const n = o.n || 40; for (let i = 0; i <= n; i++) { const X = x + w * i / n; c.moveTo(X, y); c.lineTo(X, y + (i % (o.major || 5) ? 5 : 10)) } c.stroke();
    if (o.ticks) for (const [tv, l, hi] of o.ticks) { Pen.text(c, l, x + w * tv, y + 27, o.ts || 9, { align: .5, color: hi || (o.dim ? GREY : col) }) }
    const X = x + w * v, hot = App.grab === id || on; c.fillStyle = hot ? RED : col; c.beginPath(); c.moveTo(X, y - 2); c.lineTo(X - 7, y - 20); c.lineTo(X + 7, y - 20); c.closePath(); c.fill();
    this.held = App.grab === id; return v;
  }
};

/* ---------- pen shapes ---------- */
const Dr = {
  line(c, pts, col = INK, w = 1.4, close) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); c.stroke() },
  circ(c, x, y, r, col = INK, w = 1.4, fill) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); if (fill) { c.fillStyle = fill; c.fill() } if (w) { c.strokeStyle = col; c.lineWidth = w; c.stroke() } },
  dot(c, x, y, r, col = INK) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill() },
  hatch(c, x, y, w, h, gap = 6, col = INK, lw = .8) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = -h; i < w; i += gap) { c.moveTo(x + i, y + h); c.lineTo(x + i + h, y) } c.stroke(); c.restore() },
  arrow(c, x0, y0, x1, y1, col = INK, w = 1.4, s = 8) { const a = Math.atan2(y1 - y0, x1 - x0); this.line(c, [[x0, y0], [x1, y1]], col, w); this.line(c, [[x1 - s * Math.cos(a - .45), y1 - s * Math.sin(a - .45)], [x1, y1], [x1 - s * Math.cos(a + .45), y1 - s * Math.sin(a + .45)]], col, w) }
};

/* ---------- the voice: one line at a time, written above the sentence ---------- */
const Say = {
  q: [], cur: null,
  add(...L) { for (const s of L) this.q.push(typeof s === 'string' ? { s } : s) },
  once(k, ...L) { if (Save.d.said[k]) return false; Save.d.said[k] = 1; Save.put(); this.add(...L.map(s => ({ s, k }))); return true },
  leave() { this.q = this.q.filter(o => { if (o.k) delete Save.d.said[o.k]; return !o.k }) },
  now(...L) { this.q = []; if (this.cur) this.cur.end = Math.min(this.cur.end, App.t + .4); this.add(...L) },
  clear() { this.q = []; this.cur = null },
  get quiet() { return !this.cur && !this.q.length },
  draw(c) {
    if (!this.cur && this.q.length) { const o = this.q.shift(); if (o.run) o.run(); if (!o.s) return; const len = Pen.length(o.s, o.font || 'roman'); o.t0 = App.t; o.dur = len / 900 + .25; o.end = App.t + o.dur + (o.hold || 1.5 + o.s.length * .045); this.cur = o; Snd.scratch(o.dur) }
    const o = this.cur; if (!o) return; const p = (App.t - o.t0) / o.dur, out = clamp((o.end - App.t) / .5); if (App.t > o.end) { this.cur = null; return }
    let size = App.H < 720 ? 14 : 16; const max = App.W - 90; { const w0 = Pen.width(o.s, size, o.font || 'roman'); if (w0 > max) size = Math.max(11.5, size * max / w0) } const y = App.H - (App.H < 720 ? 104 : 122), L = Pen.wrap(o.s, max, size, o.font || 'roman'), lh = size * 2.05; let tot = 0; const ls = L.map(l => { const n = Pen.length(l, o.font || 'roman'); tot += n; return n }); let left = p * tot;
    const w = Math.max(...L.map(l => Pen.width(l, size, o.font || 'roman'))); c.save(); c.globalAlpha = .9 * out; c.fillStyle = App.dark ? '#000' : '#fff'; c.fillRect(App.W / 2 - w / 2 - 16, y - (L.length - 1) * lh - size - 12, w + 32, L.length * lh + 6); c.restore();
    L.forEach((l, i) => { if (left > 0) Pen.text(c, l, App.W / 2 - Pen.width(l, size, o.font || 'roman') / 2, y - (L.length - 1 - i) * lh, size, { font: o.font || 'roman', p: Math.min(1, left / ls[i]), a: out, color: o.color || (App.dark ? '#fff' : INK) }); left -= ls[i] });
  }
};

/* ---------- things noticed ---------- */
const Notice = {
  card: null, q: [],
  see(id) { if (Save.d.seen.includes(id) || !NOTES[id]) return false; Save.d.seen.push(id); Save.put(); this.q.push(id); return true },
  has: id => Save.d.seen.includes(id),
  draw(c) {
    this.under = false; const hush = App.name === 'sky' && ['hearth', 'sun'].includes(App.scene.sel?.type); if (hush) { if (this.card) { this.q.unshift(this.card.id); this.card = null } return } if (!this.card && this.q.length) { const id = this.q.shift(), n = NOTES[id]; this.card = { id, t0: App.t, n, dur: 1.6, end: App.t + 6 + n[1].length * .055 }; Snd.bell(); }
    const k = this.card; if (!k) return; const left = App.name !== 'sky', W = left ? 226 : Math.min(330, App.W * .3), size = left ? 10.5 : 11.5, lh = size * 2.05, L = Pen.wrap(k.n[1], W, size, 'plain'), TL = Pen.wrap(k.n[0], W, 15, 'bold'), h = 38 + TL.length * 24 + L.length * lh, x = left ? 56 : App.W - W - 52, a = ease(clamp((App.t - k.t0) / .5)) * clamp((k.end - App.t) / .5), y = (left ? 128 : App.scene.sel && !App.scene.fig ? App.floor - h - 2 : 84) + (1 - a) * -20;
    this.under = over(x - 20, y - 20, W + 44, h + 24); if (this.under) k.end = Math.max(k.end, App.t + 1.2); if (App.t > k.end) { this.card = null; return }
    c.save(); c.globalAlpha = a; c.fillStyle = '#fff'; c.fillRect(x - 20, y - 20, W + 44, h + 18); c.strokeStyle = GREEN; c.lineWidth = 1.4; c.strokeRect(x - 20, y - 20, W + 44, h + 18);
    TL.forEach((l, i) => Pen.text(c, l, x, y + 14 + i * 24, 15, { font: 'bold', color: GREEN, p: (App.t - k.t0) / .7 })); L.forEach((l, i) => Pen.text(c, l, x, y + 18 + TL.length * 24 + i * lh, size, { p: clamp((App.t - k.t0 - .5 - i * .16) / .35), color: INK })); c.restore();
    if (Ui.hot('card', x - 20, y - 20, W + 44, h + 18)) k.end = App.t + .4;
  }
};

/* ---------- scenes ---------- */
function go(name, arg) {
  if (App.name === name && arg === undefined || App.trans < 1 || !App.scenes[name]) return; const s = App.scenes[name];
  App.scene?.leave?.(); Say.leave(); App.from = App.name; App.name = name; App.scene = s; App.trans = 0; App.grab = null; App.entered = App.t; Nudge.reset(); Snd.slide(); s.enter?.(arg);
}

/* ---------- hints: three steps, asked for with H ---------- */
const Nudge = {
  n: 0, reset() { this.n = 0 },
  give() { const L = App.scene?.hints?.() || []; if (!L.length) { Say.now('Nothing to add here.'); return } const s = L[Math.min(this.n, L.length - 1)]; this.n++; Say.now({ s, color: BLUE, hold: 4 + s.length * .05 }) }
};

function solve(word, ...lines) { if (known(word)) return; Save.d.words[word] = 1; Save.put(); Snd.solve(); App.flash = { word, t: App.t }; Say.now(...lines) }

const WORDS = [['WHEN', 'when'], ['IT', 0], ['IS', 0], ['COLD', 'cold'], ['ENOUGH', 'enough'], ['LET', 'let'], ['IT', 'it'], ['RAIN', 'rain']];
const ASK = { when: 'When is it?', cold: 'How cold is it?', enough: 'Enough for what?', let: 'Who has to let it?', it: 'What is it?', rain: 'Who wanted rain?' };
function bar() { // where the words of the sentence sit
  const W = App.W, H = App.H, size = H < 720 ? 19 : 24, y = H - 34, gap = size * (W < 1240 ? .8 : 1.05); let tot = 0; const ws = WORDS.map(([w, k]) => { const x = Pen.width(w, size, k ? (known(k) ? 'bold' : 'plain') : 'plain'); tot += x + gap; return x }); tot -= gap; return { size, y, gap, ws, x: Math.max(112, Math.min((W - tot) / 2 - 60, W - (W > 1179 ? 430 : 290) - tot)) }
}
function hud(c) {
  const W = App.W, H = App.H; let { size, y, gap, ws, x } = bar();
  c.save(); c.globalAlpha = .93; c.fillStyle = '#fff'; c.fillRect(0, H - (H < 720 ? 72 : 84), W, 90); c.globalAlpha = 1; c.strokeStyle = PALE; c.lineWidth = 1; c.beginPath(); c.moveTo(0, H - (H < 720 ? 72 : 84) + .5); c.lineTo(W, H - (H < 720 ? 72 : 84) + .5); c.stroke();
  WORDS.forEach(([w, k], i) => {
    const on = k && App.name === k || (k === 'let' && App.name.startsWith('let-')) || (k === 'rain' && App.name.startsWith('rain-')), got = k && known(k);
    if (k && Ui.hot('w' + i, x - gap / 2, y - size - 16, ws[i] + gap, size + 34)) { if (on) go('sky'); else go(k) } const hov = k && Ui.o;
    const fl = App.flash && App.flash.word === k ? clamp((App.t - App.flash.t) / 1.4) : 1;
    Pen.text(c, w, x, y, size, { font: got ? 'bold' : 'plain', color: hov ? RED : got || !k ? (k ? INK : GREY) : INK, p: got ? fl : 1, w: got ? 1.7 : 1.3, a: k ? 1 : .8 });
    if (k === 'it' && App.ready && !on) { const u = (App.t * .8) % 1; c.save(); c.globalAlpha = 1 - u; Dr.circ(c, x + ws[i] / 2, y - size / 2, size * (.8 + u), RED, 2); c.restore() }
    if (on) { c.fillStyle = RED; c.fillRect(x, y + 12, ws[i], 2.5) }
    if (k === 'let' && !got) for (let j = 0; j < 6; j++) Dr.circ(c, x + ws[i] / 2 + (j - 2.5) * 9, y + 19, 2.6, INK, 1, Object.keys(Save.d.guards).length > j ? INK : '#fff');
    if (hov && !on) Pen.text(c, ASK[k], x + ws[i] / 2, y - size - 24 - (H < 720 ? 4 : 10), 13, { align: clamp((x + ws[i] / 2 - 90) / (W - 180)) < .1 ? 0 : .5, color: RED });
    x += ws[i] + gap;
  });
  // left: back to the sky. right: tally, sound, nudge, notes
  if (App.name !== 'sky') { if (Ui.btn(c, 'Sky', 30, y, 14) || pressed('Escape')) (App.scene.back || (() => go('sky')))() } 
  const n = Save.d.seen.length, tx = W - 30; if (Ui.btn(c, 'Notes', tx, y, 13, { align: 1 })) go('notes'); let X = tx - Ui.w - 26; if (Ui.btn(c, Snd.on ? 'Sound on' : 'Sound off', X, y, 13, { align: 1 }) || pressed('m')) Snd.toggle(); X -= Ui.w + 26; if (W > 1179) { if (Ui.btn(c, 'Nudge me', X, y, 13, { align: 1 }) || pressed('h')) Nudge.give() } else if (pressed('h')) Nudge.give();
  // five-bar gates for things noticed
  if (n && App.name !== 'sky' && App.name !== 'notes') { const t = n + ' noticed'; if (Ui.hot('tally', tx - 70, y - 46, 76, 22)) go('notes', 'seen'); Pen.text(c, t, tx, y - 29, 10, { align: 1, color: Ui.o ? RED : GREEN }) }
  if (n && App.name === 'sky') { let gx = W - 34, gy = 26; c.strokeStyle = GREEN; c.lineWidth = 1.6; c.lineCap = 'round'; const groups = Math.ceil(n / 5); for (let g = 0; g < groups; g++) { const k = Math.min(5, n - g * 5), x0 = gx - (groups - g) * 30; c.beginPath(); for (let i = 0; i < Math.min(4, k); i++) { c.moveTo(x0 + i * 5.5, gy); c.lineTo(x0 + i * 5.5 + 1, gy + 16) } if (k === 5) { c.moveTo(x0 - 4, gy + 13); c.lineTo(x0 + 21, gy + 3) } c.stroke() } if (Ui.hot('tally', W - 40 - groups * 30, 14, groups * 30 + 20, 40)) go('notes', 'seen'); if (Ui.o) Pen.text(c, n + (n === 1 ? ' thing' : ' things') + ' noticed, of ' + Object.keys(NOTES).length, W - 34, 62, 11, { align: 1, color: GREEN }) }
  c.restore();
}

/* a bench heading */
function head(c, word, ask) { const s = App.H < 720 ? 24 : 32; Pen.text(c, word, 36, 30 + s, s, { font: 'bold', p: (App.t - App.entered) / .9 }); if (ask) Pen.text(c, ask, 38, 30 + s + 32, 13.5, { font: 'plain', color: GREY, p: (App.t - App.entered - .3) / .8 }) }

/* ---------- loop ---------- */
/* the page is laid out for roughly 1180 to 1500 by 660 to 880, and enlarged or reduced to suit the window: App.z */
function size() {
  const w = innerWidth, h = innerHeight, up = Math.min(w / 1500, h / 880), z = App.z = up > 1 ? Math.min(up, 2.2) : Math.min(1, w / 1180, h / 660); let D = Math.min(devicePixelRatio || 1, 2); while (w * h * D * D > 5.2e6 && D > .8) D -= .1; D *= App.q || 1;
  App.W = w / z; App.H = h / z; App.floor = App.H - (App.H < 720 ? 122 : 150); App.D = D * z; for (const id of ['#gl', '#ink']) { const e = $(id); e.width = Math.round(w * D); e.height = Math.round(h * D) } Gl.size?.()
}
function frame(now) {
  requestAnimationFrame(frame); if (App.hold) return; step(Math.min(.05, (now - (App.last || now)) / 1000), now)
}
function step(dt, now) {
  App.last = now; App.dt = dt; App.t += dt; App.n++; App.cursor = 'default'; App.busy = false; App.shut = App.trans < 1 || App.locked;
  const c = $('#ink').getContext('2d'), m = App.m; c.setTransform(App.D, 0, 0, App.D, 0, 0); c.clearRect(0, 0, App.W, App.H); c.globalAlpha = 1; c.lineCap = c.lineJoin = 'round';
  if (App.trans < 1) App.trans = Math.min(1, App.trans + dt / .55); const k = App.trans < 1 ? (1 - ease(App.trans)) : 0;
  // the sentence and the tally sit above the scene: hide the pointer from the scene while it is over them
  const top = !App.grab && !App.locked && App.hud && (m.y > App.H - (App.H < 720 ? 72 : 84) || Notice.under), sv = { x: m.x, y: m.y, hit: m.hit, wheel: m.wheel, click: m.click }; if (top) { m.x = m.y = -9999; m.hit = false; m.wheel = 0; m.click = false }
  Gl.begin(); c.save(); if (k) c.translate(App.W * k * .9 * (App.name === 'sky' ? -1 : 1), 0); App.slide = k; App.scene.frame(c, dt); c.restore(); App.shut = App.locked; if (top) Object.assign(m, sv);
  if (App.ready = !Save.d.done && WORDS.every(([, k]) => !k || known(k))) if (App.hud && App.trans >= 1 && Say.quiet && App.name !== 'it') Say.once('ready2', 'I know what it means now. All of it.', 'It is cold enough. The machine is under IT.');
  if (App.hud && !App.locked) { hud(c) } Say.draw(c); if (App.hud) Notice.draw(c); App.over?.(c, dt);
  $('#ink').style.cursor = App.cursor; m.dx = m.dy = m.wheel = 0; m.hit = m.rel = m.click = false; if (!m.down) App.grab = null; App.pressed.length = 0; Snd.frame(dt);
  // shed pixels if the machine struggles
  if (App.t > 6 && !App.fixq) { App.slow = (App.slow || .016) * .97 + dt * .03; if (App.slow > .036 && (App.q || 1) > .6) { App.q = (App.q || 1) - .15; App.slow = .018; size() } }
}
