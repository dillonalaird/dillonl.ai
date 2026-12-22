// Monet, stroke by stroke: each painting is a 3D place built from brushstrokes that carry
// the real paint from their spot on the canvas. Plain WebGL2, no dependencies.

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const loadImage = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

function getGL(canvas, opts) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', ...opts });
  if (!gl) document.documentElement.classList.add('no-gl');
  return gl;
}
function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const o = gl.createShader(t);
    gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
    gl.attachShader(p, o);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); }
  return { p, u };
}
function texture(gl, src, mip = true) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  if (mip) gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}
const bind = (gl, unit, tex, loc) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(loc, unit); };
const FULL = 'out vec2 uv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); uv=p; gl_Position=vec4(p*2.-1.,0.,1.); }';
const NOISE = `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+17.; a*=.5; } return s; }`;
// Horizontal framing for a painting that is cropped to the window. ext = [left, right] of its lettering.
// Returns the centre of the crop, so the word is always on screen, and how far the camera may move in before the word touches an edge.
function frameWord(want, vw, ext, zt) {
  const pad = .03, lo = vw / 2, hi = 1 - vw / 2, bound = x => lo > hi ? .5 : clamp(x, lo, hi), [a, b] = ext, half = (b - a) / 2, mid = (a + b) / 2;
  let x = bound(want); x = bound(b - a + pad * 2 <= vw ? clamp(x, b + pad - vw / 2, a - pad + vw / 2) : mid);
  const grow = (vw / 2 - Math.abs(mid - x) - pad * .6) / half; return { x, mid, max: Math.max(.6, zt * (1 - 1 / Math.max(1, grow))) };
}
function inkExtent(canvas) {
  const w = 400, h = Math.round(w * canvas.height / canvas.width), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(canvas, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data; let a = w, b = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) { const u = ((i - 3) / 4) % w; if (u < a) a = u; if (u > b) b = u; } return [a / w, (b + 1) / w];
}

// vh: horizon, vb: where buildings meet the water. word: [text, x, baseline, size, align]. All fractions of the painting.
// boats: [left, right, top, waterline], farthest first.
const makePlaces = () => [
  { art: 'impression-sunrise', vh: .447, vb: .475, zt: 70, focus: [.5, .44], tall: [.63, .42], ink: [18, 62, 72], dolly: 5, boats: [[.12, .235, .545, .5835], [.225, .352, .575, .650], [.415, .54, .64, .7555]] },
  { art: 'parliament-sunset', boats: [[.505, .72, .675, .7765]], layers: 1, vh: .60, vb: .665, zt: 34, focus: [.5, .5], tall: [.68, .5], ink: [255, 246, 218], dolly: 5, word: [['Ab', .35, .47, .22, 'right'], ['out', .485, .47, .22, 'left']], tallWord: [['About', .49, .36, .14, 'left']] },
  { art: 'parliament-fog', boats: [[.01, .215, .6, .7065], [.355, .68, .74, .8965]], layers: 1, vh: .60, vb: .66, zt: 34, focus: [.5, .5], tall: [.4, .5], ink: [244, 146, 78], dolly: 5, word: [['Writing', .045, .43, .178, 'left']], tallWord: [['Writing', .22, .36, .108, 'left']] },
  { art: 'san-giorgio-twilight', layers: 1, vh: .53, vb: .58, zt: 34, focus: [.46, .5], tall: [.39, .5], ink: [74, 24, 84], dolly: 5, word: [['Books', .235, .445, .24, 'left']], tallWord: [['Books', .22, .42, .125, 'left']] },
  { name: 1, vh: .5, zt: 12, focus: [.5, .5], tall: [.5, .5], dolly: 0 },
];

/**
 * Paints into `cv` until the returned function is called. `only` limits it to one place
 * (an inner page's title); null walks through all of them as the homepage scrolls.
 */
