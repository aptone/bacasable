// Rendu WebGL2.
// Passes : envoi des textures de la grille → chaîne de flou (émission pour le halo et la lumière portée,
// occupation pour l'ombrage d'ambiance) → composition finale à la résolution de l'écran :
// fond, liquides lissés avec reflet de surface, solides texturés et éclairés en relief, gaz flous,
// ondulation de l'air chaud, halo, tonemapping.
import { W, H } from '../grid.js';
import { alb, em, liq, gas, auxB, fillBuffers, allocBuffers } from './buffers.js';

let gl = null, cv = null, fallback = null;
let progs = {}, vao = null, sNear = null, sLin = null;
let tAlb, tEm, tLiq, tGas, tAux;
let emChain = [], occChain = [], emUp = [];
let hdr = false;
export let viewMode = 0;
export function setViewMode(v) { viewMode = v; }

const VS = `#version 300 es
layout(location=0) in vec2 p; out vec2 uv;
void main(){ uv = p*.5+.5; uv.y = 1.-uv.y; gl_Position = vec4(p,0,1); }`;

const DOWN = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D s; uniform vec2 px; uniform int occ;
vec4 f(vec2 u){ vec4 c = texture(s,u); if(occ==1) c = vec4(c.r); return c; }
void main(){ o = (f(uv)*4. + f(uv+vec2(-px.x,-px.y)) + f(uv+vec2(px.x,-px.y)) + f(uv+vec2(-px.x,px.y)) + f(uv+px))/8.; }`;

const UP = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D s; uniform sampler2D base; uniform vec2 px; uniform float k;
void main(){
  vec4 c = texture(s,uv+vec2(-px.x,0.))+texture(s,uv+vec2(px.x,0.))+texture(s,uv+vec2(0.,-px.y))+texture(s,uv+vec2(0.,px.y));
  c = c*2. + texture(s,uv+vec2(-px.x,-px.y))+texture(s,uv+vec2(px.x,-px.y))+texture(s,uv+vec2(-px.x,px.y))+texture(s,uv+vec2(px.x,px.y));
  c += texture(s,uv)*4.;
  o = (texture(base,uv) + c/16.*k)*.5;
}`;

const FINAL = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D alb, auxN, auxL, liq, gas, emL, bloom, ao;
uniform vec2 grid; uniform float time; uniform int mode; uniform vec2 res;

float h1(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int k=0;k<4;k++){ s+=a*vn(p); p=p*2.03+17.1; a*=.5; } return s; }

vec3 background(vec2 u){
  vec3 top = vec3(.110,.141,.200), bot = vec3(.051,.067,.090);
  vec3 c = mix(top, bot, smoothstep(0.,1.,u.y));
  c += vec3(.59,.75,1.)*.06*exp(-dot(u-vec2(.5,-.1),u-vec2(.5,-.1))*2.2);
  vec2 g = u*grid/8.; vec2 d = abs(fract(g)-.5);
  c += .012*smoothstep(.47,.5,max(d.x,d.y));
  return c;
}
float occAt(vec2 u){ return texture(auxL,u).r; }

