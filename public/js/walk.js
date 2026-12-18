/* The walk-through showroom: a small 3D room with the showroom pieces on lit wall displays. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const stage = document.querySelector('[data-walk]');
const pieces = JSON.parse(stage.dataset.pieces);
const $ = (s) => stage.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(innerWidth, innerHeight) < 600;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 80);
camera.rotation.order = 'YXZ';
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const W = 6, D = 5, H = 3.8;                 // half width, half depth, height of the room
const INK = '#141414', GOLD = '#C9A561', TEAL = '#163F4A';
const ISLE = { x: 0.95, z0: -2.5, z1: 1.3 };   // the glass counter in the middle of the room

/* ── drawn textures ── */
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
function texOf(c, rx, ry) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); }
  return t;
}
function speckle(g, w, h, n, a, dark = true) {
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${dark ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
}
const marble = () => canvas(1024, 1024, (g, w, h) => {
  g.fillStyle = '#D9D0C1'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {              // soft clouds
    const x = Math.random() * w, y = Math.random() * h, r = 120 + Math.random() * 260;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${i % 2 ? '255,252,246' : '196,186,170'},.22)`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < 34; i++) {              // veins
    let x = Math.random() * w, y = Math.random() * h; const a = Math.random() * Math.PI;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 9; k++) { x += Math.cos(a + (Math.random() - 0.5) * 1.3) * 70; y += Math.sin(a + (Math.random() - 0.5) * 1.3) * 70; g.lineTo(x, y); }
    g.strokeStyle = `rgba(${i % 3 ? '120,108,92' : '176,140,84'},${0.14 + Math.random() * 0.24})`; g.lineWidth = 0.6 + Math.random() * 2.2; g.stroke();
  }
  speckle(g, w, h, 5000, 0.05);
  g.strokeStyle = 'rgba(96,86,72,.55)'; g.lineWidth = 3;   // joints: four slabs to a tile
  g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
});
const plaster = () => canvas(256, 1024, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);          // the cove light washes the top of the wall
  gr.addColorStop(0, '#FFF6E4'); gr.addColorStop(0.16, '#F3ECDF'); gr.addColorStop(0.75, '#E7DFD1'); gr.addColorStop(1, '#CFC6B7');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, 0.03); speckle(g, w, h, 3000, 0.04, false);
});
const walnut = () => canvas(512, 512, (g, w, h) => {
  g.fillStyle = '#4A3122'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * w; g.strokeStyle = `rgba(${Math.random() < 0.5 ? '24,14,8' : '120,84,56'},${Math.random() * 0.22})`; g.lineWidth = 0.5 + Math.random() * 1.6;
    g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (Math.random() - 0.5) * 18, h * 0.3, x + (Math.random() - 0.5) * 18, h * 0.7, x + (Math.random() - 0.5) * 10, h); g.stroke();
  }
  g.fillStyle = 'rgba(0,0,0,.4)'; for (let x = 0; x < w; x += 128) g.fillRect(x, 0, 2, h);   // panel joints
});
const velvet = () => canvas(512, 512, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h * 0.3, 20, w / 2, h * 0.45, w * 0.8);   // a spot from above
  gr.addColorStop(0, '#2E7384'); gr.addColorStop(0.45, '#1A4C59'); gr.addColorStop(1, '#0B242C');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); speckle(g, w, h, 9000, 0.1); speckle(g, w, h, 4000, 0.05, false);
  const e = g.createLinearGradient(0, 0, 0, 40); e.addColorStop(0, 'rgba(0,0,0,.55)'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(0, 0, w, 40);   // shadow of the frame
});
const paving = () => canvas(512, 512, (g, w, h) => {
  g.fillStyle = '#8F8A82'; g.fillRect(0, 0, w, h); speckle(g, w, h, 16000, 0.12); speckle(g, w, h, 8000, 0.08, false);
  g.strokeStyle = 'rgba(40,36,32,.6)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
});
const stone = () => canvas(512, 512, (g, w, h) => {
  g.fillStyle = '#23201D'; g.fillRect(0, 0, w, h); speckle(g, w, h, 14000, 0.22); speckle(g, w, h, 9000, 0.06, false);
  g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
});
const glow = (inner, shape = 'pool') => canvas(256, 256, (g, w, h) => {
  const gr = shape === 'pool' ? g.createRadialGradient(w / 2, h * 0.3, 0, w / 2, h * 0.5, w * 0.5) : g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, inner); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (shape === 'pool') { g.globalCompositeOperation = 'destination-in'; const m = g.createLinearGradient(0, 0, 0, h); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.12, '#000'); g.fillStyle = m; g.fillRect(0, 0, w, h); }
});
const sky = () => canvas(16, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9FB7CC'); gr.addColorStop(0.55, '#DCE4E8'); gr.addColorStop(1, '#EFE9DF');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
scene.background = texOf(sky());

/* lettering drawn on a canvas so it uses the site's own typeface */
function lettering(lines, w, h, scale = 256) {
  return texOf(canvas(w * scale, h * scale, (g, cw) => {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l) => {
      g.font = `${l.size * scale}px ${l.font || 'Marcellus, serif'}`; g.fillStyle = l.color; g.letterSpacing = `${(l.track || 0) * scale}px`;
      if (l.glow) { g.shadowColor = l.glow; g.shadowBlur = 0.09 * scale; }
      g.fillText(l.text, cw / 2 + (l.track || 0) * scale / 2, l.y * scale, cw * 0.94);
    });
  }));
}

/* ── materials and small builders ── */
const std = (o) => new THREE.MeshStandardMaterial(o);
const M = {
  wall: std({ map: texOf(plaster()), roughness: 0.95 }),
  wood: std({ map: texOf(walnut(), 1, 1), roughness: 0.45, envMapIntensity: 0.6 }),
  brass: std({ color: GOLD, metalness: 1, roughness: 0.28 }),
  dark: std({ color: INK, roughness: 0.5, metalness: 0.4 }),
  velvet: std({ map: texOf(velvet()), roughness: 1, envMapIntensity: 0.1 }),
  plainVelvet: std({ color: TEAL, roughness: 1, envMapIntensity: 0.1 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.16, envMapIntensity: 1.6, depthWrite: false }),
  stone: std({ map: texOf(stone(), 6, 3), roughness: 0.75 }),
  white: std({ color: '#F6F3EC', roughness: 0.95 }),
  lamp: new THREE.MeshBasicMaterial({ color: '#FFF1D2', toneMapped: false }),
  leaf: std({ color: '#35513A', roughness: 0.9 }),
};
function box(w, h, d, m, x, y, z, shadow) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); if (shadow) b.castShadow = true; scene.add(b); return b; }
const flat = (w, h, map, o) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, ...o }));
const loader = new THREE.TextureLoader();
const tex = (src, done) => loader.load(src, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; done(t); });
const additive = { blending: THREE.AdditiveBlending, depthWrite: false };
const poolTex = texOf(glow('rgba(255,236,200,.55)')), haloTex = texOf(glow('rgba(255,232,190,.9)', 'halo'));

/* ── light ── */
scene.add(new THREE.HemisphereLight('#FFF7EA', '#B9AC98', 0.55));
const key = new THREE.SpotLight('#FFE7C2', 30, 14, 1.15, 0.9, 1.4);
key.position.set(0, H - 0.05, -0.6); key.target.position.set(0, 0, -0.6); key.castShadow = true;
key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0005; key.shadow.radius = 6;
scene.add(key, key.target);
[[-3.6, 2.9, 2.6], [3.6, 2.9, 2.6], [-3.6, 2.9, -2.8], [3.6, 2.9, -2.8]].forEach((p) => { const l = new THREE.PointLight('#FFE3BC', 9, 9, 1.7); l.position.set(...p); scene.add(l); });
const sun = new THREE.DirectionalLight('#FFF4E0', 1.6); sun.position.set(-6, 10, 14); scene.add(sun);

/* ── the room ── */
const mirror = new Reflector(new THREE.PlaneGeometry(2 * W, 2 * D), { textureWidth: small ? 512 : 1024, textureHeight: small ? 512 : 1024, color: 0x5a5a5a });
mirror.rotation.x = -Math.PI / 2; scene.add(mirror);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * W, 2 * D), std({ map: texOf(marble(), 5, 4), roughness: 0.25, transparent: true, opacity: 0.86, envMapIntensity: 0.35 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = 0.004; floor.receiveShadow = true; scene.add(floor);
const street = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), std({ map: texOf(paving(), 40, 20), roughness: 0.9 }));
street.rotation.x = -Math.PI / 2; street.position.set(0, -0.12, D + 15.3); scene.add(street);
box(2 * W + 6, 0.12, 1.2, std({ map: texOf(stone(), 8, 1), roughness: 0.7 }), 0, -0.06, D + 0.9);   // the step

const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * W, 2 * D), M.white); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; scene.add(ceil);
box(2 * W - 2.4, 0.14, 2 * D - 2.4, M.white, 0, H - 0.07, 0);                                        // dropped panel, light in the gap round it
[[2 * W - 2.2, 0.04, 0, -D + 1.16], [2 * W - 2.2, 0.04, 0, D - 1.16], [0.04, 2 * D - 2.2, -W + 1.16, 0], [0.04, 2 * D - 2.2, W - 1.16, 0]]
  .forEach(([w, d, x, z]) => box(w, 0.03, d, M.lamp, x, H - 0.02, z));
for (let x = -3.6; x <= 3.6; x += 2.4) for (let z = -2.8; z <= 2.8; z += 1.87) {                    // downlights
  const s = new THREE.Mesh(new THREE.CircleGeometry(0.06, 20), M.lamp); s.rotation.x = Math.PI / 2; s.position.set(x, H - 0.142, z); scene.add(s);
}
box(0.2, H, 2 * D, M.wall, -W - 0.1, H / 2, 0); box(0.2, H, 2 * D, M.wall, W + 0.1, H / 2, 0); box(2 * W + 0.4, H, 0.2, M.wall, 0, H / 2, -D - 0.1);
/* walnut panelling to dado height, with a brass rail */
const PAN = 0.8, pw = (len) => { const m = M.wood.clone(); m.map = texOf(walnut(), len / 1.2, 1); return m; };
box(0.05, PAN, 2 * D, pw(2 * D), -W + 0.025, PAN / 2, 0); box(0.05, PAN, 2 * D, pw(2 * D), W - 0.025, PAN / 2, 0); box(2 * W, PAN, 0.05, pw(2 * W), 0, PAN / 2, -D + 0.025);
box(0.07, 0.025, 2 * D, M.brass, -W + 0.035, PAN + 0.012, 0); box(0.07, 0.025, 2 * D, M.brass, W - 0.035, PAN + 0.012, 0); box(2 * W, 0.025, 0.07, M.brass, 0, PAN + 0.012, -D + 0.035);
/* inside face of the shopfront wall */
box(W - 1.5, H, 0.1, M.wall, -(W + 1.5) / 2, H / 2, D - 0.05); box(W - 1.5, H, 0.1, M.wall, (W + 1.5) / 2, H / 2, D - 0.05); box(3, H - 2.9, 0.1, M.wall, 0, 2.9 + (H - 2.9) / 2, D - 0.05);

/* the counter: walnut base, brass edge, glass case with a velvet tray */
const cz = (ISLE.z0 + ISLE.z1) / 2, cl = ISLE.z1 - ISLE.z0;
box(2 * ISLE.x, 0.86, cl, pw(cl), 0, 0.43, cz, true);
box(2 * ISLE.x + 0.04, 0.03, cl + 0.04, M.brass, 0, 0.875, cz, true);
box(2 * ISLE.x - 0.1, 0.015, cl - 0.1, M.plainVelvet, 0, 0.9, cz);
box(2 * ISLE.x, 0.26, cl, M.glass, 0, 1.03, cz);
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(0.025, 0.26, 0.025, M.brass, a * (ISLE.x - 0.012), 1.03, cz + b * (cl / 2 - 0.012)));
box(2 * ISLE.x + 0.02, 0.02, cl + 0.02, M.glass, 0, 1.17, cz);
const under = flat(2 * ISLE.x + 1.6, cl + 1.6, texOf(glow('rgba(0,0,0,.5)', 'halo')), { toneMapped: true, depthWrite: false });   // soft contact shadow
under.rotation.x = -Math.PI / 2; under.position.set(0, 0.008, cz); scene.add(under);
/* pendant lamps over the counter, stools beside it */
[cz - 1.1, cz, cz + 1.1].forEach((z) => {
  box(0.012, 0.5, 0.012, M.dark, 0, H - 0.39, z);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.17, 0.2, 28, 1, true), std({ color: GOLD, metalness: 1, roughness: 0.3, side: THREE.DoubleSide })); shade.position.set(0, H - 0.72, z); scene.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), M.lamp); bulb.position.set(0, H - 0.79, z); scene.add(bulb);
  const halo = flat(0.9, 0.9, haloTex, additive); halo.position.set(0, H - 0.79, z); halo.userData.face = true; scene.add(halo);
});
[[-1.55, cz - 0.9], [-1.55, cz + 0.9], [1.55, cz - 0.9], [1.55, cz + 0.9]].forEach(([x, z]) => {
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.09, 28), M.plainVelvet); seat.position.set(x, 0.66, z); seat.castShadow = true;
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.62, 12), M.brass); leg.position.set(x, 0.31, z); leg.castShadow = true;
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.025, 28), M.brass); foot.position.set(x, 0.013, z);
  scene.add(seat, leg, foot);
});

/* ── shopfront: dark stone, glass doors standing open, lit windows, the name in gold ── */
const DOOR = 1.5, FH = 5.2, FW = 11;
box(FW - DOOR, FH, 0.3, M.stone, -(FW + DOOR) / 2, FH / 2 - 0.12, D + 0.15); box(FW - DOOR, FH, 0.3, M.stone, (FW + DOOR) / 2, FH / 2 - 0.12, D + 0.15);
box(2 * DOOR, FH - 2.9, 0.3, M.stone, 0, 2.9 + (FH - 2.9) / 2 - 0.06, D + 0.15);
box(2 * DOOR + 0.12, 0.06, 0.34, M.brass, 0, 2.9, D + 0.15); box(0.06, 2.9, 0.34, M.brass, -DOOR, 1.45, D + 0.15); box(0.06, 2.9, 0.34, M.brass, DOOR, 1.45, D + 0.15);
[-1, 1].forEach((s) => {                                    // door leaves
  const leaf = new THREE.Group(); leaf.position.set(s * DOOR, 0, D + 0.32); leaf.rotation.y = s * -1.35;
  const pane = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.8, 0.025), M.glass); pane.position.set(-s * 0.71, 1.42, 0);
  const pull = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 12), M.brass); pull.position.set(-s * 1.28, 1.3, 0.05);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.05, 0.035), M.brass); rail.position.set(-s * 0.71, 0.03, 0);
  leaf.add(pane, pull, rail); scene.add(leaf);
  /* planter */
  box(0.6, 0.62, 0.6, M.dark, s * 2.25, 0.19, D + 1.05);
  [[0, 0.78, 0, 0.36], [0.14, 1.05, 0.06, 0.27], [-0.13, 1.02, -0.08, 0.25], [0.02, 1.27, 0, 0.2]].forEach(([x, y, z, r]) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), M.leaf); b.position.set(s * 2.25 + x, y, D + 1.05 + z); scene.add(b); });
});
const WIN = [-4.4, 4.4];
WIN.forEach((x) => {
  box(2.3, 2.1, 0.05, M.brass, x, 1.75, D + 0.29); box(2.18, 1.98, 0.05, M.velvet, x, 1.75, D + 0.3); box(2.18, 1.98, 0.02, M.glass, x, 1.75, D + 0.36);
});

const displays = [];
function build() {
  const sign = flat(8.6, 1.15, lettering([{ text: 'RAMDEV JEWELLERS', size: 0.5, y: 0.575, color: '#E7C987', track: 0.12, glow: 'rgba(255,214,140,.75)' }], 8.6, 1.15));
  sign.position.set(0, 3.95, D + 0.31); scene.add(sign);
  const wash = flat(9.4, 1.9, haloTex, { ...additive, opacity: 0.22 }); wash.position.set(0, 3.95, D + 0.305); scene.add(wash);

  /* back wall: the name and the mark, lit from behind */
  const halo = flat(4.6, 3.2, haloTex, { ...additive, opacity: 0.55 }); halo.position.set(0, 2.25, -D + 0.012); scene.add(halo);
  const inside = flat(4.2, 0.55, lettering([{ text: 'RAMDEV JEWELLERS', size: 0.27, y: 0.28, color: '#9A7A3E', track: 0.1 }], 4.2, 0.55));
  inside.position.set(0, 3.0, -D + 0.02); scene.add(inside);
  tex('/brand/logo.png', (t) => { const l = flat(1.45, 1.45 * t.image.height / t.image.width, t); l.position.set(0, 1.95, -D + 0.02); scene.add(l); });

  /* where each display hangs: [x, z, the way it faces] */
  const zs = [3.1, 1.0, -1.1, -3.2];
  const spots = [...zs.map((z) => [-W, z, 1, 0]), [-3.7, -D, 0, 1], [3.7, -D, 0, 1], ...zs.slice().reverse().map((z) => [W, z, -1, 0])];
  const frameGeo = new THREE.BoxGeometry(1.44, 1.64, 0.07), boardGeo = new THREE.PlaneGeometry(1.36, 1.56);
  pieces.forEach((p, i) => {
    const [x, z, nx, nz] = spots[i % spots.length];
    const g = new THREE.Group(); g.position.set(x, 1.98, z); g.rotation.y = Math.atan2(nx, nz);
    const frame = new THREE.Mesh(frameGeo, M.brass); frame.position.z = 0.035;
    const board = new THREE.Mesh(boardGeo, M.velvet); board.position.z = 0.072;
    const pane = new THREE.Mesh(boardGeo, M.glass); pane.position.z = 0.1;
    const pool = flat(2.5, 2.5, poolTex, { ...additive, opacity: 0.75 }); pool.position.set(0, 0.5, 0.006);   // the downlight's pool on the wall
    const label = flat(1.2, 0.28, lettering([
      { text: p.no, size: 0.06, y: 0.07, color: '#8A8780', font: '"Hanken Grotesk", sans-serif', track: 0.02 },
      { text: p.name, size: 0.095, y: 0.18, color: INK },
    ], 1.2, 0.28)); label.position.set(0, -0.99, 0.012);
    g.add(pool, frame, board, label, pane);
    tex(p.src, (t) => {
      const a = t.image.height / t.image.width, w = a > 1 ? 1.04 / a : 1.04;
      const shade = flat(w, w * a, t, { color: 0x000000, opacity: 0.5 }); shade.position.set(0.02, -0.035, 0.076);
      const n = flat(w, w * a, t); n.position.z = 0.084; g.add(shade, n);
      if (i < WIN.length) {                               // the first two also sit in the shop windows
        const s = flat(w * 1.5, w * a * 1.5, t); s.position.set(WIN[i], 1.75, D + 0.335);
        const sh = flat(w * 1.5, w * a * 1.5, t, { color: 0x000000, opacity: 0.5 }); sh.position.set(WIN[i] + 0.03, 1.71, D + 0.33); scene.add(sh, s);
      }
      if (i >= 2 && i < 5) {                              // three lie in the counter's tray
        const k = flat(0.8, 0.8 * a, t); k.rotation.x = -Math.PI / 2; k.rotation.z = (i - 3) * 0.2; k.position.set((i % 2 ? 0.12 : -0.1), 0.912, cz + (i - 3) * 1.15); scene.add(k);
      }
    });
    frame.userData.i = board.userData.i = i;
    scene.add(g);
    displays.push({ p, hit: [frame, board], at: new THREE.Vector3(x + nx * 2.55, 1.6, z + nz * 2.55), yaw: Math.atan2(nx, nz) });
  });
}

/* ── moving about ── */
const pos = new THREE.Vector3(0, 1.6, 13.5); let yaw = 0, pitch = -0.05;
let fly = null, current = -1, entered = false;
const keys = new Set();
const PAD = 0.5, inIsle = (x, z) => Math.abs(x) < ISLE.x + PAD && z > ISLE.z0 - PAD && z < ISLE.z1 + PAD;
function clamp() {
  if (pos.z > D - 0.5 && pos.z < D + 0.9) pos.x = Math.max(-DOOR + 0.5, Math.min(DOOR - 0.5, pos.x));   // in the doorway
  else if (pos.z <= D - 0.5) {
    pos.x = Math.max(-W + 0.9, Math.min(W - 0.9, pos.x)); pos.z = Math.max(-D + 0.9, pos.z);
    if (inIsle(pos.x, pos.z)) {                           // step round the counter
      const dx = ISLE.x + PAD - Math.abs(pos.x), dz = Math.min(pos.z - (ISLE.z0 - PAD), ISLE.z1 + PAD - pos.z);
      if (dx < dz) pos.x = Math.sign(pos.x || 1) * (ISLE.x + PAD); else pos.z = pos.z > cz ? ISLE.z1 + PAD : ISLE.z0 - PAD;
    }
  } else { pos.x = Math.max(-5, Math.min(5, pos.x)); pos.z = Math.min(17, pos.z); }
}
function go(to, toYaw, then) {
  const d = ((toYaw - yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  fly = { from: pos.clone(), to, y0: yaw, dy: d, p0: pitch, t: 0, dur: calm ? 0.001 : Math.min(2.4, 0.7 + pos.distanceTo(to) * 0.16), then };
}
/* walk somewhere without cutting through the counter */
function walk(to, toYaw, then) {
  const crosses = pos.z < D - 0.4 && Math.sign(pos.x) !== Math.sign(to.x) && Math.abs(pos.x - to.x) > 0.5 && (() => {
    const z = pos.z + (to.z - pos.z) * (-pos.x / (to.x - pos.x)); return z > ISLE.z0 - PAD && z < ISLE.z1 + PAD;
  })();
  if (!crosses) return go(to, toYaw, then);
  const viaZ = (pos.z + to.z) / 2 > cz ? ISLE.z1 + 1.0 : ISLE.z0 - 1.0, via = new THREE.Vector3(0, 1.6, viaZ);
  go(via, Math.atan2(-(to.x - pos.x), -(to.z - pos.z)), () => go(to, toYaw, then));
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
  if (pos.z > D - 0.4) go(new THREE.Vector3(0, 1.6, D - 1.2), 0, () => walk(d.at, d.yaw, show)); else walk(d.at, d.yaw, show);
}
function enter() {
  entered = true; $('[data-w-intro]').hidden = true; $('[data-w-hint]').hidden = false;
  go(new THREE.Vector3(0, 1.6, 4.35), 0);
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
  if (!f || pos.z > D - 0.4) return;
  const to = new THREE.Vector3(Math.max(-W + 0.9, Math.min(W - 0.9, f.point.x)), 1.6, Math.max(-D + 0.9, Math.min(D - 0.9, f.point.z)));
  if (inIsle(to.x, to.z)) return;
  $('[data-w-card]').hidden = true; walk(to, yaw);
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
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 78 : 60; camera.updateProjectionMatrix();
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
  scene.traverse((o) => { if (o.userData.face) o.quaternion.copy(camera.quaternion); });   // lamp halos face the viewer
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
(document.fonts ? Promise.all([document.fonts.load('80px Marcellus'), document.fonts.load('40px "Hanken Grotesk"')]) : Promise.resolve())
  .catch(() => {}).then(() => { build(); stage.classList.add('ready'); requestAnimationFrame(frame); });
