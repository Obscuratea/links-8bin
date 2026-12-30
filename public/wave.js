// The wave at the bottom, the same one on 8bin.net, links and projects: a wave of light with rows of glass tiles in front.
(() => {
  const canvas = document.getElementById('wave');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  if (!gl) return; // the page is fine without it
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const FRAG = `#version 300 es
precision highp float;
uniform vec2 size; uniform float dpr, time;
out vec4 color;
const float TAU = 6.2831853;
const vec3 BASE = vec3(13, 11, 20) / 255., GLASS = vec3(24, 19, 36) / 255., VIOLET = vec3(122, 72, 230) / 255., PINK = vec3(222, 62, 122) / 255.;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// Violet on the left, pink on the right, like the mark.
vec3 hue(float x) { return mix(VIOLET, PINK, smoothstep(.12, .88, x / size.x)); }

// One big wave and one smaller, faster one. 0 at its top edge, 1 at its bottom edge.
float ribbon(vec2 p) {
  float big = max(size.x, 720.);
  float mid = size.y * (size.x < 700. ? .79 : .74) + size.y * .085 * sin(TAU * (p.x / big - time / 26.)) + size.y * .04 * sin(TAU * (p.x / big * 2.3 + time / 17.) + 1.);
  return (p.y - mid) / (size.y * (size.x < 700. ? .42 : .5)) + .5; }

vec3 light(vec2 p) { float t = (ribbon(p) - .5) * 2.5; return mix(BASE, hue(p.x), .8 * exp(-t * t)); }

vec3 surface(vec2 p) {
  vec3 back = light(p);
  float H = size.x < 700. ? 26. : 34., GAP = size.x < 700. ? 5. : 6., W = H * 3.4;
  float row = floor(p.y / (H + GAP)), y = (row + .5) * (H + GAP), off = hash(vec2(row, 7.)) * 9., x = p.x / W + off;
  float i = floor(x), cut = i + (hash(vec2(i, row)) - .5) * .62;
  float end = i + 1. + (hash(vec2(i + 1., row)) - .5) * .62;
  if (x < cut) { i -= 1.; end = cut; cut = i + (hash(vec2(i, row)) - .5) * .62; }
  else if (x >= end) { i += 1.; cut = end; end = i + 1. + (hash(vec2(i + 1., row)) - .5) * .62; }
  vec2 c = vec2(((cut + end) * .5 - off) * W, y);
  float t = ribbon(c), e = min(t, 1. - t);
  float show = smoothstep(-.04, .16, e + (hash(vec2(i, row + 40.)) - .5) * .14), grow = .7 + .3 * show;
  vec2 b = vec2((end - cut) * W - GAP, H) * grow * .5; float r = H * .28 * grow;
  vec2 q = abs(p - c) - b + r;
  float edge = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r, px = .5 / dpr;
  // The closer the middle of the wave, the more tiles light up.
  float th = hash(vec2(i + 3., row + 11.)), on = smoothstep(th - .04, th + .04, e * 1.5 - .3), tint = smoothstep(th - .3, th + .1, e * 2.);
  vec3 h = hue(c.x), col = mix(back, GLASS, .55);
  col = mix(col, h, .3 * tint);
  col = mix(col, mix(h, vec3(1), .14 * smoothstep(b.y * .1, -b.y, p.y - c.y)), on);
  col = mix(col, vec3(1), mix(.11, .3, on) * smoothstep(-1. - px, -1. + px, edge));
  return mix(back, col, show * (1. - smoothstep(-px, px, edge)));
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
  color = vec4(surface(p) + (hash(gl_FragCoord.xy) - .5) / 255., 1); // a little noise hides the steps in the soft light
}`;
  const program = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID==1?3:-1,gl_VertexID==2?3:-1),0,1);}'], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(program, s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const u = (n) => gl.getUniformLocation(program, n), SIZE = u('size'), DPR = u('dpr'), TIME = u('time');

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
