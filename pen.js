/* Pen: draws text as pen strokes, so it can write itself. size = height of a capital letter in px; y = baseline. */
window.Pen = (() => {
  const SP = 15, fonts = {}, laid = new Map();
  const glyphs = f => fonts[f] ||= LETTERS[f].map(([adv, d]) => {
    const strokes = d ? d.split('M').filter(s => s.trim()).map(s => s.trim().split(/\s+/).map(p => p.split(',').map(Number))) : [];
    return { adv, strokes };
  });
  const FIX = { '’': "'", '‘': "'", '“': '"', '”': '"', '–': '-', '—': '-', '…': '...', '×': 'x', 'é': 'e' };
  const clean = s => String(s).replace(/[’‘“”–—…×é]/g, c => FIX[c]);
  // superscripts: 10^30 is written with a raised, smaller exponent
  function lay(str, font) {
    const key = font + '|' + str; let L = laid.get(key); if (L) return L;
    const g = glyphs(font), s = clean(str); let x = 0, up = false; const strokes = [];
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '^') { up = true; continue }
      if (up && !/[0-9+\-.]/.test(c)) up = false;
      if (c === ' ') { x += SP; continue }
      const G = g[c.charCodeAt(0) - 33]; if (!G) { x += SP; continue }
      const k = up ? .62 : 1, dy = up ? -3 : 0;
      for (const st of G.strokes) strokes.push(st.map(p => [x + p[0] * k, p[1] * k + dy]));
      x += G.adv * k;
    }
    let len = 0; const path = new Path2D();
    for (const st of strokes) { st.forEach((p, i) => { i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1]); if (i) len += Math.hypot(p[0] - st[i - 1][0], p[1] - st[i - 1][1]) }); if (st.length < 2) { path.lineTo(st[0][0] + .1, st[0][1]); len += .1 } len += 3 }
    L = { w: x, strokes, len, path }; if (laid.size > 1500) laid.clear(); laid.set(key, L); return L;
  }
  const width = (str, size, font = 'plain') => lay(str, font).w * size / 21;
  /* o: font, color, align (0 left, .5 centre, 1 right), w line width px, p 0..1 how much is written, a alpha, rot */
  function text(c, str, x, y, size, o = {}) {
    const font = o.font || 'plain', L = lay(str, font), k = size / 21, W = L.w * k; if (!str) return 0;
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.translate(-W * (o.align || 0), 0); c.scale(k, k); c.translate(0, -22);
    c.strokeStyle = o.color || INK; c.lineCap = c.lineJoin = 'round'; if (o.a != null) c.globalAlpha *= o.a;
    c.lineWidth = (o.w || Math.max(1.15, Math.min(2, size * .085))) / k;
    if (o.p == null || o.p >= 1) c.stroke(L.path);
    else {
      let left = L.len * o.p, tip = null; c.beginPath();
      for (const st of L.strokes) {
        if (left <= 0) break; c.moveTo(st[0][0], st[0][1]); tip = st[0];
        for (let i = 1; i < st.length; i++) { const a = st[i - 1], b = st[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d >= left) { const f = left / (d || 1); tip = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; c.lineTo(tip[0], tip[1]); left = 0; break } left -= d; c.lineTo(b[0], b[1]); tip = b }
        left -= 3;
      }
      c.stroke(); if (tip && o.p > 0) { c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(tip[0], tip[1], 1.6, 0, 7); c.fill() }
    }
    c.restore(); return W;
  }
  function wrap(str, max, size, font = 'plain') {
    const out = []; for (const para of String(str).split('\n')) { let line = ''; for (const w of para.split(' ')) { const t = line ? line + ' ' + w : w; if (width(t, size, font) > max && line) { out.push(line); line = w } else line = t } out.push(line) } return out;
  }
  /* a wrapped block; returns its height. p writes line after line */
  function block(c, str, x, y, max, size, o = {}) {
    const lh = size * (o.lead || 2.05), L = wrap(str, max, size, o.font); let tot = 0; const lens = L.map(l => { const n = l ? lay(l, o.font || 'plain').len : 0; tot += n; return n }); let left = (o.p == null ? 1 : o.p) * tot;
    L.forEach((l, i) => { if (l && left > 0) text(c, l, x, y + i * lh, size, { ...o, p: o.p == null ? 1 : Math.min(1, left / (lens[i] || 1)) }); left -= lens[i] }); return L.length * lh;
  }
  const length = (str, font = 'plain') => lay(str, font).len;
  return { text, block, wrap, width, length, lay };
})();