void main(){
  vec2 gp = uv*grid;
  if(mode!=0){
    vec4 a = texture(alb,uv);
    vec3 c = mix(vec3(.027,.035,.047), a.rgb, a.a);
    vec3 b = texture(bloom,uv).rgb;
    o = vec4(c + b*.35, 1.);
    return;
  }
  // ondulation de l'air au-dessus des zones chaudes
  float heat = texture(auxL,uv).g;
  vec2 wob = vec2(vn(gp*.35+vec2(0.,time*2.3))-.5, vn(gp*.35+vec2(9.,time*1.9))-.5);
  vec2 u = uv + wob*heat*1.6/grid;
  gp = u*grid;

  vec3 col = background(u);

  // liquides : alpha prémultiplié lissé, surface nette, reflet et miroitement
  vec4 L = texture(liq,u);
  float la = smoothstep(.18,.42,L.a);
  if(la>0.){
    vec3 lc = L.rgb/max(L.a,1e-3);
    float above = texture(liq,u-vec2(0.,1.2/grid.y)).a;
    float solidAbove = texture(alb,u-vec2(0.,1.2/grid.y)).a;
    float surf = smoothstep(.3,.05,above)*la*(1.-solidAbove);
    float sh = vn(gp*vec2(.6,1.4)+vec2(time*.7,time*.3));
    vec3 behind = background(u + vec2(sh-.5,0.)*2./grid);
    float alpha = clamp(L.a*1.15,0.,1.);
    vec3 liqc = mix(behind, lc*(.92+.16*sh), alpha);
    liqc += vec3(.85,.95,1.)*surf*.35;
    col = mix(col, liqc, la);
  }

  // solides et poudres
  vec4 A = texture(alb,u);
  if(A.a>0.){
    vec4 X = texture(auxN,u);
    int pat = int(X.b*255./16.+.5);
    float rnd = X.a;
    vec2 f = fract(gp), ci = floor(gp);
    float tex = 1.;
    if(pat==1){ tex = .82 + .3*h1(floor(gp*3.)+ci*.13) ; tex *= .94+.12*h1(ci); }
    else if(pat==2){ float n=fbm(gp*.28); tex = .78+.38*n; tex *= 1.-.25*smoothstep(.04,.0,abs(fbm(gp*.12+3.)-.5)); }
    else if(pat==3){ float n=fbm(gp*vec2(.08,.6)); tex = .86+.12*sin(gp.y*2.1+n*9.)+.06*vn(gp*vec2(.3,3.)); }
    else if(pat==4){ tex = .9+.12*vn(gp*vec2(.12,5.))+.05*h1(ci); }
    else if(pat==5){ tex = 1.+.18*smoothstep(.85,1.,sin((gp.x+gp.y)*.35)); }
    else if(pat==6){ tex = .85+.3*fbm(gp*.25+vec2(0.,time*.15)); }
    else if(pat==8){ tex = .92+.08*vn(gp*vec2(.05,.8)); }
    else if(pat==9){ float b = length(f-.5); tex = 1.05-.25*smoothstep(.25,.5,b)+.08*h1(ci); }
    else { tex = .93+.14*rnd; }
    // relief : normale tirée de l'occupation lissée, lumière venant d'en haut à gauche
    vec2 e = vec2(.8/grid.x,0.), e2 = vec2(0.,.8/grid.y);
    vec2 grad = vec2(occAt(u+e)-occAt(u-e), occAt(u+e2)-occAt(u-e2));
    vec3 n = normalize(vec3(-grad*2.2, 1.));
    vec3 Ld = normalize(vec3(-.45,-.75,.75));
    float dif = .55 + .55*max(dot(n,Ld),0.);
    float spec = pow(max(dot(reflect(-Ld,n),vec3(0,0,1)),0.), pat==4||pat==5 ? 24. : 60.) * (pat==4?.55:pat==5?.7:.12);
    // ombrage d'ambiance : l'intérieur des tas et des blocs est plus sombre
    float occB = texture(ao,u).r;
    float amb = 1. - .5*smoothstep(.45,.95,occB);
    vec3 light = texture(bloom,u).rgb;
    vec3 sc = A.rgb*tex*dif*amb + spec + A.rgb*light*1.2;
    col = mix(col, sc, A.a);
  }

  // gaz et flammes, flous
  vec4 G = texture(gas,u);
  float gn = .75 + .5*vn(gp*.4 + vec2(time*.4,-time*.9));
  col = col*(1.-G.a*gn) + G.rgb*gn;

  // émission nette + halo
  vec3 e1 = texture(emL,u).rgb;
  vec3 bl = texture(bloom,u).rgb;
  col += e1*.85 + bl*1.6;

  // tonemapping filmique et vignettage
  col = col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
  vec2 v = uv-.5; col *= 1.-.28*dot(v,v);
  o = vec4(pow(clamp(col,0.,1.),vec3(.92)),1.);
}`;

function sh(type, src) {
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}
function prog(fs) {
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let k = 0; k < n; k++) { const a = gl.getActiveUniform(p, k); u[a.name] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}
function tex(w, h, fmt) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  if (fmt === 'hdr') gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function target(w, h) {
  const t = tex(w, h, hdr ? 'hdr' : 'ldr'), fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  return { t, fb, w, h };
}

export function initRender(canvas) {
  cv = canvas;
  gl = canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
  if (!gl) { fallback = canvas.getContext('2d'); return false; }
  hdr = !!gl.getExtension('EXT_color_buffer_float');
  progs.down = prog(DOWN); progs.up = prog(UP); progs.final = prog(FINAL);
  vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  sNear = gl.createSampler(); gl.samplerParameteri(sNear, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.samplerParameteri(sNear, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  sLin = gl.createSampler(); gl.samplerParameteri(sLin, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.samplerParameteri(sLin, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  for (const s of [sNear, sLin]) { gl.samplerParameteri(s, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.samplerParameteri(s, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  return true;
}

// À appeler après alloc() de la grille.
export function sizeRender() {
  allocBuffers();
  if (!gl) return;
  [tAlb, tEm, tLiq, tGas, tAux] = [0, 0, 0, 0, 0].map(() => tex(W, H, 'ldr'));
  emChain = []; occChain = []; emUp = [];
  let w = W, h = H;
  for (let k = 0; k < 4; k++) { w = Math.max(1, Math.ceil(w / 2)); h = Math.max(1, Math.ceil(h / 2)); emChain.push(target(w, h)); occChain.push(target(w, h)); }
  for (let k = 0; k < 3; k++) emUp.push(target(emChain[k].w, emChain[k].h));
}

function upload(t, data) {
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, data);
}
function bindTex(unit, t, sampler, loc) {
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.bindSampler(unit, sampler); gl.uniform1i(loc, unit);
}
function pass(fb, w, h) { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); }

function downChain(src, srcW, srcH, chain, occ) {
  const P = progs.down; gl.useProgram(P.p);
  let s = src, sw = srcW, shh = srcH;
  for (const tg of chain) {
    bindTex(0, s, sLin, P.u.s); gl.uniform2f(P.u.px, 1 / sw, 1 / shh); gl.uniform1i(P.u.occ, occ && s === src ? 1 : 0);
    pass(tg.fb, tg.w, tg.h); s = tg.t; sw = tg.w; shh = tg.h;
  }
}

export function render(time) {
  fillBuffers(viewMode);
  if (!gl) { drawFallback(); return; }
  upload(tAlb, alb); upload(tEm, em); upload(tLiq, liq); upload(tGas, gas); upload(tAux, auxB);
  // halo / lumière : flou descendant puis remontée additive
  downChain(tEm, W, H, emChain, false);
  const P = progs.up; gl.useProgram(P.p);
  let small = emChain[3];
  for (let k = 2; k >= 0; k--) {
    bindTex(0, small.t, sLin, P.u.s); bindTex(1, emChain[k].t, sLin, P.u.base);
    gl.uniform2f(P.u.px, 1 / small.w, 1 / small.h); gl.uniform1f(P.u.k, 1.0);
    pass(emUp[k].fb, emUp[k].w, emUp[k].h); small = emUp[k];
  }
  // ombrage d'ambiance : occupation floutée
  downChain(tAux, W, H, occChain.slice(0, 2), true);
  // composition
  const F = progs.final; gl.useProgram(F.p);
  bindTex(0, tAlb, sNear, F.u.alb);
  bindTex(1, tAux, sNear, F.u.auxN);
  bindTex(2, tAux, sLin, F.u.auxL);
  bindTex(3, tLiq, sLin, F.u.liq);
  bindTex(4, tGas, sLin, F.u.gas);
  bindTex(5, tEm, sLin, F.u.emL);
  bindTex(6, emUp[0].t, sLin, F.u.bloom);
  bindTex(7, occChain[1].t, sLin, F.u.ao);
  gl.uniform2f(F.u.grid, W, H); gl.uniform1f(F.u.time, time / 1000); gl.uniform1i(F.u.mode, viewMode); gl.uniform2f(F.u.res, cv.width, cv.height);
  pass(null, cv.width, cv.height);
}

// Repli sans WebGL2 : couleurs de base et émission, sans effets.
let fbC = null, fbX = null, fbImg = null;
function drawFallback() {
  if (!fbC || fbC.width !== W) { fbC = document.createElement('canvas'); fbC.width = W; fbC.height = H; fbX = fbC.getContext('2d'); fbImg = fbX.createImageData(W, H); }
  const d = fbImg.data;
  for (let p = 0; p < d.length; p += 4) {
    const a = alb[p + 3] / 255, la = liq[p + 3] / 255, ga = gas[p + 3] / 255;
    let r = 14 * (1 - la) + liq[p], g = 17 * (1 - la) + liq[p + 1], b = 22 * (1 - la) + liq[p + 2];
    r = r * (1 - a) + alb[p] * a; g = g * (1 - a) + alb[p + 1] * a; b = b * (1 - a) + alb[p + 2] * a;
    r = r * (1 - ga) + gas[p] + em[p]; g = g * (1 - ga) + gas[p + 1] + em[p + 1]; b = b * (1 - ga) + gas[p + 2] + em[p + 2];
    d[p] = r; d[p + 1] = g; d[p + 2] = b; d[p + 3] = 255;
  }
  fbX.putImageData(fbImg, 0, 0);
  fallback.imageSmoothingEnabled = false;
  fallback.drawImage(fbC, 0, 0, cv.width, cv.height);
}
