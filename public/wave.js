// The wave of pills, the same one as on 8bin.net. Where a pill sits in the wave decides its place in a list of colours.
(() => {
  const canvas = document.getElementById('wave');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  if (!gl) return; // the page is fine without it
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  // It starts and ends in grey, so the wave fades out at both edges.
  const LIST = ['#313244', '#74c7ec', '#b4befe', '#f38ba8', '#fab387', '#f9e2af', '#313244'];
  const lab = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4));
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
  };
  const FRAG = `#version 300 es
precision highp float;
uniform vec2 size; uniform float dpr, time; uniform vec3 list[7];
out vec4 color;
const float TAU = 6.2831853;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 rgb(vec3 c) { // from OKLab
  float l = c.x + .3963377774 * c.y + .2158037573 * c.z, m = c.x - .1055613458 * c.y - .0638541728 * c.z, s = c.x - .0894841775 * c.y - 1.291485548 * c.z;
  l *= l * l; m *= m * m; s *= s * s;
  vec3 v = clamp(vec3(4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s), 0., 1.);
  return mix(v * 12.92, 1.055 * pow(v, vec3(1. / 2.4)) - .055, step(.0031308, v)); }
vec3 pick(int i) { return list[clamp(i, 0, 6)]; }

// A wide band: one big wave and one smaller, faster one. 0 at its top edge, 1 at its bottom edge.
float ribbon(vec2 p) {
  float big = max(size.x, 720.);
  float mid = size.y * (size.x < 700. ? .79 : .74) + size.y * .085 * sin(TAU * (p.x / big - time / 26.)) + size.y * .04 * sin(TAU * (p.x / big * 2.3 + time / 17.) + 1.);
  return (p.y - mid) / (size.y * (size.x < 700. ? .42 : .5)) + .5; }

vec3 surface(vec2 p) {
  // Pills: rows of them, each one flat colour from the list. They shrink away towards the edges of the band.
  float H = size.x < 700. ? 20. : 26., GAP = 6., W = H * 3.6;
  float row = floor(p.y / (H + GAP)), y = (row + .5) * (H + GAP), x = p.x / W + hash(vec2(row, 7.)) * 9.;
  float i = floor(x), cut = i + (hash(vec2(i, row)) - .5) * .62;
  float end = i + 1. + (hash(vec2(i + 1., row)) - .5) * .62;
  if (x < cut) { i -= 1.; end = cut; cut = i + (hash(vec2(i, row)) - .5) * .62; }
  else if (x >= end) { i += 1.; cut = end; end = i + 1. + (hash(vec2(i + 1., row)) - .5) * .62; }
  float off = hash(vec2(row, 7.)) * 9.;
  vec2 c = vec2(((cut + end) * .5 - off) * W, y);
  float t = ribbon(c), e = min(t, 1. - t);
  float grow = smoothstep(-.06, .2, e + (hash(vec2(i, row + 40.)) - .5) * .12);
  float h = H * grow, w = max(h, ((end - cut) * W - GAP) * grow);
  vec2 d = abs(p - c) - vec2((w - h) * .5, 0.);
  float edge = length(max(d, 0.)) - h * .5;
  // Between two colours a pill takes one or the other, never a mix, except for the moment it changes over.
  float k = clamp(t, 0., 1.) * 6., n = floor(k), th = .12 + .76 * hash(vec2(i + 3., row + 11.));
  vec3 col = mix(pick(int(n)), pick(int(n) + 1), smoothstep(th - .025, th + .025, k - n));
  return mix(vec3(30, 30, 46) / 255., rgb(col), (1. - smoothstep(-.5 / dpr, .5 / dpr, edge)) * step(.5, h));
}
void main() { color = vec4(surface(vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr), 1); }`;
  const program = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID==1?3:-1,gl_VertexID==2?3:-1),0,1);}'], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(program, s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const u = (n) => gl.getUniformLocation(program, n), SIZE = u('size'), DPR = u('dpr'), TIME = u('time');
  gl.uniform3fv(u('list'), LIST.flatMap(lab));

  let seen = false, id = 0, clock = 8, then = 0;
  function draw() { gl.uniform1f(TIME, clock); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function frame(now) {
    clock += Math.min(.1, (now - then) / 1000); then = now; draw();
    id = requestAnimationFrame(frame);
  }
  /** Runs only while it is on screen and motion is welcome. */
  function run() {
    cancelAnimationFrame(id); id = 0;
    if (!seen) return;
    draw();
    if (!calm.matches) { then = performance.now(); id = requestAnimationFrame(frame); }
  }
  new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (!w || !h) return;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(SIZE, w, h); gl.uniform1f(DPR, dpr); draw();
  }).observe(canvas);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(canvas);
  calm.addEventListener('change', run);
})();
