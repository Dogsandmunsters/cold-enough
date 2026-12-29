/* Waking up; the middle of the galaxy; and the notes at the back. */
App.scenes.intro = (() => {
  const S = { t: 0 }, L = [['I am awake.', 1, 2.6], ['That is new.', 4, 2.2], ['I remember one sentence.', 6.6, 2.8]], W0 = 9.6, OUT = 21.5;
  S.enter = () => { S.t = -1; App.hud = false; S.k = {} };
  S.leave = () => { App.hud = true };
  S.frame = (c, dt) => {
    const W = App.W, H = App.H, m = App.m, size = Math.min(54, W / 23.5), y1 = H * .47; App.cursor = 'none';
    if (S.t < 0) { S.i = (S.i || 0) + dt; const u = .5 + .5 * Math.sin(S.i * 2); Dr.dot(c, W / 2, H * .46, 5 + u * 3, INK); Dr.circ(c, W / 2, H * .46, 18 + u * 9, GREY, 1); Pen.text(c, 'Sound on, please. Then click.', W / 2, H * .46 + 78, 14, { align: .5, color: GREY, p: (S.i - .8) / 1.3 }); App.cursor = 'pointer'; if (m.hit || App.pressed.length) { S.t = 0; App.pressed.length = 0; Snd.wake(); Snd.note(41, { a: 1.6, d: 7, v: .3, rev: .5 }); Snd.note(61.7, { a: 2.6, d: 6, v: .12, rev: .5 }) } return }
    S.t += dt; const t = S.t; if (t > 1.2 && t < OUT && pressed('Escape')) S.t = OUT; const one = (k, f) => { if (!S.k[k]) { S.k[k] = 1; f() } };
    if (t < .8) Dr.dot(c, W / 2, H * .46, 8 * (1 - t / .8), INK);
    for (const [s, a, d] of L) if (t > a && t < a + d) { one(s, () => Snd.scratch(.8)); Pen.text(c, s, W / 2, H * .47, 22, { align: .5, font: 'roman', p: (t - a) / .8, a: clamp((a + d - t) / .4) }) }
    // the sentence, large; then it shrinks into the bar it will live in
    if (t > W0) { const b = bar(), k = ease(clamp((t - OUT) / 2.2)), rows = [[0, 5], [5, 8]], big = i => { const [a, z] = rows[i < 5 ? 0 : 1], g = size * .8; let tot = -g; for (let j = a; j < z; j++) tot += Pen.width(WORDS[j][0], size, 'plain') + g; let x = (W - tot) / 2; for (let j = a; j < i; j++) x += Pen.width(WORDS[j][0], size, 'plain') + g; return [x, y1 + (i < 5 ? 0 : size * 2.1)] }; let bx = b.x;
      if (k > 0) { App.locked = true; App.scenes.sky.S0 = k; Gl.shade = 1; const lay = c.globalAlpha; App.scenes.sky.reveal = smooth(.1, 1, k); App.scenes.sky.frame(c, dt); c.globalAlpha = lay; App.locked = false; App.cursor = 'none'; c.save(); c.globalAlpha = .93 * k; c.fillStyle = '#fff'; c.fillRect(0, H - (H < 720 ? 72 : 84), W, 90); c.restore() }
      WORDS.forEach(([w, key], i) => { const at = W0 + i * .62 + (i > 4 ? .5 : 0), [x0, y0] = big(i), sz = lerp(size, b.size, k); if (t > at) { one('w' + i, () => { Snd.scratch(.42); Snd.note([98, 110, 123.5, 130.8, 146.8, 164.8, 174.6, 196][i], { d: 3, a: .05, v: .1, rev: .7 }) }); Pen.text(c, w, lerp(x0, bx, k), lerp(y0, b.y, k), sz, { p: (t - at) / .5, color: k > .5 && !key ? GREY : INK, w: lerp(3, 1.3, k) }) } bx += b.ws[i] + b.gap });
      const v = (s, a, d) => { if (t > a && t < a + d) { one(s, () => Snd.scratch(.9)); Pen.text(c, s, W / 2, y1 + size * 2.1 + 96, 16, { align: .5, font: 'roman', p: (t - a) / .9, a: clamp((a + d - t) / .4) }) } }; v('I do not know what it means.', W0 + 6.4, 2.6); v('Here is what I can see.', W0 + 9.2, 2.5);
      if (k >= 1) { App.scenes.sky.reveal = 1; Save.d.intro = 1; Save.put(); App.hud = true; App.name = 'sky'; App.scene = App.scenes.sky; App.entered = App.t; App.from = 'intro'; App.trans = 1; Nudge.reset(); Say.now('One galaxy. I was expecting more than that.', 'Something has been recording while I slept. Drag the scale on the left to play it faster.', 'The ring round the pointer is my ear. Whatever repeats, hums.', 'The words along the bottom are doors. Any order.') } }
  };
  return S;
})();

