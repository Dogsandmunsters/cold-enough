/* WebGL: the glass itself, and clouds of ink dots that multiply together where they overlap. */
const Gl = (() => {
  let g, glass, quad, noise, U = {}; const self = { dev: 0, tint: [1, 1, 1], shade: 1 };
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o) + s.slice(0, 200)); return o };
  self.prog = (v, f) => { const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, '#version 300 es\nprecision highp float;' + v)); g.attachShader(p, sh(g.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;out vec4 o;' + f)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const u = {}; const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = g.getActiveUniform(p, i).name; u[k.replace('[0]', '')] = g.getUniformLocation(p, k) } p.u = u; return p };
  self.vao = (attrs) => { const a = g.createVertexArray(); g.bindVertexArray(a); const bufs = attrs.map(([loc, data, n, use]) => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, data, use || g.STATIC_DRAW); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, n, g.FLOAT, false, 0, 0); return b }); g.bindVertexArray(null); a.bufs = bufs; return a };
  self.full = p => { g.bindVertexArray(quad); g.drawArrays(g.TRIANGLES, 0, 3) };
  self.init = () => {
    g = $('#gl').getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: false }); if (!g) throw new Error('no WebGL 2'); self.g = g; quad = self.vao([[0, new Float32Array([-1, -1, 3, -1, -1, 3]), 2]]);
    const n = 256, d = new Uint8Array(n * n), r = rng(7); for (let i = 0; i < n * n; i++) d[i] = 128 + gauss(r) * 38; noise = g.createTexture(); g.bindTexture(g.TEXTURE_2D, noise); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.R8, n, n, 0, g.RED, g.UNSIGNED_BYTE, d); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); self.noise = noise;
    glass = self.prog('layout(location=0) in vec2 p;void main(){gl_Position=vec4(p,0,1);}', `uniform vec2 R;uniform sampler2D N;uniform float dev,D,slide,shade;
      void main(){vec2 q=gl_FragCoord.xy/R,c=q-.5;float gr=texture(N,gl_FragCoord.xy/D/256.).r-.5,big=texture(N,gl_FragCoord.xy/D/2600.).r-.5;
      float v=dot(c,c)*1.15;vec3 col=vec3(.994,.996,.992)-shade*(vec3(.055,.07,.045)*v+gr*.034+big*.012*vec3(1.,.8,1.2));
      col=mix(col,vec3(.012,.01,.02)+gr*.02,dev);o=vec4(col,1);}`);
  };
  self.size = () => g && g.viewport(0, 0, g.drawingBufferWidth, g.drawingBufferHeight);
  self.begin = () => { g.viewport(0, 0, g.drawingBufferWidth, g.drawingBufferHeight); g.disable(g.DEPTH_TEST); g.disable(g.BLEND); g.useProgram(glass); g.uniform2f(glass.u.R, g.drawingBufferWidth, g.drawingBufferHeight); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, noise); g.uniform1i(glass.u.N, 0); g.uniform1f(glass.u.dev, self.dev); g.uniform1f(glass.u.D, App.D); g.uniform1f(glass.u.shade, self.shade); self.full() };
  self.multiply = () => { g.enable(g.BLEND); g.blendFunc(g.ZERO, g.SRC_COLOR) }; self.add = () => { g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE) }; self.mix = () => { g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA) }; self.off = () => g.disable(g.BLEND);
  return self;
})();
/* small camera maths, column-major */
const M4 = {
  persp(f, a, n, r) { const t = 1 / Math.tan(f / 2), d = 1 / (n - r); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) * d, -1, 0, 0, 2 * r * n * d, 0] },
  mul(a, b) { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s } return o },
  look(e, t, u) { let z = V.norm(V.sub(e, t)), x = V.norm(V.cross(u, z)), y = V.cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1] }
};
const V = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, lerp: (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)] };