export function mountPainting(cv, only = null) {
  const gl = getGL(cv, { antialias: true });
  if (!gl) return () => {};
  const stop = new AbortController();
  start(cv, gl, only, stop.signal).catch(e => { if (!stop.signal.aborted) { console.error(e); cv.remove(); document.documentElement.classList.add('no-gl'); } });
  return () => { stop.abort(); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
}

async function start(cv, gl, ONLY, signal) {
  const PLACES = makePlaces(), REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let detail = 1;
  // Render at lower resolution if this machine can't keep up.
  function adapt(resize) {
    let n = 0, sum = 0, last = 0;
    const f = now => { if (signal.aborted) return; const d = now - last; last = now; if (d < 200) { n++; sum += d; } if (n === 45) { if (sum / n > 24 && detail > .45) { detail *= .75; resize(); } n = sum = 0; } requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  function loop(draw) {
    let last = performance.now();
    const f = now => { if (signal.aborted) return; const dt = Math.min(.033, (now - last) / 1000); last = now; draw(dt); requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  const phone = Math.min(innerWidth, innerHeight) < 600, N = phone ? 26000 : 52000, F = 12;
  let W, H, tall, seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // ---- turning a painting into strokes in space ----
  function read(img, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; }
  // edge direction at every point, smoothed so neighbouring strokes agree
  function flow(d, w, h, alpha) {
    const n = w * h, l = new Float32Array(n), E = new Float32Array(n), G = new Float32Array(n);
    for (let i = 0; i < n; i++) l[i] = alpha ? d[i * 4 + 3] : d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, gx = l[i + 1] - l[i - 1], gy = l[i + w] - l[i - w]; E[i] = gx * gx - gy * gy; G[i] = 2 * gx * gy; }
    for (let r = 0; r < (alpha ? 4 : 12); r++) for (const A of [E, G]) for (const s of [1, w]) for (let i = 2 * w; i < n - 2 * w; i++) A[i] = (A[i - s] + A[i] * 2 + A[i + s]) * .25;
    return { d, l, at: i => Math.hypot(E[i], G[i]) > 2 ? .5 * Math.atan2(G[i], E[i]) + Math.PI / 2 : (rnd() - .5) * .5 };
  }
  function lettering(p, w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#000'; const m = t => x.measureText(t).width;
    if (p.name) { const L = tall ? ['Dillon', 'Laird'] : ['Dillon Laird']; x.font = '600 100px Jost'; const s = w * (tall ? .84 : .84) / Math.max(...L.map(m)) * 100; x.font = `600 ${s}px Jost`; x.textAlign = 'center'; L.forEach((t, i) => x.fillText(t, w / 2, h * .5 + s * (.26 + (i - (L.length - 1) / 2) * .95))); return c; }
    if (p.word) { for (const [t, tx, by, size, align] of tall ? p.tallWord : p.word) { x.font = `600 ${size * w}px Jost, sans-serif`; x.textAlign = align; x.fillText(t, tx * w, by * h); } return c; }
    // Monet's sun is the dot on the second "i" of Laird.
    const sun = [.609 * w, .307 * h], s = .135 * w; x.font = `500 ${s}px Jost, sans-serif`; const base = sun[1] + s * .665, line = tall ? 'La' : 'Dıllon La', x0 = sun[0] - m(line) - m('ı') / 2;
    x.fillText(line + 'ırd', x0, base); if (tall) x.fillText('Dillon', x0, base - s * .98); else { x.beginPath(); x.arc(x0 + m('D') + m('ı') / 2, sun[1], .0163 * w, 0, 7); x.fill(); } return c;
  }
  function build(p) {
    const w = 640, h = Math.round(w / p.asp), { photo, sky, mask, boats } = p.im, P = flow(read(photo, w, h), w, h), S = sky ? flow(read(sky, w, h), w, h) : P, M = mask ? read(mask, w, h) : null, K = boats ? read(boats, w, h) : null, L2 = lettering(p, w * 2, h * 2), T = flow(read(L2, w, h), w, h, true); p.ext = inkExtent(L2);
    const list = [], ix = (u, v) => clamp((v * h) | 0, 0, h - 1) * w + clamp((u * w) | 0, 0, w - 1), solid = (u, v) => M && v < p.vb + .004 && M[ix(u, v) * 4] > 128, letter = (u, v) => u > 0 && u < 1 && v > 0 && v < 1 && T.d[ix(u, v) * 4 + 3] > 128, zs = p.vb ? 1 / (p.vb - p.vh) : 0;
    // fill a region evenly: jittered grid, keep what lands inside
    const scatter = (n, box, ok, put) => { const [u0, v0, u1, v1] = box; let hit = 0; for (let i = 0; i < 1500; i++) if (ok(u0 + rnd() * (u1 - u0), v0 + rnd() * (v1 - v0))) hit++; if (!hit) return; const g = n / (hit / 1500), cols = Math.ceil(Math.sqrt(g * (u1 - u0) * p.asp / (v1 - v0))), rows = Math.ceil(g / cols); for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const u = u0 + (x + rnd() * 1.2 - .1) / cols * (u1 - u0), v = v0 + (y + rnd() * 1.2 - .1) / rows * (v1 - v0); if (ok(u, v)) put(u, v); } };
    const add = (u, v, z, ang, len, wid, col, kind, back) => { const t = (rnd() - .5) * 13, q = (rnd() - .5) * 10; list.push([(u - .5) * p.asp * z, (p.vh - v) * z, z, ang, len * p.asp * z, wid * (1.5 + rnd() * .7) * p.asp * z, kind, back, clamp((col[0] + t + q) / 255), clamp((col[1] + t) / 255), clamp((col[2] + t - q) / 255), rnd()]); };
    const rgb = (f, i) => [f.d[i * 4], f.d[i * 4 + 1], f.d[i * 4 + 2]], vary = s => s * (.65 + rnd() * .85), g = phone ? 1.38 : 1;
    const coats = (n, spec, box, ok, put) => spec.forEach(([share, size], c) => scatter(n * share, box, (u, v) => ok(u, v, size * g), (u, v) => put(u, v, vary(size * g), 1 + .22 * (spec.length - 1 - c))));
    const inside = (f, F) => (u, v, s) => { if (!f(u, v)) return false; const a = F.at(ix(u, v)), r = s * .42; return f(u + Math.cos(a) * r, v + Math.sin(a) * r * p.asp) && f(u - Math.cos(a) * r, v - Math.sin(a) * r * p.asp); };
    const words = n => coats(n, p.name ? [[.12, .042], [.35, .026], [.53, .016]] : (phone ? [[.15, .0125], [.85, .0068]] : [[.2, .03], [.8, .0155]]), [0, 0, 1, 1], inside(letter, T), (u, v, s, b) => {
      const i = ix(u, v), c = p.name ? rgb(P, ix(u, .12 + (v - .5) * (tall ? 1 : 1.9) + .4)) : (() => { const k = rgb(S, i), l = (k[0] + k[1] + k[2]) / 3; return p.ink.map((x, j) => x * (.86 + rnd() * .2) + (k[j] - l) * .35); })();
      add(u, v, p.zt * (p.name ? .93 + rnd() * .14 : 1), T.at(i) + (rnd() - .5) * .3, s, s * .3, c, 2, 1 + (b - 1) * .2); });
    if (p.name) words(N * 1.02);
    else {
      const sil = p.layers ? .2 : 0, wd = phone ? .24 : .15, rest = 1 - sil - wd, W2 = [[.07, .09], [.33, .042], [.6, .023]];
      coats(N * rest * .5, [[.07, .10], [.35, .046], [.58, .025]], [-.06, -.04, 1.06, p.vh + .02], () => true, (u, v, s, b) => { const i = ix(Math.abs(u) > 1 ? 2 - u : Math.abs(u), Math.abs(v)); add(u, v, 84, S.at(i) + (rnd() - .5) * .28, s * 1.35, s * (.17 + rnd() * .12), rgb(S, i), p.layers ? 6 : 0, b); });
      if (sil) coats(N * sil, [[.08, .045], [.4, .027], [.52, .016]], [0, 0, 1, p.vb], (u, v) => solid(u, v), (u, v, s, b) => { const i = ix(u, v); add(u, v, zs * (.98 + rnd() * .04), P.at(i) + (rnd() - .5) * .3, s, s * .3, rgb(P, i), 4, 1 + (b - 1) * .15); });
      coats(N * rest * .5, W2, [-.06, p.vh + .016, 1.06, 1.02], () => true, (u, v, s, b) => {
        const uu = Math.abs(u) > 1 ? 2 - u : Math.abs(u), i = ix(uu, v), z = 1 / (v - p.vh); let c = rgb(P, i), a = P.at(i); a = Math.atan(Math.tan(a)) * .16; s *= clamp(.3 + (v - p.vh) * 5, .3, 1); /* water lies flat and gets finer toward the horizon */
        let kind = 1; if (z > zs && p.layers) { c = rgb(S, ix(uu, p.vb)); kind = 3; }
        // the word reflects in the river: bounce the sight line off the water and see if it meets a letter
        const jv = (rnd() - .5) * .02, rv = p.vh - (-1 + (p.zt - z) / z) / p.zt + jv; if (letter(u + (rnd() - .5) * .012, rv) && !solid(u, p.vh - (-1 + (zs - z) / z) / zs)) { c = c.map((x, j) => x * .45 + p.ink[j] * .55); kind = 7; }
        add(u, v, z, a + (rnd() - .5) * .1, s * 1.3, s * (.17 + rnd() * .09), c, kind, b); });
      // boats stand upright at their waterline
      for (const [u0, u1, v0, wl] of p.boats || []) coats(phone ? 420 : 700, [[1, .02]], [u0, v0, u1, wl + .004], (u, v) => K[ix(u, v) * 4 + 3] > 90, (u, v, s) => { const i = ix(u, v); add(u, v, 1 / (wl - p.vh), P.at(i), s, s * .34, [K[i * 4], K[i * 4 + 1], K[i * 4 + 2]], 5, 1); });
      words(N * wd);
    }
    // shuffle, then hold every place to the same number of strokes
    for (let i = list.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [list[i], list[j]] = [list[j], list[i]]; }
    const n0 = list.length; while (list.length < N) list.push([...list[(rnd() * n0) | 0]]); list.length = N;
    const out = new Float32Array(N * F); list.forEach((s, i) => out.set(s, i * F));
    if (!p.buf) p.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, p.buf); gl.bufferData(gl.ARRAY_BUFFER, out, gl.STATIC_DRAW); p.ok = true;
  }

  // One vertex shader places a stroke in space and lays it down; `lay` runs 0 to 1 as the painting is painted.
  const pr = program(gl, `
    in vec4 a0,a1,a2; in vec2 rn; uniform vec2 res,mid; uniform vec4 f,pl; uniform vec3 cam; uniform float lay,time;
    out vec2 q,uvp; out vec3 col; flat out vec4 st; flat out vec2 dir; flat out float glint;
    void main(){
      vec3 P=a0.xyz; float kind=a1.z,lift=0.; if(kind==2.){ P.xy=(mid+(P.xy/P.z-mid)*pl.w)*P.z; P.xz+=cam.xz*pl.z*.88; } // titles keep pace with the camera
      if(kind==5.){ P.xz+=cam.xz*.85; P.y+=sin(time*1.1+a0.z*9.)*.018-.006; }     // and so do the boats, bobbing
      if(kind==1.||kind==3.||kind==7.){ float w=sin(P.x*.9+P.z*1.9+time*1.05)+.6*sin(P.z*3.7-time*1.5+P.x*.6); P.y+=w*.012; P.x+=sin(P.z*2.3+time*.8+rn.x*6.)*.03; lift=w*.035/(1.+P.z*.09); }
      vec3 v=P-cam; float z=max(v.z,.35); vec2 p=vec2((v.x/z-f.x)*f.z+res.x*.5,(f.y-v.y/z)*f.z+res.y*.5); float s=f.z/z*smoothstep(.35,1.3,v.z)*(kind==2.?pl.w:1.);
      float wide=(kind==1.||kind==3.||kind==7.)?clamp(a0.z/z,1.,2.2):1.; vec2 cs=vec2(cos(a0.w),sin(a0.w));
      // painting order: broad marks first, working across the canvas, lettering last
      float broad=smoothstep(.02,.07,a1.x/a0.z/pl.x), when=clamp(p.x/res.x*.42+.10*sin(p.y/res.y*7.)+.10+rn.x*.22+(1.-broad)*.10+(kind==2.?.14:0.),0.,1.);
      float grow=clamp((lay*1.12-when)/.12,0.,1.); grow=1.-(1.-grow)*(1.-grow);
      vec2 e=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.; float way=rn.y>.5?-1.:1.; q=vec2(e.x*way,e.y);
      e.x=way*(-1.+(q.x+1.)*grow); if(grow<=0.) s=0.; // the mark extends from where the brush lands
      p+=cs*e.x*a1.x*s*.5+vec2(-cs.y,cs.x)*e.y*a1.y*s*wide*.5;
      vec2 h=vec2(a1.x*e.x,a1.y*e.y)/a0.z*.5; vec2 d=vec2(cs.x*h.x-cs.y*h.y,cs.y*h.x+cs.x*h.y); // where on Monet's canvas this corner lies
      uvp=vec2(a0.x/a0.z/pl.x+.5+d.x/pl.x,pl.y-a0.y/a0.z+d.y);
      st=vec4(floor(rn.x*7.99),(fract(rn.y*17.)-.5)*(kind==2.?.25:.6),kind,way); dir=cs; glint=lift; col=a2.rgb;
      gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,clamp(log(z*a1.w/.08)/log(160./.08),0.,1.)*2.-1.,1); }`,
    `in vec2 q,uvp; in vec3 col; flat in vec4 st; flat in vec2 dir; flat in float glint; out vec4 o; uniform float cut; uniform vec2 res; uniform vec4 f,pl; uniform vec3 cam; uniform vec4 boat[3];
    uniform highp sampler2DArray brush; uniform sampler2D T,S,M,K;
    void main(){
      vec2 b=vec2(q.x,q.y-st.y*(q.x*q.x-.4)*.55); if(abs(b.y)>1.) discard;
      vec4 h=texture(brush,vec3(b*.5+.5,st.x)); vec4 t=texture(T,uvp); vec3 sky=texture(S,uvp).rgb; float m=texture(M,uvp).r; vec4 k=texture(K,uvp); if(h.a<cut) discard;
      float kind=st.z,ink=0.; vec3 c;
      if(kind==2.){ c=col; ink=1.; }
      else if(kind==7.) c=mix(col,t.rgb,.3);
      else if(kind==4.){ if(m<.5) discard; c=t.rgb; }         // buildings keep Monet's outline
      else if(kind==5.){ if(k.a<.5) discard; c=k.rgb; }       // boats too
      else if(kind==3.||kind==6.) c=sky; else c=t.rgb;
      if(kind==1.||kind==7.){ // boats mirrored in the water, broken up by the strokes
        vec2 s=gl_FragCoord.xy; s.y=res.y-s.y; vec2 p=(s-res*.5)/f.z+vec2(f.x,-f.y); p.x+=(st.y+glint*2.)*.012;
        for(int i=0;i<3;i++){ vec4 bt=boat[i]; if(bt.w<=0.) continue; float z0=1./(bt.w-pl.y),dz=z0+cam.z*.85-cam.z; float X=cam.x+p.x*dz-cam.x*.85,Y=-2.-(cam.y-p.y*dz); vec2 r=vec2(X/z0/pl.x+.5,pl.y-Y/z0); if(r.x>bt.x&&r.x<bt.y&&r.y>bt.z&&r.y<bt.w){ vec4 kk=textureLod(K,r,1.); c=mix(c,kk.rgb*.9,kk.a*.72); } } }
      // relief: a light rake across the bristle marks, stronger on the lettering than on Monet's own paint
      vec2 g=(h.rg-.5)*2.; g.x*=st.w; g=vec2(dir.x*g.x-dir.y*g.y,dir.y*g.x+dir.x*g.y); vec3 n=normalize(vec3(-g*1.5,1.)),Lt=normalize(vec3(-.55,-.62,.62));
      float amt=mix(.26,.55,ink),df=dot(n,Lt)/Lt.z; c*=mix(1.,.80+.36*h.b,mix(.3,1.,ink)); c*=clamp(1.-amt+amt*df,.6,1.22); c*=1.+glint*1.3;
      c+=pow(max(dot(n,normalize(Lt+vec3(0.,0.,1.))),0.),38.)*h.b*mix(.035,.09,ink)*vec3(1.,.97,.9);
      o=vec4(clamp(c,0.,1.),h.a); }`);
  // The painting itself, in the same 3D space, underneath the strokes so no gap ever shows.
  const under = program(gl, FULL, `in vec2 uv; out vec4 o; uniform vec2 res; uniform vec4 f,pl; uniform vec3 cam; uniform float lay,vb,blank; uniform sampler2D T,S,M; ${NOISE}
    vec2 pic(vec3 P){ return vec2(P.x/P.z/pl.x+.5,pl.y-P.y/P.z); }
    void main(){ vec2 s=vec2(uv.x,1.-uv.y); float a=1.; if(lay<1.) a=smoothstep(0.,.10,lay*1.45-.42-s.x*.42-.10*sin(s.y*7.)-.22*fbm(s*vec2(res.x/res.y,1.)*5.)+.05); if(blank>.5){ o=vec4(a); return; }
      vec2 p=(s-.5)*res/f.z+vec2(f.x,-f.y); vec3 d=vec3(p.x,-p.y,1.),c; float tf=d.y<0.?(-1.-cam.y)/d.y:1e9,zf=cam.z+tf,zs=pl.z>0.?1./(vb-pl.y):1e9;
      if(zf<84.){ vec2 q=pic(cam+d*tf); c=zf>zs?texture(S,q).rgb:texture(T,q).rgb; } else { vec2 q=pic(cam+d*(84.-cam.z)); c=pl.z>0.?texture(S,q).rgb:texture(T,q).rgb; }
      if(zf>zs){ vec2 q=pic(cam+d*(zs-cam.z)); if(q.y<vb+.004) c=mix(c,texture(T,q).rgb,smoothstep(.35,.65,texture(M,q).r)); }
      o=vec4(c*a,a); }`);
  // ---- a sheet of eight brush marks: slope (rg), paint thickness (b), coverage (a) ----
  const brush = (() => {
    const w = 256, h = 96, K = 8, out = new Uint8Array(w * h * 4 * K), hs = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    const ns = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (hs(i, j) * (1 - a) + hs(i + 1, j) * a) * (1 - b) + (hs(i, j + 1) * (1 - a) + hs(i + 1, j + 1) * a) * b; };
    for (let n = 0; n < K; n++) {
      const H = new Float32Array(w * h), A = new Float32Array(w * h), dry = .25 + .6 * hs(n, 3), o = n * 53;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const X = x / (w - 1), wob = (ns(X * 2.2 + o, 7) - .5) * .22, Y = (y / (h - 1) * 2 - 1) - wob;
        // outline: rounded where the brush lands, swelling, then thinning as it lifts
        const land = Math.sqrt(clamp(1 - ((.13 - X) / .11) ** 2 * (X < .13 ? 1 : 0))), lift = 1 - .5 * smooth(.45, 1, X), half = .62 * land * lift * (.9 + .2 * ns(X * 5 + o, 21));
        const hair = ns(X * 1.6 + o, Y * 17 + 40) * .6 + ns(X * 3 + o, Y * 38 + 90) * .4; // bristles, long and continuous
        const tip = .8 + .19 * ns(o, Y * 13 + 60) - .1 * Math.abs(Y), edge = clamp((half - Math.abs(Y)) / .07), run = smooth(0, .05, tip - X), load = 1 - dry * smooth(.3, 1, X), bare = smooth(.1, .32, hair + load * .75 - .42);
        const a = clamp(edge * run * bare * (X > .015 ? 1 : 0)), lip = Math.exp(-((((half - Math.abs(Y)) - .1) / .07) ** 2)) * .42, heel = Math.exp(-(((X - .09) / .05) ** 2)) * .3, end = Math.exp(-(((tip - X - .05) / .035) ** 2)) * .22;
        A[y * w + x] = a; H[y * w + x] = a * (.28 + hair * .55 * (.6 + load * .4) + lip + heel + end);
      }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, j = (n * w * h + i) * 4, at = (a, b) => H[clamp(b, 0, h - 1) * w + clamp(a, 0, w - 1)]; out[j] = 127.5 + clamp((at(x + 1, y) - at(x - 1, y)) * 2.2, -1, 1) * 127; out[j + 1] = 127.5 + clamp((at(x, y + 1) - at(x, y - 1)) * 1.7, -1, 1) * 127; out[j + 2] = clamp(H[i]) * 255; out[j + 3] = A[i] * 255; }
    }
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA, w, h, K, 0, gl.RGBA, gl.UNSIGNED_BYTE, out); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v); return t;
  })();
  const u = pr.u, at = n => gl.getAttribLocation(pr.p, n), vaoS = gl.createVertexArray(), vaoF = gl.createVertexArray(); gl.bindVertexArray(vaoS);
  const rb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: N * 2 }, rnd), gl.STATIC_DRAW); gl.enableVertexAttribArray(at('rn')); gl.vertexAttribPointer(at('rn'), 2, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(at('rn'), 1);
  const point = (b, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); for (let i = 0; i < 3; i++) { const l = at(n + i); if (l < 0) continue; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, F * 4, i * 16); gl.vertexAttribDivisor(l, 1); } };
  // strokes are sorted by the depth buffer, so any stroke can pass in front of any other
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); const msaa = gl.getContextAttributes().antialias && gl.getParameter(gl.SAMPLES) > 1; gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); 

  const cache = {}, img = (n, x = 'jpg') => cache[n] ||= loadImage(`/assets/fly/${n}.${x}`);
  async function load(i) { if (signal.aborted) return; const p = PLACES[i]; if (!p.im) { const n = p.name ? 'parliament-sunset' : p.art, [photo, water, sky, mask, boats] = await Promise.all([img(n), p.boats && img(n + '-water'), p.layers && img(n + '-sky'), p.layers && img(n + '-mask'), p.boats && img(n + '-boats', 'png')]); p.im = { photo, sky, mask, boats, water: water || photo }; }
    if (signal.aborted) return; p.asp = p.name ? (tall ? .8 : 2.2) : p.im.photo.width / p.im.photo.height; p.tex ||= ['water', 'sky', 'mask', 'boats'].map(k => p.im[k] && texture(gl, p.im[k])).map((t, i, all) => t || all[0]); await new Promise(r => setTimeout(r, 20)); if (!signal.aborted) build(p); }
  const resize = () => { const d = Math.min(devicePixelRatio || 1, 2) * detail; W = cv.width = Math.round(cv.clientWidth * d); H = cv.height = Math.round(cv.clientHeight * d); const was = tall; tall = W / H < .9; if (was !== undefined && was !== tall) (async () => { for (let i = 0; i < 5; i++) if (PLACES[i].ok) await load(i); })(); };
  resize(); addEventListener('resize', resize, { signal }); adapt(resize);
  await Promise.all(['500 100px Jost', '600 100px Jost'].map(f => document.fonts.load(f, 'Dıllon Laird'))).catch(() => {});
  await load(ONLY ?? 0); if (ONLY === null) (async () => { for (let i = 1; i < 5; i++) await load(i); })();

  const eye = { x: 0, y: 0 }; let clock = 0;
  // paint one place: the painting itself, then its strokes on top
  function paint(i, prog, lay) {
    const p = PLACES[i], c = camera(i, prog), common = pg => { gl.useProgram(pg.p); gl.uniform2f(pg.u.res, W, H); gl.uniform4fv(pg.u.f, c.f); gl.uniform3fv(pg.u.cam, c.cam); gl.uniform4f(pg.u.pl, p.asp, p.vh, p.layers ? 1 : 0, c.fit); if (pg.u.mid) gl.uniform2fv(pg.u.mid, c.mid); gl.uniform1f(pg.u.lay, lay); ['T', 'S', 'M', 'K'].forEach((n, j) => { if (pg.u[n]) bind(gl, j, p.tex[j], pg.u[n]); }); };
    gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); if (msaa) gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.bindVertexArray(vaoF); common(under); gl.uniform1f(under.u.vb, p.vb || 1); gl.uniform1f(under.u.blank, p.name ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); if (msaa) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.bindVertexArray(vaoS); common(pr); point(p.buf, 'a'); gl.uniform1f(u.time, clock); gl.uniform1f(u.cut, msaa ? .12 : .5); gl.uniform4fv(u.boat, [0, 1, 2].flatMap(b => p.boats?.[b] || [0, 0, 0, 0]));
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D_ARRAY, brush); gl.uniform1i(u.brush, 4); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
  }
  if (signal.aborted) return;
  const secs = [...document.querySelectorAll('.place,.end')], lists = [...document.querySelectorAll('.panel')];
  let scr = scrollY, intro = REDUCED ? 1 : 0;
  function camera(i, prog) { const p = PLACES[i], f = tall ? p.tall : p.focus, scale = p.name ? W / p.asp : Math.max(H, W / p.asp) * 1.04, vw = W / scale / p.asp, vh = H / scale, wf = p.name ? { max: 0, mid: .5 } : frameWord(f[0], vw, p.ext, p.layers ? p.zt / .12 : p.zt), fx = p.name ? 0 : (wf.x - .5) * p.asp, fy = p.name ? .5 : clamp(f[1], vh / 2, 1 - vh / 2), sway = REDUCED ? 0 : 1;
    const amt = p.name ? 1.6 : 1, cz = Math.min((prog * p.dolly - (i && !p.name ? 1.2 : 0)) * (tall ? .6 : 1), wf.max * (.35 + .65 * prog)), cam = [cz * (wf.mid - .5) * p.asp + eye.x * .75 * amt + Math.sin(clock * .35) * .05 * sway, -eye.y * .2 * amt + Math.sin(clock * .6) * .025 * sway, cz], fr = [fx, p.vh - fy, scale, 0];
    return { f: fr, cam, fit: p.name ? 1 : Math.min(1, (vw - .05) / (p.ext[1] - p.ext[0])), mid: p.name ? [0, 0] : [(wf.mid - .5) * p.asp, p.vh - (p.word ? (tall ? p.tallWord : p.word)[0][2] : .43)] }; }
  loop(dt => {
    if (!REDUCED) clock += dt; intro = Math.min(1, intro + dt / (ONLY === null ? 3.6 : 2.4)); if (Math.abs(scrollY - scr) > innerHeight * 3) scr = scrollY; scr += (scrollY - scr) * (1 - Math.exp(-9 * dt));
    // the viewpoint drifts by itself, slowly, so the depth shows without any input
    eye.x = REDUCED ? 0 : Math.sin(clock * .23) * .55; eye.y = REDUCED ? 0 : Math.sin(clock * .17 + 1) * .4;
    if (ONLY !== null) { // inner page: one painting, and no work once it has scrolled away
      if (scrollY > innerHeight * .95) return;
      gl.viewport(0, 0, W, H); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT); paint(ONLY, .22 + clamp(scr / innerHeight) * .5, intro); return;
    }
    const vh = innerHeight, off = scrollY - scr, tops = secs.map(s => (s.getBoundingClientRect().top + off) / vh), hs = secs.map(s => s.offsetHeight / vh);
    lists.forEach(l => { const o = smooth(.62, .88, l.getBoundingClientRect().bottom / vh); l.style.opacity = o; l.style.visibility = o < .02 ? 'hidden' : ''; });
    let i = 0; tops.forEach((t, j) => { if (t < 0) i = j + 1; });
    const progOf = j => j ? clamp((.9 - tops[j - 1]) / (hs[j - 1] + .9)) : clamp(scr / vh);
    // the next painting is brushed over this one as its section scrolls up
    if (!PLACES[i].ok) i = 0; const next = tops[i] !== undefined && PLACES[i + 1].ok ? clamp((.97 - tops[i]) / .97) : 0;
    gl.viewport(0, 0, W, H); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    if (next < 1) paint(i, progOf(i), i ? 1 : intro); if (next > 0) paint(i + 1, progOf(i + 1), next);
  });
}
