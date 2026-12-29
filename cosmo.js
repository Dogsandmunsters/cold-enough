/* The real numbers. Times in Gyr since the Big Bang unless a name says otherwise. */
const Cos = (() => {
  const H0 = 67.4 / 977.8, Om = .315, Or = 9.2e-5, OL = 1 - Om - Or, HL = H0 * Math.sqrt(OL), TdS = 2.198e-30, T0 = 2.7255, NOW = 1227;
  // table of ln a against ln t, integrated once with radiation, matter and the cosmological constant
  const N = 4000, la0 = Math.log(1e-13), la1 = 80, lt = new Float64Array(N + 1), la = new Float64Array(N + 1); let t = 0;
  { const E = x => Math.sqrt(Or * Math.exp(-4 * x) + Om * Math.exp(-3 * x) + OL) * H0; t = .5 / E(la0); lt[0] = Math.log(t); la[0] = la0; const d = (la1 - la0) / N; for (let i = 1; i <= N; i++) { const x = la0 + d * (i - .5); t += d / E(x); la[i] = la0 + d * i; lt[i] = Math.log(t) } }
  const lnA = T => { const x = Math.log(T); if (x >= lt[N]) return la[N] + (T - Math.exp(lt[N])) * HL; let a = 0, b = N; if (x <= lt[0]) return la[0] + (x - lt[0]) / 2; while (b - a > 1) { const m = a + b >> 1; lt[m] < x ? a = m : b = m } return la[a] + (la[b] - la[a]) * (x - lt[a]) / (lt[b] - lt[a]) };
  const temp = T => Math.max(TdS, T0 * Math.exp(-lnA(T))), log10T = T => Math.max(Math.log10(TdS), Math.log10(T0) - lnA(T) / Math.LN10);
  // stars
  const life = m => { const lo = 6300 * Math.pow(m / .1, -2.8), hi = 10 * Math.pow(m, -2.5); if (m < .2) return lo; if (m > .8) return Math.max(.003, hi); const f = Math.log(m / .2) / Math.log(4); return Math.exp(lerp(Math.log(lo), Math.log(hi), f)) };
  const lum = m => m < .43 ? .23 * Math.pow(m, 2.3) : m < 2 ? Math.pow(m, 4) : m < 20 ? 1.4 * Math.pow(m, 3.5) : 32000 * m, rad = m => m < 1 ? Math.pow(m, .8) : Math.pow(m, .57), teff = m => 5772 * Math.pow(lum(m) / rad(m) ** 2, .25);
  /* state of a star of mass m born at tb, seen at time t: kind 0 unborn 1 burning 2 giant 3 blue dwarf 4 ember 5 gone dark */
  function star(m, tb, t) {
    const age = t - tb, L = life(m); if (age < 0) return { k: 0, L: 0, T: 0 };
    if (age < L) { const f = age / L; if (m < .25) { const u = smooth(.82, .97, f); return { k: u > .5 ? 3 : 1, L: lum(m) * (1 + f * 2) * (1 + u * 14), T: teff(m) * (1 + f * .1) + u * Math.min(4600, 5200 * (m / .16)) } } if (f > .9 && m < 8) return { k: 2, L: lum(m) * (30 + 900 * smooth(.9, 1, f)), T: 3500 }; return { k: 1, L: lum(m) * (1 + f * .8), T: teff(m) } }
    if (m > 8) return { k: 5, L: 0, T: 0 }; const c = age - L, W = 1e-2 * Math.pow(1 + c * 6, -1.35); return { k: W > 2e-6 ? 4 : 5, L: W, T: Math.max(60, 26000 * Math.pow(1 + c * 6, -.34)) };
  }
  // what a hot thing's colour does to the ink on a negative: red burns teal, blue burns rust
  function ink(T) { const x = clamp((Math.log(T) - Math.log(2400)) / (Math.log(12000) - Math.log(2400))); const S = [[0, 116, 122], [10, 74, 120], [38, 30, 84], [120, 34, 62], [186, 72, 12]]; const f = x * 4, i = Math.min(3, f | 0), u = f - i; return S[i].map((v, j) => lerp(v, S[i + 1][j], u)) }
  const sciT = l => { const e = Math.floor(l), m = Math.pow(10, l - e); return e > -4 && e < 4 ? (Math.pow(10, l)).toPrecision(3) * 1 + ' K' : m.toFixed(1) + ' x 10^' + e + ' K' };
  const years = g => { const y = g * 1e9; if (y < 1e-6) return (y * 3.156e7).toExponential(0) + ' seconds'; if (y < 1) { const s = y * 3.156e7; return s < 90 ? s.toPrecision(2) * 1 + ' seconds' : s < 5400 ? Math.round(s / 60) + ' minutes' : s < 2e5 ? Math.round(s / 3600) + ' hours' : Math.round(s / 86400) + ' days' } if (y < 1e4) return Math.round(y).toLocaleString('en-GB') + ' years'; if (y < 1e6) return (y / 1e3).toPrecision(3) * 1 + ' thousand years'; if (y < 1e9) return (y / 1e6).toPrecision(3) * 1 + ' million years'; if (y < 1e12) return (y / 1e9).toPrecision(3) * 1 + ' billion years'; if (y < 1e15) return (y / 1e12).toPrecision(3) * 1 + ' trillion years'; return '10^' + Math.round(Math.log10(y)) + ' years' };
  return { H0, Om, Or, OL, HL, TdS, T0, NOW, lnA, temp, log10T, life, lum, rad, teff, star, ink, sciT, years };
})();
