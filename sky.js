/* The sky: one galaxy, turned in the hand, with an ear for a pointer and a dial for how fast the recording plays. */
App.scenes.sky = (() => {
  let prog, vao, N = 0, soft, NS = 0; const G = Galaxy;
  const cam = { yaw: .7, pit: .32, d: 78, T: [0, 0, 0], g: { yaw: .7, pit: .32, d: 62, T: [0, 0, 0] } }, S = { tempo: 0, Tw: 0, cam, sel: null, fig: null, ring: 0, sung: 0, vp: null, eye: null, heard: {} };
  const LOG = 17.2, names = [[0, 'one second'], [3.556, 'an hour'], [4.937, 'a day'], [7.499, 'a year'], [9.499, 'a century'], [10.5, '1,000 years'], [13.5, 'a million'], [16.5, 'a billion']];
  function build() {
    const g = Gl.g, r = rng(99), A = [], B = [], C = [], put = (o, T, s, a) => { A.push(o.a, o.e, o.ph, o.w); B.push(o.inc, o.node); const k = Cos.ink(T); C.push(k[0] / 255, k[1] / 255, k[2] / 255, s * (a || 1)) };
    for (let i = 0; i < 76000; i++) { const m = .08 + Math.pow(r(), 2.2) * .102, st = Cos.star(m, 1 + r() * 9, Cos.NOW), u = r(); if (u < .985) put(G.orbit(), st.k === 3 ? st.T : 2500 + (m - .08) * 5200, .55 + m * 3.6 + (st.k === 3 ? 1.5 : 0) + (r() < .02 ? .8 : 0)); else put(G.orbit(), 9000, 1.7) }
    for (let c = 0; c < 26; c++) { const o = G.orbit(); o.a = 9 + r() * 26; o.e *= .6; for (let i = 0; i < 170; i++) { const q = { ...o }, z = .012 * Math.abs(gauss(r)) + .002; q.a *= 1 + gauss(r) * z; q.inc += gauss(r) * z; q.node += gauss(r) * z; q.ph += gauss(r) * z * .14; put(q, 2700, .8) } }
    N = A.length / 4;
    vao = Gl.vao([[0, new Float32Array(A), 4], [1, new Float32Array(B), 2], [2, new Float32Array(C), 4]]);
    prog = Gl.prog(`layout(location=0) in vec4 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;uniform mat4 M;uniform float t,S,blur,W;out vec4 v;
      void main(){float p=a.z+a.w*t,R=a.x*(1.-a.y*cos(p)),h=a.z*7.+p*.62;vec2 q=R*vec2(cos(h),sin(h));float ci=cos(b.x),si=sin(b.x),cn=cos(b.y),sn=sin(b.y);vec3 w=vec3((q.x*cn-q.y*ci*sn),q.y*si*.72,(q.x*sn+q.y*ci*cn)*.84);
      gl_Position=M*vec4(w,1);float s=c.w*S/pow(max(gl_Position.w,.05),.42);float z=clamp(s,1.15,22.*W);gl_PointSize=z+1.;v=vec4(c.rgb,min(1.,s*s/(z*z))*blur);}`,
      `in vec4 v;void main(){vec2 d=gl_PointCoord-.5;float a=smoothstep(.5,.28,length(d))*v.a;o=vec4(mix(vec3(1),v.rgb,a*.86),1);}`);
    // unresolved light: a few hundred broad, faint smears toward the middle
    const X = [], Y = [], Z = []; for (let i = 0; i < 520; i++) { const o = G.orbit(); if (o.a > 16) { i--; continue } X.push(o.a * .7, o.e * .7, o.ph, o.w); Y.push(o.inc, o.node); Z.push(.34, .42, .56, 60 + 120 * r()) } NS = X.length / 4; soft = Gl.vao([[0, new Float32Array(X), 4], [1, new Float32Array(Y), 2], [2, new Float32Array(Z), 4]]);
    S.softp = Gl.prog(`layout(location=0) in vec4 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;uniform mat4 M;uniform float t,S;out vec4 v;void main(){float p=a.z+a.w*t,R=a.x*(1.-a.y*cos(p)),h=a.z*7.+p*.62;vec2 q=R*vec2(cos(h),sin(h));float ci=cos(b.x),si=sin(b.x),cn=cos(b.y),sn=sin(b.y);vec3 w=vec3((q.x*cn-q.y*ci*sn),q.y*si*.72,(q.x*sn+q.y*ci*cn)*.84);gl_Position=M*vec4(w,1);float z=c.w*S*7./max(gl_Position.w,2.);gl_PointSize=min(z,600.);v=vec4(c.rgb,.05);}`, `in vec4 v;void main(){float l=length(gl_PointCoord-.5)*2.;float a=exp(-l*l*5.)*v.a*(1.-smoothstep(.8,1.,l));o=vec4(1.-(1.-v.rgb)*a,1);}`);
  }
  const proj = p => { const m = S.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w < .02) return null; return [(((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w) * .5 + .5) * App.W, (.5 - ((m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w) * .5) * App.H, w] };
  const dirOf = (yaw, pit) => [Math.cos(pit) * Math.sin(yaw), Math.sin(pit), Math.cos(pit) * Math.cos(yaw)], angOf = u => ({ yaw: Math.atan2(u[0], u[2]), pit: Math.asin(clamp(u[1], -1, 1)) });
  const near = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d };
  function select(s) {
    const g = cam.g; S.sel = s; S.fig = null; App.selT = App.t;
    if (!s) { g.T = [0, 0, 0]; g.d = 62; return }
    if (s.type === 'guard' && !guard(s.g)) { const q = G.G[s.g]; S.fig = q; g.T = q.C; g.d = q.D; const a = angOf(q.u); if (Math.abs(near(cam.yaw, a.yaw) - cam.yaw) < .9) g.yaw = near(cam.yaw, a.yaw) + 1.5; Say.once('fig', 'These stars hold still while the others swarm.', 'Joined up they make a tangle. From here, anyway.'); return }
    g.d = .2;
  }
  const readout = () => { const e = S.tempo; for (const [lim, u, n] of [[1.78, 1, 'second'], [3.556, 60, 'minute'], [4.937, 3600, 'hour'], [7.499, DAY, 'day'], [99, YEAR, 'year']]) if (e < lim) { let v = Math.pow(10, e) / u; v = +v.toPrecision(v < 10 ? 2 : 2); const big = v >= 1e9 ? +(v / 1e9).toPrecision(2) + ' billion' : v >= 1e6 ? +(v / 1e6).toPrecision(2) + ' million' : Math.round(v).toLocaleString('en-GB'); const s = v < 10 && v % 1 ? '' + v : big; return s + ' ' + n + (s === '1' ? '' : 's') } };
  function tempoScale(c) {
    const x = 44, y0 = 156, y1 = App.H - (App.H < 720 ? 150 : 172), h = y1 - y0, m = App.m, Y = e => y1 - h * e / LOG; let v = S.tempo / LOG; const on = over(x - 34, y0 - 24, 150, h + 48) && (!App.grab || App.grab === 'tempo');
    if (on || App.grab === 'tempo') App.cursor = 'ns-resize'; if (on && m.hit) { App.grab = 'tempo'; m.hit = false } if (App.grab === 'tempo') { v = clamp((y1 - m.y) / h); if (m.rel) App.grab = null; S.touched = 1 } if (on && m.wheel) { v = clamp(v - m.wheel * .00022); m.wheel = 0; S.touched = 1 }
    const kd = (App.keys.ArrowUp || App.keys.w ? 1 : 0) - (App.keys.ArrowDown || App.keys.s ? 1 : 0); if (kd) { v = clamp(v + kd * App.dt * .16); S.touched = 1 } S.tempo = v * LOG;
    const wash = c.createLinearGradient(0, 0, 200, 0); wash.addColorStop(0, 'rgba(255,255,255,.95)'); wash.addColorStop(.62, 'rgba(255,255,255,.86)'); wash.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = wash; c.fillRect(0, y0 - 24, 200, h + 48); c.fillStyle = 'rgba(255,255,255,.82)'; c.fillRect(24, 40, Math.max(270, Pen.width(readout(), 23, 'roman') + 20), 76);
    c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); for (let e = 0; e <= 17; e += .5) { c.moveTo(x, Y(e)); c.lineTo(x + (e % 1 ? 5 : 10), Y(e)) } c.stroke();
    for (const [e, n] of names) Pen.text(c, n, x + 18, Y(e) + 4, 9.5, { color: Math.abs(e - S.tempo) < .45 ? RED : GREY });
    const yy = Y(S.tempo); c.fillStyle = on || App.grab === 'tempo' ? RED : INK; c.beginPath(); c.moveTo(x - 2, yy); c.lineTo(x - 21, yy - 8); c.lineTo(x - 21, yy + 8); c.closePath(); c.fill();
    if (!S.touched && App.t - App.entered > 2 && !App.locked) { const u = (App.t % 1.8) / 1.8; Dr.arrow(c, x - 12, yy - 16 - u * 20, x - 12, yy - 46 - u * 20, RED, 1.6) }
    Pen.text(c, 'One second here plays back', 34, 60, 12, { color: GREY }); Pen.text(c, readout(), 34, 98, 23, { font: 'roman' });
  }
  /* the ear: everything near the pointer, heard at its true speeded-up pitch */
  function listen(c, list) {
    const m = App.m, tau = Math.pow(10, S.tempo), R0 = 58, V = []; let best = null, bd = 90; if (m.x < 150 && m.y > 130 || App.locked) { Snd.air(120, 0); return null }
    for (const s of list) { if (!s.p) continue; const d = Math.hypot(s.p[0] - m.x, s.p[1] - m.y); if (d < bd) { bd = d; best = s } if (d < 130 && !s.mute) for (let i = 0; i < s.planets.length; i++) { const f = tau / s.planets[i].P, k = Math.pow(1 - d / 130, 2.2); if (f > 24 && f < 5200) V.push({ id: s.i * 10 + i, f, g: .085 * k * Math.min(1, 260 / f + .2) / Math.sqrt(s.planets.length), pan: (s.p[0] - m.x) / 130, d }) } }
    if (best?.type === 'pair') { const f = tau / best.P0; if (f > 24 && f < 5200) V.push({ id: 9000 + best.i, f: f * (1 + .5 * ((S.Tw / best.P0 / 900) % 1)), g: .05, d: 0 }) }
    V.sort((a, b) => a.d - b.d); Snd.voices(V.slice(0, 24)); Snd.air(140 + 90 * S.tempo, .004 + .0012 * S.tempo);
    // the ring: its outline is the sum of the orbits, closing on itself only if they are in tune
    const s = bd < 46 ? best : null; c.save(); c.lineWidth = 1.2; const col = s ? RED : GREY; c.strokeStyle = col; c.beginPath();
    if (s && s.planets.length && tau / s.planets[s.planets.length - 1].P > .8) { const P0 = Math.max(...s.planets.map(p => p.P)), b = s.b || 3, turns = s.b ? 1 : 5; for (let i = 0; i <= 150 * turns; i++) { const h = i / 150 * TAU; let q = 0; s.planets.forEach((p, j) => { q += Math.cos(b * P0 / p.P * h + p.ph * 0 + j) }); const rr = R0 + q * 17 / Math.sqrt(s.planets.length), x = m.x + Math.cos(h + App.t * .1) * rr, y = m.y + Math.sin(h + App.t * .1) * rr; i ? c.lineTo(x, y) : c.moveTo(x, y) } c.globalAlpha = s.b ? 1 : .55; if (s.b) c.lineWidth = 1.7 } else c.arc(m.x, m.y, R0, 0, TAU); c.stroke(); c.restore(); if (s && App.cursor === 'default') App.cursor = 'pointer';
    return s;
  }
  function songs(c, list, focus) { // the observers sing at about a thousand years a note
    const tau = Math.pow(10, S.tempo), rate = tau / (1000 * YEAR), W = Save.d.tunes; if (rate < .5 || rate > 30) return; const nt = S.Tw / (1000 * YEAR);
    for (const s of list) { if (s.type !== 'watch' || !s.p) continue; const k = Math.floor(nt + s.off), n = ((k % 12) + 12) % 12, u = (nt + s.off) - k, f = SCALE[s.tune[n]]; Dr.circ(c, s.p[0], s.p[1], 5 + u * 13, W.includes(s.n) ? GREEN : BLUE, 1.2 * (1 - u) + .2); const d = Math.hypot(s.p[0] - App.m.x, s.p[1] - App.m.y), here = s === S.sel || d < 60 && s === focus; if (here && s.lastk !== k) { if (rate < 16) Snd.pluck(f, { v: .13, d: Math.min(1.1, 2.2 / rate) }); s.lastk = k; s.hits = (s.hits || 0) + 1; if (s.hits === 13 && !W.includes(s.n)) keep(s) } if (!here) s.hits = 0 }
  }
  function keep(s) { Save.d.tunes.push(s.n); Save.put(); Snd.bell(); if (Save.d.tunes.length === 1) { Notice.see('watch'); Say.now('A song of twelve notes, a thousand years to the note.', 'I have written it down under RAIN.') } else if (Save.d.tunes.length === 2) Say.now('Almost the same song. One note is different.'); else if (Save.d.tunes.length === 5) Notice.see('copy') }
  function system(c, s, a) { // close up on one star
    const X = App.W * .47, Y = App.H * .445, R = Math.min(App.W, App.H) * .285, tau = Math.pow(10, S.tempo), P1 = Math.max(1, ...s.planets.map(p => p.P)); c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(255,255,255,.86)'; c.beginPath(); c.arc(X, Y, R * 1.28, 0, TAU); c.fill(); Dr.circ(c, X, Y, R * 1.28, INK, 1.4); for (let i = 0; i < 72; i++) { const h = i / 72 * TAU, q = R * (i % 6 ? 1.26 : 1.235); Dr.line(c, [[X + Math.cos(h) * R * 1.28, Y + Math.sin(h) * R * 1.28], [X + Math.cos(h) * q, Y + Math.sin(h) * q]], INK, 1) }
    const T = { plain: 2700, near: 2650, watch: 2700, guard: 2600, hearth: 2800, blue: 8200, thaw: 8200, ember: 1250, sun: 1260, pair: 1300, pulsar: 1000, hole: 0 }[s.type], k = Cos.ink(Math.max(2400, T)), col = `rgb(${k.map(Math.round)})`, sr = { ember: 5, sun: 6, pulsar: 2.5, blue: 17, thaw: 16 }[s.type] || 13;
    if (s.type === 'hole') { Bench.hole(c, X, Y, R); } else if (s.type === 'pair') { const h = S.Tw / s.P0 * TAU, q = 16; Dr.dot(c, X + Math.cos(h) * q, Y + Math.sin(h) * q, 5, '#6d6a86'); Dr.dot(c, X - Math.cos(h) * q, Y - Math.sin(h) * q, 5, '#6d6a86') } else { for (let i = 5; i > 0; i--) { c.globalAlpha = a * .09; Dr.dot(c, X, Y, sr + i * i * (T > 2000 ? 1.5 : .2), col) } c.globalAlpha = a; if (T > 2000) Dr.dot(c, X, Y, sr, col); else { Dr.circ(c, X, Y, sr, '#57546f', 1.3, '#d9d6e6') } }
    if (s.type === 'sun') ['swallowed', 'swallowed', 'moved', 'lost', 'lost', 'lost', 'lost', 'lost'].forEach((l, i) => { const q = 30 + (R - 20) * Math.pow((i + 1) / 8, .9); c.setLineDash([2, 7]); Dr.circ(c, X, Y, q, i === 2 ? RED : PALE, i === 2 ? 1.6 : 1.1); c.setLineDash([]); const h = -.5 - i * .36; Pen.text(c, l, X + Math.cos(h) * q, Y + Math.sin(h) * q + 4, i === 2 ? 12 : 9.5, { align: .5, color: i === 2 ? RED : GREY }) });
    s.planets.forEach((p, i) => { const q = 26 + (R - 26) * Math.pow(p.P / P1, .667) * (s.planets.length > 1 ? 1 : .62), f = tau / p.P, h = p.ph + (S.Tw % p.P) / p.P * TAU; c.setLineDash(f > 6 ? [] : [2, 5]); Dr.circ(c, X, Y, q, f > 6 ? INK : GREY, f > 6 ? 1.8 : 1); c.setLineDash([]); if (f < 6) { const px = X + Math.cos(h) * q, py = Y + Math.sin(h) * q; Dr.circ(c, px, py, 2.5 + p.r * 1.3, p.earth ? RED : INK, 1.4, '#fff'); if (p.earth) Pen.text(c, 'Earth', px + 14, py + 4, 10, { color: RED }) } });
    c.restore(); if (a < .9) return; const ax = X + R * 1.28 + 40; c.save(); c.globalAlpha = clamp(App.t - App.selT - .5); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(ax - 22, Y - R * 1.3, App.W - ax + 4, R * 2.6); c.restore(); about(c, s, ax, Y - R * 1.1, X, Y, R);
  }
  function about(c, s, x, y, X, Y, R) {
    const max = App.W - x - 36, p = (App.t - App.selT - .6) / 1.4; if (p < 0) return; const say = (t, o = {}) => { y += Pen.block(c, t, x, y, max, o.s || 12.5, { p, ...o }) + (o.gap ?? 10) }, L = Cos.life(s.m), left = L - Cos.NOW;
    const T = { plain: ['A red dwarf'], near: ['A red dwarf'], watch: ['An observer'], blue: ['A blue dwarf'], thaw: ['A star waking up'], ember: ['An ember'], pair: ['Two embers'], pulsar: ['A silent pulsar'], hole: ['The middle'], sun: ['A small cold star'], guard: [s.g ? BEASTS[s.g].name : ''], hearth: ['The Cat'] }[s.type]; say(T[0], { s: 19, font: 'bold', gap: 6 });
    if (s.type === 'plain' || s.type === 'near' || s.type === 'watch') say(`${s.m.toFixed(2)} of a sun. It was lit soon after the beginning and has ${Cos.years(Math.max(20, left))} to go.`);
    if (s.type === 'plain') { say(s.planets.length + (s.planets.length > 1 ? ' planets.' : ' planet.') + ' Nobody has touched them.'); if (App.t - App.selT > 3) Notice.see('red') }
    if (s.type === 'near') { say('Seven planets, almost in tune. Nature can do this by itself.'); if (App.t - App.selT > 2) Notice.see('near') }
    if (s.type === 'blue') { say('Red dwarfs do not swell up and die. Near the end they turn blue.'); if (App.t - App.selT > 2) Notice.see('blue') }
    if (s.type === 'thaw') { say('It has been red for 1.2 trillion years. Now, near the end, it has turned blue-white and brightened, and its one frozen planet has begun to drip.'); if (Ui.btn(c, 'Go down and look', x, y + 14, 14)) go('thaw'); y += 40 }
    if (s.type === 'ember') { say('What a star like the Sun leaves. It was white-hot once. All it has done since is cool.'); if (App.t - App.selT > 2) Notice.see('ember') }
    if (s.type === 'pair') { say('Circling, losing height, for a trillion years. Play them at about an hour a second and listen.'); if (S.tempo > 3 && S.tempo < 6 && App.t - App.selT > 3) Notice.see('pair') }
    if (s.type === 'pulsar') { say('It used to tick thirty times a second. It ran down more than a trillion years ago.'); if (App.t - App.selT > 2) Notice.see('pulsar') }
    if (s.type === 'hole') { say('150 million suns, in a hole the size of a planetary system. It is a ten-thousand-trillionth of a degree above nothing.'); say('That makes it the warmest dark thing in the sky. The sky is colder.', { color: RED }); if (App.t - App.selT > 3) Notice.see('hole') }
    if (s.type === 'watch') { const got = Save.d.tunes.includes(s.n); say('Something very small has been sitting here for a trillion years, counting planets.'); strip(c, s.tune, x, y + 10, Math.min(max, 300), 64, got ? GREEN : BLUE, ((Math.floor(S.Tw / (1000 * YEAR) + s.off) % 12) + 12) % 12); y += 98; if (!got) say(S.tempo < 9.9 ? 'It is singing, but far too slowly for me. Turn the recording up.' : S.tempo > 12.2 ? 'Too fast. The song is a blur.' : 'Listening...', { color: BLUE }); else say(Save.d.tunes.length + (Save.d.tunes.length === 1 ? ' song' : ' songs') + ' written down.', { color: GREEN }) }
    if (s.type === 'guard') { say('Awake. It has given me its number.'); if (Ui.btn(c, 'Go back to it', x, y + 14, 14)) go('let-' + s.g); y += 40 }
    if (s.type === 'sun') { App.scenes.rain.sunNote(c, x, y, max, p) }
    if (s.type === 'hearth') { App.scenes.rain.hearthNote(c, x, y, max, p) }
  }
  function strip(c, t, x, y, w, h, col = INK, at = -1, o = {}) { const k = w / 12; c.strokeStyle = PALE; c.lineWidth = 1; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x, y + h - i * h / 5); c.lineTo(x + w, y + h - i * h / 5); c.stroke() } t.forEach((n, i) => { const bad = o.diff && o.diff[i]; c.fillStyle = n < 0 ? PALE : bad ? RED : i === at ? RED : col; const Y = n < 0 ? y + h / 2 : y + h - n * h / 5; c.fillRect(x + i * k + 1.5, Y - 3, k - 4, 6) }) }
  S.strip = strip;
  function lines(c) { // sight-lines of the constellations already solved
    const f = Object.keys(Save.d.guards); if (!f.length) return; c.save(); c.setLineDash([7, 6]); for (const k of f) { const q = G.G[k]; if (!q) continue; const a = proj(V.add(q.C, V.mul(q.u, -14))), b = proj(V.add(q.C, V.mul(q.u, q.D + 16))); if (a && b) Dr.line(c, [a, b], RED, 1.2) } c.setLineDash([]); c.restore();
    for (const k of f) { const q = G.G[k], P = q.stars.map(proj); if (P.some(p => !p)) continue; c.save(); c.globalAlpha = .75; for (const [a, b] of BEASTS[k].joins) Dr.line(c, [P[a], P[b]], RED, 1); c.restore() }
    if (f.length > 1) { const p = proj(G.HOME); if (p && !S.sel) { const u = .5 + .5 * Math.sin(App.t * 3); Dr.circ(c, p[0], p[1], 13 + u * 5, RED, 1.8); Pen.text(c, 'The sight-lines cross here', p[0] + 26, p[1] - 14, 11.5, { color: RED }); if (Ui.hot('home', p[0] - 24, p[1] - 24, 48, 48)) select(G.hearth) } }
  }
  function figure(c) { // a guardian not yet recognised: turn the galaxy until the tangle makes a picture
    const q = S.fig, P = q.stars.map(proj), B = BEASTS[q.k]; if (P.some(p => !p)) return; const u = dirOf(cam.yaw, cam.pit), ang = Math.acos(clamp(V.dot(u, q.u), -1, 1)), hit = q.lock || (ang < .13 && !App.m.down);
    c.save(); for (const [a, b] of B.joins) Dr.line(c, [P[a], P[b]], RED, 1.5); P.forEach(p => { Dr.dot(c, p[0], p[1], 3.6, INK); Dr.circ(c, p[0], p[1], 7, INK, .9) }); c.restore();
    const warm = 1 - clamp(ang / 1.6); Snd.voices(q.sys.planets.map((p, i) => ({ id: 'f' + i, f: 110 * G.CHORD[q.k][i] / G.CHORD[q.k][0] * 2, g: .012 + .05 * warm * warm, pan: (i - 1.5) * .3 })));
    if (hit && !q.lock) { q.lock = App.t; const a = angOf(q.u); cam.g.yaw = near(cam.yaw, a.yaw); cam.g.pit = a.pit; cam.g.d = q.D; Snd.solve(); Say.now('There.') }
    if (q.lock) { const e = App.t - q.lock; if (e > .9) { const o = proj(q.C), sz = P0size(q); Beast.draw(c, q.k, o[0], o[1], sz, { p: (e - .9) / 2.2, w: 2, color: INK, shut: 1 }); if (e > 3) { const ny = Math.min(o[1] + sz * .5 + 46, App.floor - 44), nw = Pen.width(B.name, 24, 'bold'); c.fillStyle = 'rgba(255,255,255,.88)'; c.fillRect(App.W / 2 - nw / 2 - 18, ny - 34, nw + 36, 88); Pen.text(c, B.name, App.W / 2, ny, 24, { align: .5, font: 'bold', p: (e - 3) / .8 }); if (e > 3.6 && Ui.btn(c, 'Wake it', App.W / 2, ny + 36, 15, { align: .5 })) { go('let-' + q.k) } } } Notice.see('view') }
    else c.fillStyle = 'rgba(255,255,255,.85)', c.fillRect(App.W / 2 - Pen.width('Turn the galaxy. A constellation is a point of view.', 13) / 2 - 12, 24, (Pen.width('Turn the galaxy. A constellation is a point of view.', 13) + 24) * clamp((App.t - App.selT - 5) / 1.4), 32), Pen.text(c, 'Turn the galaxy. A constellation is a point of view.', App.W / 2, 44, 13, { align: .5, color: RED, p: (App.t - App.selT - 5) / 1.4 });
  }
  const P0size = q => { const f = App.H / 2 / Math.tan(FOV / 2); return .36 * f }; const FOV = .72;
  S.enter = a => { if (a === 'look') { S.sel = null; select(null); if (Object.keys(Save.d.guards).length < 2) Say.now('Somebody drew those constellations from wherever they were standing. I need at least two.') } if (a === 'sung') { S.sung = App.t; S.sel = null; select(null); cam.g.d = 58 } if (a?.sel) select(a.sel); if (S.fig && guard(S.fig.k)) { S.fig.lock = 0; select(null) } };
  S.leave = () => { };
  S.back = null;
  S.frame = (c, dt) => {
    if (!prog) build(); const m = App.m, g = cam.g, tau = Math.pow(10, S.tempo); S.Tw += tau * dt; if (S.Tw > 6e18) S.Tw -= 6e18; const myr = S.Tw / (1e6 * YEAR), free = !App.locked;
    if (S.sel) { const p = G.at(S.sel, myr); if (!S.fig) g.T = p }
    // --- controls; the scale and any label get first refusal
    const drag = App.grab === 'sky'; if (drag) { g.yaw -= m.dx * .0052; g.pit = clamp(g.pit + m.dy * .0052, -1.5, 1.5); cam.yaw -= m.dx * .0052; cam.pit = clamp(cam.pit + m.dy * .0052, -1.5, 1.5); if (m.moved > 6) S.fig && (S.fig.lock = 0); if (m.rel) App.grab = null }
    const kx = (App.keys.ArrowRight || App.keys.d ? 1 : 0) - (App.keys.ArrowLeft || App.keys.a ? 1 : 0); if (kx && free) { g.yaw += kx * dt * .9; if (S.fig) S.fig.lock = 0 }
    const e = 1 - Math.exp(-dt * 4.2); cam.yaw += (g.yaw - cam.yaw) * e * 1.6; cam.pit += (g.pit - cam.pit) * e * 1.6; cam.d *= Math.pow(g.d / cam.d, e); cam.T = V.lerp(cam.T, g.T, S.sel && cam.d < 2 ? 1 - Math.exp(-dt * 14) : e); if (free && !S.touched && !m.down) g.yaw += dt * .012;
    const eye = V.add(cam.T, V.mul(dirOf(cam.yaw, cam.pit), cam.d)); S.eye = eye; const nearZ = Math.max(.01, cam.d * .02); S.vp = M4.mul(M4.persp(FOV, App.W / App.H, nearZ, 600), M4.look(eye, cam.T, [0, 1, 0]));
    const w = Gl.g, M = [...S.vp]; if (App.slide) { M[0] += M[3] * App.slide * -1.8; M[4] += M[7] * App.slide * -1.8; M[8] += M[11] * App.slide * -1.8; M[12] += M[15] * App.slide * -1.8 }
    Gl.multiply(); w.useProgram(S.softp); w.uniformMatrix4fv(S.softp.u.M, false, M); w.uniform1f(S.softp.u.t, myr % 1e6); w.uniform1f(S.softp.u.S, App.D * App.H / 900); w.bindVertexArray(soft); w.drawArrays(w.POINTS, 0, NS);
    w.useProgram(prog); w.uniformMatrix4fv(prog.u.M, false, M); w.uniform1f(prog.u.t, myr % 1e6); w.uniform1f(prog.u.S, App.D * App.H / 900 * 6.2); w.uniform1f(prog.u.W, App.D); w.uniform1f(prog.u.blur, S.reveal ?? 1); w.bindVertexArray(vao); w.drawArrays(w.POINTS, 0, N); w.bindVertexArray(null); Gl.off();
    if (!free) return; const sysA = S.sel && !S.fig ? smooth(1.4, .32, cam.d) : 0; const list = G.S; for (const s of list) { s.p = proj(G.at(s, myr)); if (s.p && (s.p[0] < -50 || s.p[0] > App.W + 50 || s.p[1] < -50 || s.p[1] > App.H)) s.p = null; s.mute = s.type === 'sun' }
    if (sysA < .5) { // marks
      const band = tau / (60 * DAY), showP = band > 8 && band < 4000; if (showP) S.band = (S.band || 0) + dt; for (const s of list) { if (!s.p || s.type === 'sun') continue; const k = s.g && guard(s.g); if (s.type === 'hole') continue; const col = s.type === 'blue' || s.type === 'thaw' ? '#a8400a' : k ? RED : INK; Dr.dot(c, s.p[0], s.p[1], 2.3, col); if (showP && s.planets.length) { const u = .5 + .5 * Math.sin(App.t * 5 + s.i); if (s.type === 'guard' && !k && (Object.keys(Save.d.guards).length || S.band > 50)) { c.strokeStyle = RED; c.lineWidth = 1.3; c.beginPath(); for (let i = 0; i <= 60; i++) { const h = i / 60 * TAU, q = 8.5 + 2.2 * Math.cos(s.b * h); c.lineTo(s.p[0] + Math.cos(h + App.t * .5) * q, s.p[1] + Math.sin(h + App.t * .5) * q) } c.stroke() } else Dr.circ(c, s.p[0], s.p[1], 6.5 + u * 1.5, INK, .9) } } lines(c)
    }
    if (S.fig) { figure(c); if (Ui.btn(c, 'Let it go', App.W - 36, App.H - 122, 13, { align: 1 })) select(null) } else if (sysA > 0) { system(c, S.sel, sysA); songs(c, [S.sel], S.sel); if (tau > 1e8 && S.sel.planets.length) Snd.voices(S.sel.planets.map((p, i) => ({ id: S.sel.i * 10 + i, f: tau / p.P, g: tau / p.P > 24 && tau / p.P < 5200 ? .05 : 0, pan: 0 }))); { const w = Pen.width('Back to the galaxy', 13, 'firm'); c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(App.W * .47 - w / 2 - 14, 6, w + 28, 40) } if (Ui.btn(c, 'Back to the galaxy', App.W * .47, 30, 13, { align: .5 }) || pressed('Escape')) select(null) }
    tempoScale(c);
    if (!S.fig && sysA < .3) {
      const s = listen(c, list); songs(c, list, s); if (s && s.type !== 'sun') { if (Ui.hot('star' + s.i, s.p[0] - 46, s.p[1] - 46, 92, 92)) select(s) }
      if (s && s.b && tau / (60 * DAY) > 24 && tau / (60 * DAY) < 5200) { S.inTune = (S.inTune || 0) + dt; if (S.inTune > .8) Say.once('chord', 'That one is in tune. Perfectly.', 'Planets do not do that by themselves.') } else S.inTune = 0;
      if (S.sung) { const u = App.t - S.sung, p = G.sun.p || proj(G.at(G.sun, myr)); if (u < 6) for (let i = 0; i < 4; i++) { const q = (u - i * .5) * 260; if (q > 0) Dr.circ(c, App.W / 2, App.H * .47, q, BLUE, 1.4 * clamp(1 - q / 1300)) } if (u > 3.4 && p) { if (!S.ans) { S.ans = 1; TUNE0.forEach((n, i) => Snd.pluck(SCALE[n] / 2, { at: i * .24, v: .13, rev: .8 })); Say.now('One star sang it back.') } const k = .5 + .5 * Math.sin(App.t * 5); Dr.circ(c, p[0], p[1], 9 + k * 7, BLUE, 2); if (Ui.hot('sun', p[0] - 26, p[1] - 26, 52, 52)) { select(G.sun) } } }
      { const n = Object.keys(Save.d.words).length + Object.keys(Save.d.guards).length, p = G.thaw.p; if (n > 1) Save.d.drip ||= 1; if (Save.d.drip && p && !Save.d.kept && App.t - App.entered > 3) { Say.once('drip', 'One of the rust-coloured stars has a planet that is dripping.'); const u = (App.t * .7) % 1; Dr.circ(c, p[0], p[1], 5 + u * 13, '#a8400a', 1.5 * (1 - u) + .2); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(p[0] + 11, p[1] - 11, Pen.width('Something is melting', 10.5) + 8, 21); Pen.text(c, 'Something is melting', p[0] + 15, p[1] + 4, 10.5, { color: '#a8400a' }) } }
      if (S.tempo > 14.6 && App.t % 1 < dt) { S.sw = (S.sw || 0) + 1; if (S.sw > 3) Notice.see('swarm') } if (App.t - App.entered > 26 && S.touched) Notice.see('alone');
    }
    if (!S.sel && !App.grab && over(160, 110, App.W, App.H - 200) && m.hit) App.grab = 'sky'; if ((S.fig || S.sel) && !App.grab && m.hit) App.grab = 'sky';
    if (m.wheel) { g.d = clamp(g.d * Math.exp(m.wheel * .0011), S.sel ? .16 : 14, 130); m.wheel = 0; if (S.sel && !S.fig && g.d > 2.4) select(null) }
  };
  S.hints = () => {
    if (S.fig) return ['The lines join the right stars. You are just not standing in the right place.', 'Drag slowly. The chord gets louder as you get warmer.', 'Try looking from the other side.'];
    if (S.tempo < 6) return ['The scale on the left sets how fast the recording plays. Things that repeat become sounds.', 'Try somewhere near a century a second, and move the ear over the stars.'];
    const g = Object.keys(Save.d.guards).length; const out = []; if (g < 6) out.push('Near a century a second, planets hum. Six systems are perfectly in tune: the ring round the pointer closes up into a neat figure.'); if (!known('rain')) out.push('At one to ten thousand years a second, some stars sing. Click one, or hold the ear on it, until I have written the song down.'); out.push('The words along the bottom are places too. WHEN, COLD and ENOUGH can be answered without finding anything out here.'); return out
  };
  return S;
})();
