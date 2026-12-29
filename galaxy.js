/* What is out there: the last galaxy, its interesting stars, and how they move. Lengths in thousands of parsecs. */
const SCALE = [261.63, 293.66, 329.63, 392, 440, 523.25], TUNE0 = [3, 2, 3, 3, 2, 3, 3, 2, 4, 3, 3, 2], WORDS12 = ['Rain,', 'rain,', 'go', 'a-', 'way,', 'come', 'a-', 'gain', 'a-', 'no-', 'ther', 'day.'];
const DAY = 86400, YEAR = 3.15576e7;
const Galaxy = (() => {
  const r = rng(20261224), HOME = [-11, 4.5, 7], order = ['spider', 'squirrel', 'octopus', 'swarm', 'dog', 'raven'];
  const CHORD = { spider: [4, 5, 6, 8], squirrel: [3, 4, 5], octopus: [8, 10, 12, 15], swarm: [6, 7, 8, 9, 10], dog: [2, 3, 4], raven: [10, 12, 15], cat: [4, 5, 6, 7] }, BASE = { spider: 62, squirrel: 48, octopus: 90, swarm: 74, dog: 110, raven: 84, cat: 56 };
  /* every star swings in and out on its own tilted rosette */
  const orbit = () => { const u = r() * .93, s = Math.sqrt(u), a = 5.2 * s / (1 - s) + .15; const v = 300, P = TAU * a / (v * 1.0227e-3); return { a: Math.min(a, 58), e: .25 + r() * .7, ph: r() * TAU, w: TAU / P, inc: Math.acos(1 - 2 * r()), node: r() * TAU } };
  const SQ = [1, .72, .84];
  function place(o, t) { const p = o.ph + o.w * t, R = o.a * (1 - o.e * Math.cos(p)), th = o.ph * 7 + p * .62, x = R * Math.cos(th), y = R * Math.sin(th), ci = Math.cos(o.inc), si = Math.sin(o.inc), cn = Math.cos(o.node), sn = Math.sin(o.node); const x1 = x, y1 = y * ci, z1 = y * si; return [(x1 * cn - y1 * sn) * SQ[0], z1 * SQ[1], (x1 * sn + y1 * cn) * SQ[2]] }
  const S = []; const add = o => { o.i = S.length; S.push(o); return o };
  // ---- the six guardians, each a tangle of stars that makes a picture only from HOME
  const cand = []; let guardC = {}; for (const k of order) { let best = null; for (let n = 0; n < 4000; n++) { const u = V.norm([gauss(r), gauss(r) * .8, gauss(r)]), D = 10 + r() * 8, C = V.add(HOME, V.mul(u, D)), R = V.len(C); if (R < 5 || R > 19 || cand.some(q => V.dot(q, u) > .62)) continue; best = { u, D, C }; break } cand.push(best.u); guardC[k] = best }
  function figure(k, C0, u, D, spread) { const B = BEASTS[k], up = [0, 1, 0], x = V.norm(V.cross(u, up)), y = V.cross(x, u), size = D * .36, st = []; B.stars.forEach((s, i) => { const dir = V.norm(V.add(V.mul(u, D), V.add(V.mul(x, (s[0] - 50) / 100 * size), V.mul(y, (50 - s[1]) / 100 * size)))), far = i === B.eye ? 1 : 1 + (r() - .5) * 2 * spread; st.push(V.add(C0, V.mul(dir, D * far))) }); return st }
  const G = {}; for (const k of [...order]) { const q = guardC[k], st = figure(k, HOME, q.u, q.D, .42); G[k] = { k, C: q.C, u: V.mul(q.u, -1), D: q.D, stars: st }; const K = CHORD[k]; G[k].sys = add({ type: 'guard', g: k, pos: st[BEASTS[k].eye], m: .09 + r() * .05, b: K[0], planets: K.map((n, j) => ({ P: BASE[k] * DAY * K[0] / n, r: 1.6 + r() * 2.4, ph: r() * TAU })) }) }
  // ---- the hearth
  const hearth = add({ type: 'hearth', g: 'cat', pos: HOME, m: .1, b: 4, planets: CHORD.cat.map((n, j) => ({ P: BASE.cat * DAY * 4 / n, r: j === 1 ? 3.4 : 1.5 + r(), ph: r() * TAU, earth: j === 1 })) });
  // ---- the observers and their miscopied song
  const tunes = []; const mut = t => { const n = [...t], i = r() * 12 | 0; let v; do v = r() * 6 | 0; while (v === n[i]); n[i] = v; return n }; const grow = (t, par, d) => { const id = tunes.length; tunes.push({ t, par, d }); const kids = [0, 2, 1, 0][d]; if (d < 3) for (let i = 0; i < kids; i++) grow(mut(t), id, d + 1) }; for (let i = 0; i < 6; i++) grow(mut(TUNE0), -1, 1);
  tunes.forEach((q, i) => add({ type: 'watch', orb: orbit(), m: .08 + r() * .09, tune: q.t, par: q.par, n: i, off: r() * 12, planets: Array.from({ length: 1 + (r() * 3 | 0) }, () => ({ P: (9 + r() * 300) * DAY, r: 1.4 + r() * 3, ph: r() * TAU })) }));
  // ---- ordinary stars with ordinary planets
  for (let i = 0; i < 58; i++) { let P = 3 + r() * 20; add({ type: 'plain', orb: orbit(), m: .08 + Math.pow(r(), 2) * .1, planets: Array.from({ length: 1 + (r() * 5 | 0) }, () => { P *= 1.35 + r() * 1.4; return { P: P * DAY, r: 1.2 + r() * 4, ph: r() * TAU } }) }) }
  // a natural near-chord, after TRAPPIST-1
  { let P = 11; add({ type: 'near', orb: orbit(), m: .089, planets: [1, 1.603, 1.672, 1.506, 1.509, 1.342, 1.519].map(q => ({ P: (P *= q) * DAY, r: 2.6 + r(), ph: r() * TAU })) }) }
  for (let i = 0; i < 9; i++) add({ type: 'blue', orb: orbit(), m: .173 + r() * .005, planets: [{ P: (40 + r() * 90) * DAY, r: 3, ph: r() * TAU }] });
  for (let i = 0; i < 12; i++) add({ type: 'ember', orb: orbit(), m: .55 + r() * .2, planets: r() < .5 ? [{ P: (900 + r() * 3000) * DAY, r: 5, ph: 0 }] : [] });
  for (let i = 0; i < 4; i++) add({ type: 'pair', orb: orbit(), m: .6, planets: [], P0: 300 + r() * 500 });
  for (let i = 0; i < 3; i++) add({ type: 'pulsar', orb: orbit(), m: 1.4, planets: [] });
  const thaw = add({ type: 'thaw', orb: orbit(), m: .176, planets: [{ P: 380 * DAY, r: 3.4, ph: 1 }] }), sun = add({ type: 'sun', orb: orbit(), m: .54, planets: [] }), hole = add({ type: 'hole', pos: [0, 0, 0], m: 1.5e8, planets: [] });
  sun.orb.a = 13; sun.orb.e = .3; thaw.orb.a = 19; thaw.orb.e = .15; hearth.keep = 1;
  const lines = order.map(k => G[k]);
  return { S, G, order, HOME, hearth, sun, hole, thaw, tunes, place, orbit, CHORD, SQ, lines, at: (s, t) => s.pos || place(s.orb, t) };
})();
