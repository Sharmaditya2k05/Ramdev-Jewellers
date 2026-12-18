/* The walk-through showroom: a small 3D room with the showroom pieces on wall displays. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const stage = document.querySelector('[data-walk]');
const pieces = JSON.parse(stage.dataset.pieces);
const $ = (s) => stage.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#EFECE6');
scene.fog = new THREE.Fog('#EFECE6', 16, 34);
const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 60);
camera.rotation.order = 'YXZ';

const W = 6, D = 5, H = 4;                   // half width, half depth, height of the room
const INK = '#141414', GOLD = '#B8965A', TEAL = '#163F4A', WOOD = '#B98A4E', WALL = '#F4F1EA';
const mat = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...o });
const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); scene.add(b); return b; };
const loader = new THREE.TextureLoader();
const tex = (src, done) => loader.load(src, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; done && done(t); });

/* lettering drawn on a canvas so it uses the site's own typeface */
function lettering(lines, w, h, bg, scale = 256) {
  const c = document.createElement('canvas'); c.width = w * scale; c.height = h * scale;
  const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l) => {
    g.font = `${l.size * scale}px ${l.font || 'Marcellus, serif'}`; g.fillStyle = l.color;
    if (l.track) g.letterSpacing = `${l.track * scale}px`; else g.letterSpacing = '0px';
    g.fillText(l.text, c.width / 2 + (l.track ? l.track * scale / 2 : 0), l.y * scale, c.width * 0.94);
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const plane = (w, h, map, o) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, ...o }));

/* ── the room ── */
scene.add(new THREE.HemisphereLight('#ffffff', '#cfc6b6', 2.1));
[[0, 3.0, 0], [0, 3.0, -3.2], [0, 3.0, 3.2], [0, 4.4, 8]].forEach((p) => { const l = new THREE.PointLight('#FFE9C4', 9, 13, 1.6); l.position.set(...p); scene.add(l); });

const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * W, 2 * D), mat('#6E5236', { roughness: 0.55 }));
floor.rotation.x = -Math.PI / 2; scene.add(floor);
const street = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), mat('#D9D4CA'));
street.rotation.x = -Math.PI / 2; street.position.set(0, -0.02, D + 15); scene.add(street);
const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 6.2), mat(TEAL, { roughness: 1 }));
rug.rotation.x = -Math.PI / 2; rug.position.y = 0.01; scene.add(rug);
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * W, 2 * D), mat('#FAFAF7'));
ceil.rotation.x = Math.PI / 2; ceil.position.y = H; scene.add(ceil);
const wall = mat(WALL);
box(0.2, H, 2 * D, wall, -W - 0.1, H / 2, 0); box(0.2, H, 2 * D, wall, W + 0.1, H / 2, 0);
box(2 * W + 0.4, H, 0.2, wall, 0, H / 2, -D - 0.1);
/* skirting in ink, a quiet line round the room */
box(0.03, 0.12, 2 * D, mat(INK), -W + 0.015, 0.06, 0); box(0.03, 0.12, 2 * D, mat(INK), W - 0.015, 0.06, 0); box(2 * W, 0.12, 0.03, mat(INK), 0, 0.06, -D + 0.015);

/* shopfront: two piers, a lintel, the name over the door */
const DOOR = 1.5, FH = 5;
box(W - DOOR + 0.2, FH, 0.3, wall, -(W + DOOR + 0.2) / 2, FH / 2, D + 0.15);
box(W - DOOR + 0.2, FH, 0.3, wall, (W + DOOR + 0.2) / 2, FH / 2, D + 0.15);
box(2 * DOOR, FH - 2.9, 0.3, wall, 0, 2.9 + (FH - 2.9) / 2, D + 0.15);
box(2 * DOOR + 0.16, 0.08, 0.36, mat(INK), 0, 2.9, D + 0.15);
box(0.08, 2.9, 0.36, mat(INK), -DOOR, 1.45, D + 0.15); box(0.08, 2.9, 0.36, mat(INK), DOOR, 1.45, D + 0.15);
const band = box(8.6, 1.25, 0.08, mat(INK, { roughness: 0.6 }), 0, 3.85, D + 0.33);
/* two window cases on the shopfront */
[-3.6, 3.6].forEach((x) => { box(2.1, 1.9, 0.06, mat(TEAL, { roughness: 1 }), x, 1.75, D + 0.32); box(2.26, 2.06, 0.04, mat(WOOD, { roughness: 0.5 }), x, 1.75, D + 0.3); });

