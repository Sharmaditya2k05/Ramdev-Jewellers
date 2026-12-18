/* The showroom tour: photographs of the shop you click through, with the pieces placed on the displays. */
(() => {
  const tour = document.querySelector('[data-tour]');
  if (!tour) return;
  const pieces = JSON.parse(tour.dataset.pieces);
  const spots = JSON.parse(tour.dataset.spots);          // { a: [[left, top, width, height], …], b: […], out: […] } as fractions of each photo
  const $ = (s) => tour.querySelector(s), $$ = (s) => [...tour.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scenes = Object.fromEntries($$('[data-scene]').map((el) => [el.dataset.scene, el]));
  const inner = (name) => scenes[name].querySelector('.tour-in');
  const RATIO = 3 / 2;                                    // shape of the photographs
  const WALLS = ['a', 'b', 'c'].filter((k) => scenes[k] && (spots[k] || []).length);
  const SLOTS = [...WALLS, 'out'].flatMap((w) => (spots[w] || []).map((box) => ({ side: w, box })));
  let scene = 'out', wall = WALLS[0], current = 0, zoomed = false, pan = 0, drag = null, size = { w: 0, h: 0 };

  /* hang each piece in its panel, keeping its own shape */
  pieces.length = Math.min(pieces.length, SLOTS.length);
  pieces.forEach((p, i) => {
    const { side, box } = SLOTS[i], fit = side === 'out' ? 0.62 : 0.84;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tour-pc'; b.setAttribute('aria-label', `Look at the ${p.name}`); b.title = p.name;
    const img = new Image(); img.alt = ''; img.draggable = false;
    img.onload = () => {
      const shape = img.naturalHeight / img.naturalWidth, pw = box[2] * fit, ph = pw * RATIO * shape;   // widths and heights are fractions of different lengths
      const k = Math.min(1, (box[3] * fit) / ph), fw = pw * k, fh = ph * k;
      Object.assign(b.style, { left: `${(box[0] + (box[2] - fw) / 2) * 100}%`, top: `${(box[1] + (box[3] - fh) / 2) * 100}%`, width: `${fw * 100}%`, height: `${fh * 100}%` });
      b.classList.add('in');
    };
    img.src = p.src; b.appendChild(img);
    b.addEventListener('click', (e) => { e.stopPropagation(); if (!drag || drag.moved < 8) look(i); });
    inner(side).appendChild(b);
    p.side = side; p.box = box;
  });

  /* size each photo to cover the stage; on tall screens the photo is wider than the stage and can be dragged sideways */
  function resize() {
    const W = tour.clientWidth, H = tour.clientHeight, w = Math.max(W, H * RATIO) * (calm ? 1 : 1.03);
    size = { w, h: w / RATIO, W, H, over: Math.max(0, (w - W) / 2) };
    $$('.tour-in').forEach((el) => { el.style.width = `${size.w}px`; el.style.height = `${size.h}px`; });
    if (zoomed) aim(pieces[current]); else move(pan);
  }
  function move(x) { pan = Math.max(-size.over, Math.min(size.over, x)); tour.style.setProperty('--pan', `${zoomed ? 0 : pan}px`); }
  function set(el, z, cx = 0.5, cy = 0.5) {               // zoom a photo so the point (cx, cy) sits in the middle of the stage
    el.style.setProperty('--zoom', z); el.style.setProperty('--zx', `${-(cx - 0.5) * size.w * z}px`); el.style.setProperty('--zy', `${-(cy - 0.5) * size.h * z}px`);
  }
  function aim(p) {
    const narrow = size.W < 700, z = Math.min((size.H * (narrow ? 0.5 : 0.72)) / (p.box[3] * size.h), (size.W * (narrow ? 0.86 : 0.5)) / (p.box[2] * size.w));
    set(inner(p.side), z, p.box[0] + p.box[2] / 2 + (narrow ? 0 : p.box[2] * 0.25), p.box[1] + p.box[3] / 2 + (narrow ? p.box[3] * 0.22 : 0));
  }

  function show(name) {
    scene = name; Object.entries(scenes).forEach(([k, el]) => el.classList.toggle('on', k === name));
    if (WALLS.includes(name)) wall = name;
    $('[data-w-intro]').hidden = name !== 'out' || zoomed;
    $('[data-w-hint]').hidden = name === 'out' || zoomed;
    $('[data-turns]').hidden = !WALLS.includes(name) || zoomed || WALLS.length < 2;
    $('[data-back]').hidden = name === 'out' && !zoomed;
    $('[data-w-card]').hidden = !zoomed;
    tour.classList.toggle('zoomed', zoomed);
  }
  function rest() { zoomed = false; Object.keys(scenes).forEach((k) => set(inner(k), 1)); move(pan); }
  function enter() {
    if (!calm) set(inner('out'), 2.7, 0.5, 0.56);          // through the doors
    zoomed = false; show(WALLS[0]); setTimeout(() => set(inner('out'), 1), 900);
  }
  function look(i) {
    const p = pieces[current = i], moved = p.side !== scene;
    if (moved) rest();
    zoomed = true; move(0);
    $('[data-w-no]').textContent = p.no; $('[data-w-name]').textContent = p.name; $('[data-w-spec]').textContent = p.spec;
    $('[data-w-try]').href = `/try-on?piece=${p.slug}`; $('[data-w-ask]').href = p.href; $('[data-w-ask]').textContent = p.ask || 'Ask the price';
    aim(p); show(p.side);
  }
  function back() {
    if (zoomed) { rest(); show(scene); } else if (WALLS.includes(scene)) show('out');
  }
  const turn = (d) => show(WALLS[(WALLS.indexOf(wall) + d + WALLS.length) % WALLS.length]);
  const step = (d) => look((current + d + pieces.length) % pieces.length);

  $('[data-w-enter]').addEventListener('click', (e) => { e.stopPropagation(); enter(); });
  scenes.out.addEventListener('click', () => { if (drag && drag.moved >= 8) return; if (zoomed) back(); else enter(); });
  $$('[data-turn]').forEach((b) => b.addEventListener('click', () => turn(+b.dataset.turn)));
  $('[data-back]').addEventListener('click', back);
  $('[data-w-close]').addEventListener('click', back);
  $('[data-w-next]').addEventListener('click', () => step(1));
  $('[data-w-prev]').addEventListener('click', () => step(-1));
  addEventListener('keydown', (e) => {
    if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (e.key === 'Escape') back(); else if (d && zoomed) step(d); else if (d && WALLS.includes(scene)) turn(d);
  });

  /* drag sideways where the photo is wider than the screen; drift a little with the pointer elsewhere */
  tour.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, moved: 0 }; });
  addEventListener('pointerup', () => { setTimeout(() => { drag = null; }, 0); });
  tour.addEventListener('pointermove', (e) => {
    if (zoomed) return;
    if (drag) { const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx); move(pan + dx); return; }
    if (calm || e.pointerType !== 'mouse') return;
    const r = tour.getBoundingClientRect();
    move(-((e.clientX - r.left) / r.width - 0.5) * 2 * size.over);
    tour.style.setProperty('--tilt', `${-((e.clientY - r.top) / r.height - 0.5) * 8}px`);
  });

  new ResizeObserver(resize).observe(tour);
  resize(); show('out'); tour.classList.add('ready');
})();