/* the middle of the galaxy. Each star behind the hole is seen twice: bent round one side, and round the other */
Bench.hole = (() => {
  let st = null; const r = rng(41); return (c, X, Y, R) => {
    if (!st) st = Array.from({ length: 1500 }, () => [(r() * 2 - 1) * 2.1, (r() * 2 - 1) * 1.6, .5 + Math.pow(r(), 3) * 2.2, r()]); const E = R * .46, sh = R * .3, m = App.m, inside = Math.hypot(m.x - X, m.y - Y) < R * 1.25; const B = Bench.hole; B.ox = lerp(B.ox || 0, inside ? (m.x - X) / R * .55 : 0, .06); B.oy = lerp(B.oy || 0, inside ? (m.y - Y) / R * .55 : 0, .06);
    c.save(); c.beginPath(); c.arc(X, Y, R * 1.2, 0, TAU); c.clip(); c.lineCap = 'round';
    for (const [sx, sy, z, q] of st) { let x = ((sx + App.t * .012 + 2.1) % 4.2) - 2.1 - B.ox, y = sy - B.oy; const b = Math.hypot(x, y) * R, h = Math.atan2(y, x); for (const g of [1, -1]) { const th = (b + g * Math.sqrt(b * b + 4 * E * E)) / 2, a = Math.abs(th); if (a < sh * 1.03 || a > R * 1.25) continue; const u = b / E, mag = Math.min(9, (u * u + 2) / (2 * u * Math.sqrt(u * u + 4)) + g * .5); if (mag < .04) continue; const arc = Math.min(1.6, z * Math.min(6, mag) * 1.5 / a), hh = th < 0 ? h + Math.PI : h; c.globalAlpha = clamp(.3 + mag * .6); c.strokeStyle = q < .9 ? '#0a6a72' : '#a8400a'; c.lineWidth = z * (g < 0 ? .9 : 1.25); c.beginPath(); c.arc(X, Y, a, hh - arc, hh + arc); c.stroke() } }
    c.globalAlpha = 1; const G = c.createRadialGradient(X, Y, sh * .98, X, Y, sh * 1.16); G.addColorStop(0, 'rgba(23,17,43,.9)'); G.addColorStop(.25, 'rgba(23,17,43,.35)'); G.addColorStop(1, 'rgba(23,17,43,0)'); c.fillStyle = G; c.beginPath(); c.arc(X, Y, sh * 1.16, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(X, Y, sh * .985, 0, TAU); c.fill(); c.restore(); { const w = Pen.width('On a negative, perfect dark is clean glass', 11); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(X - w / 2 - 10, Y + R * 1.09 - 18, w + 20, 28) }
    Pen.text(c, 'On a negative, perfect dark is clean glass', X, Y + R * 1.09, 11, { align: .5, color: INK, p: (App.t - App.selT - 2) / 2 })
  }
})();

/* the notes at the back: what is true, what is argued about, what is simplified, what is made up */
App.scenes.notes = (() => {
  const S = { tab: 0, y: 0, v: 0 };
  const T = [
    ['True', [
      ['The empty sky', 'Dark energy carries every other galaxy out of sight in about 150 billion years, and wipes out the evidence that there was a Big Bang. Krauss and Scherrer, 2007.'],
      ['The dates and temperatures', 'Worked out as you play from the standard cosmology (the Planck satellite\'s numbers). The sky reaches its lowest possible temperature 1.2 trillion years after the beginning, and stays there.'],
      ['The price of forgetting', 'Rolf Landauer, 1961. Wiping one bit costs energy in proportion to the temperature. It has been measured.'],
      ['10^90 bits', 'Seth Lloyd, 2002: what the visible universe has room to remember, leaving gravity out of it.'],
      ['Blue dwarfs, and the thaw', 'Laughlin, Bodenheimer and Adams, 1997. Old red dwarfs turn blue and brighten for billions of years, long enough to melt a frozen planet and see what happens.'],
      ['Astronomy with stones', 'Avi Loeb, 2011. Loeb also worked out the mild few million years when the whole sky was at room temperature.'],
      ['Planets in tune', 'Clement and others, 2022, on tuning the orbits of planets into a chord as a signal that somebody was here.'],
      ['Moving the Earth', 'Korycansky, Laughlin and Adams, 2001. Slow, but it works.'],
      ['The six numbers', 'Martin Rees, Just Six Numbers, 1999.']]],
    ['Argued about', [
      ['Sleeping until it is cold', 'Sandberg, Armstrong and Cirkovic suggested in 2017 that this is where everybody is. Bennett, Hanson and Riedel replied in 2019 that nobody needs to wait: you can dump your heat now, and lose nothing. Neither side has any witnesses.'],
      ['The coldest sky', 'This assumes that dark energy never changes. Some recent surveys hint that it might be weakening. If so, the alarm clock is wrong.'],
      ['How fussy the numbers are', 'Rees drew the targets small. Later work, much of it by Fred Adams, makes most of them bigger. Stars turn out to be hard to prevent.'],
      ['Whether they are really asleep', 'If everything about a storm is there except the outside, is anybody wet? I have an opinion, but then I would.']]],
    ['Simplified', [
      ['The toys', 'The laws are right and the sizes are not. Orbits, falling, sticking, clumping and stretching are all computed as you watch, but with thousands of things instead of 10^80.'],
      ['The twenty-three universes', 'Sorted by rules of thumb out of the literature. The drawings are sketches of an idea, not simulations.'],
      ['A cold place to think', 'Starlight keeps the inside of a galaxy much warmer than the empty sky. A real thermostat would have to live a very long way out.'],
      ['The thaw', 'The selection is real: nobody chose those animals, and I do not know what you will get. But they are made of fourteen numbers each, and life usually takes more than five minutes.']]],
    ['Made up', [
      ['One outrageous thing', 'That a whole universe can be written into a black hole, kept there, and played. There is room: the one in the middle of the last galaxy could hold 10^93 bits. Nobody knows how you would read it.'],
      ['The machines', 'Including me. The six guardians, the observers, and the promise.'],
      ['Not made up', 'The asteroid. The weights matched, and I did not have to do anything except notice.'],
      ['The lettering', 'Drawn by Dr A. V. Hershey in 1967 for machines that wrote with a pen, and handed on by the US National Bureau of Standards. Every letter here is still a list of strokes.'],
      ['The rest', 'Written by Claude for Dave, Christmas 2026.']]]
  ];
  S.enter = a => { S.back2 = App.from && !['notes', 'intro', 'finale'].includes(App.from) ? App.from : 'sky'; if (a === 'seen') S.tab = 4; S.y = S.v = 0; S.sure = 0 };
  S.back = () => go(S.back2 || 'sky');
  S.hints = () => ['These are the notes. They do not contain answers, but they do contain names.'];
  S.frame = (c, dt) => {
    const W = App.W, H = App.H, m = App.m, bot = H - (H < 720 ? 72 : 84), x = 40, tabs = [...T.map(t => t[0]), 'Things noticed']; head(c, 'Notes', ''); let y = 126; tabs.forEach((t, i) => { const on = i === S.tab, w = Pen.width(t, 15, on ? 'bold' : 'plain'); if (Ui.hot('tab' + i, x - 6, y - 22, 220, 32)) { S.tab = i; S.y = S.v = 0; App.entered = App.t } Pen.text(c, t, x, y, 15, { font: on ? 'bold' : 'plain', color: Ui.o ? RED : on ? INK : GREY }); if (on) { c.fillStyle = RED; c.fillRect(x, y + 10, w, 2.4) } y += 42 });
    y += 26; if (Save.d.done) { if (Ui.btn(c, 'The window', x, y, 13)) { App.scenes.finale.window(); return } y += 40 } if (Ui.btn(c, S.sure ? 'Really forget everything?' : 'Start again', x, y, 13, { color: S.sure ? RED : GREY })) { if (S.sure) { Save.wipe(); return } S.sure = 1 } if (S.sure) Pen.text(c, 'That costs kT ln 2 a bit.', x, y + 34, 11, { color: GREY });
    if (App.keys.ArrowDown) S.v += dt * 2600; if (App.keys.ArrowUp) S.v -= dt * 2600; if (m.wheel) { S.v += m.wheel * 5; m.wheel = 0 } S.y += S.v * dt; S.v *= Math.exp(-dt * 7); const x0 = 300, w = W - x0 - 60; c.save(); c.beginPath(); c.rect(x0 - 20, 0, W, bot); c.clip(); const p0 = App.t - App.entered; let yy = 62 - S.y, end;
    if (S.tab < 4) { const n = w > 820 ? 2 : 1, cw = (w - (n - 1) * 56) / n, ys = Array(n).fill(yy); T[S.tab][1].forEach(([h, t], i) => { const k = ys.indexOf(Math.min(...ys)), X = x0 + k * (cw + 56); Pen.text(c, h, X, ys[k], 15, { font: 'bold', p: (p0 - .15 - i * .1) / .5 }); ys[k] += 30; ys[k] += Pen.block(c, t, X, ys[k], cw, 12.5, { font: 'plain', p: (p0 - .3 - i * .1) / 1.1 }) + 34 }); end = Math.max(...ys) }
    else { const n = Math.max(1, Math.floor(w / 300)), cw = (w - (n - 1) * 40) / n, ys = Array(n).fill(yy), all = Object.keys(NOTES), got = Save.d.seen.filter(k => NOTES[k]); Pen.text(c, `${got.length} of ${all.length}. The rest are out there.`, x0, yy, 13, { color: GREY }); ys.fill(yy + 40); got.forEach((id, i) => { const [h, t] = NOTES[id], k = ys.indexOf(Math.min(...ys)), X = x0 + k * (cw + 40); if (ys[k] < bot + 20) Pen.text(c, h, X, ys[k], 13.5, { font: 'bold', color: GREEN }); ys[k] += 26; const L = Pen.wrap(t, cw, 11); if (ys[k] < bot + 20 && ys[k] > -300) L.forEach((l, j) => Pen.text(c, l, X, ys[k] + j * 22, 11, {})); ys[k] += L.length * 22 + 26 }); end = Math.max(...ys) }
    c.restore(); const max = Math.max(0, end + S.y - bot + 30); if (S.y > max) { S.y = max; S.v = 0 } if (S.y < 0) { S.y = 0; S.v = 0 } if (max > 4) { const h = (bot - 60) * (bot / (bot + max)), u = S.y / max; c.fillStyle = PALE; c.fillRect(W - 14, 30 + (bot - 60 - h) * u, 3, h); if (u < .02) Pen.text(c, 'more below', W - 30, bot - 16, 10, { align: 1, color: GREY }) }
  };
  return S;
})();