const displays = [];
function build() {
  const sign = plane(8.4, 1.1, lettering([
    { text: 'RAMDEV JEWELLERS', size: 0.5, y: 0.5, color: GOLD, track: 0.12 },
  ], 8.4, 1.1));
  sign.position.set(0, 3.85, D + 0.38); scene.add(sign);
  const inside = plane(4.2, 0.55, lettering([{ text: 'RAMDEV JEWELLERS', size: 0.3, y: 0.3, color: GOLD, track: 0.1 }], 4.2, 0.55));
  inside.position.set(0, 3.25, -D + 0.02); scene.add(inside);
  tex('/brand/logo.png', (t) => { const l = plane(1.5, 1.5 * t.image.height / t.image.width, t); l.position.set(0, 2.1, -D + 0.02); scene.add(l); });

  /* where each display hangs: [x, z, the way it faces] */
  const zs = [3.1, 1.0, -1.1, -3.2];
  const spots = [...zs.map((z) => [-W, z, 1, 0]), [-3.5, -D, 0, 1], [3.5, -D, 0, 1], ...zs.slice().reverse().map((z) => [W, z, -1, 0])];
  const slots = [...[-3.6, 3.6].map((x) => [x, D + 0.36, 0, 1])];   // shopfront windows show the first two pieces as well
  pieces.forEach((p, i) => {
    const [x, z, nx, nz] = spots[i % spots.length];
    const g = new THREE.Group();
    g.position.set(x, 1.72, z); g.rotation.y = Math.atan2(nx, nz);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.7, 0.09), mat(WOOD, { roughness: 0.5 })); frame.position.z = 0.045;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 1.54), mat(TEAL, { roughness: 1 })); board.position.z = 0.095;
    const label = plane(1.2, 0.3, lettering([
      { text: p.no, size: 0.07, y: 0.09, color: '#8A8780', font: '"Hanken Grotesk", sans-serif', track: 0.02 },
      { text: p.name, size: 0.1, y: 0.2, color: INK },
    ], 1.2, 0.3)); label.position.set(0, -1.06, 0.02);
    g.add(frame, board, label);
    tex(p.src, (t) => {
      const a = t.image.height / t.image.width, w = a > 1 ? 1.02 / a : 1.02;
      const n = plane(w, w * a, t); n.position.z = 0.11; g.add(n);
      if (i < slots.length) { const s = plane(w * 1.25, w * a * 1.25, t); s.position.set(slots[i][0], 1.75, slots[i][1]); scene.add(s); }
    });
    frame.userData.i = board.userData.i = i;
    scene.add(g);
    displays.push({ p, hit: [frame, board], at: new THREE.Vector3(x + nx * 2.7, 1.6, z + nz * 2.7), yaw: Math.atan2(nx, nz) });
  });
}

/* ── moving about ── */
const pos = new THREE.Vector3(0, 1.6, 12.5); let yaw = 0, pitch = 0.06;
let fly = null, current = -1, entered = false;
const keys = new Set();
function clamp() {
  if (pos.z > D - 0.5 && pos.z < D + 0.9) pos.x = Math.max(-DOOR + 0.5, Math.min(DOOR - 0.5, pos.x));   // in the doorway
  else if (pos.z <= D - 0.5) { pos.x = Math.max(-W + 0.9, Math.min(W - 0.9, pos.x)); pos.z = Math.max(-D + 0.9, pos.z); }
  else { pos.x = Math.max(-7, Math.min(7, pos.x)); pos.z = Math.min(16, pos.z); }
}
function go(to, toYaw, then) {
  let d = ((toYaw - yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  fly = { from: pos.clone(), to, y0: yaw, dy: d, p0: pitch, t: 0, dur: calm ? 0.001 : Math.min(2.4, 0.7 + pos.distanceTo(to) * 0.14), then };
}
function visit(i) {
  current = (i + displays.length) % displays.length;
  const d = displays[current];
  const show = () => {
    $('[data-w-no]').textContent = d.p.no; $('[data-w-name]').textContent = d.p.name; $('[data-w-spec]').textContent = d.p.spec;
    $('[data-w-try]').href = `/try-on?piece=${d.p.slug}`; $('[data-w-ask]').href = d.p.href;
    $('[data-w-card]').hidden = false;
  };
  $('[data-w-card]').hidden = true;
  /* from the street, come in through the door before turning to the wall */
  if (pos.z > D - 0.4) go(new THREE.Vector3(0, 1.6, D - 1.4), 0, () => go(d.at, d.yaw, show)); else go(d.at, d.yaw, show);
}
function enter() {
  entered = true; $('[data-w-intro]').hidden = true; $('[data-w-hint]').hidden = false;
  go(new THREE.Vector3(0, 1.6, 2.6), 0);
}
$('[data-w-enter]').addEventListener('click', enter);
$('[data-w-next]').addEventListener('click', () => visit(current + 1));
$('[data-w-prev]').addEventListener('click', () => visit(current - 1));
$('[data-w-close]').addEventListener('click', () => { $('[data-w-card]').hidden = true; });

const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let drag = null;
const cv = renderer.domElement;
cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
  if (!entered || fly) return;
  yaw += dx * 0.004; pitch = Math.max(-0.6, Math.min(0.6, pitch + dy * 0.003));
});
cv.addEventListener('pointerup', (e) => {
  const tap = drag && drag.moved < 8; drag = null;
  if (!tap || fly) return;
  if (!entered) return enter();
  const r = cv.getBoundingClientRect();
  ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(displays.flatMap((d) => d.hit))[0];
  if (hit) return visit(hit.object.userData.i);
  const f = ray.intersectObject(floor)[0];   // tap the floor to walk there
  if (f) { $('[data-w-card]').hidden = true; const to = new THREE.Vector3(f.point.x, 1.6, f.point.z); to.x = Math.max(-W + 0.9, Math.min(W - 0.9, to.x)); to.z = Math.max(-D + 0.9, Math.min(D - 0.9, to.z)); go(to, yaw); }
});
addEventListener('keydown', (e) => {
  if (!entered || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  const k = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { keys.add(k); e.preventDefault(); $('[data-w-card]').hidden = true; }
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());

function size() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 78 : 62; camera.updateProjectionMatrix();
}
new ResizeObserver(size).observe(stage); size();

let last = performance.now();
function frame(now) {
  const real = (now - last) / 1000, dt = Math.min(0.05, real); last = now;
  if (fly) {
    fly.t = Math.min(1, fly.t + Math.min(real, 0.5) / fly.dur);
    const k = fly.t < 0.5 ? 2 * fly.t * fly.t : 1 - Math.pow(-2 * fly.t + 2, 2) / 2;
    pos.lerpVectors(fly.from, fly.to, k); yaw = fly.y0 + fly.dy * k; pitch = fly.p0 * (1 - k);
    if (fly.t === 1) { const then = fly.then; fly = null; then && then(); }
  } else if (keys.size) {
    const turn = (keys.has('arrowleft') ? 1 : 0) - (keys.has('arrowright') ? 1 : 0);
    yaw += turn * 1.6 * dt;
    const f = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
    const s = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0);
    pos.x += (-Math.sin(yaw) * f + Math.cos(yaw) * s) * 2.6 * dt; pos.z += (-Math.cos(yaw) * f - Math.sin(yaw) * s) * 2.6 * dt;
    clamp();
  }
  camera.position.copy(pos); camera.rotation.set(-pitch, yaw, 0);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
(document.fonts ? Promise.all([document.fonts.load('80px Marcellus'), document.fonts.load('40px "Hanken Grotesk"')]) : Promise.resolve())
  .catch(() => {}).then(() => { build(); stage.classList.add('ready'); requestAnimationFrame(frame); });
