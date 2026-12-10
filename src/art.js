// Server-rendered SVG jewellery illustrations, used until real photography
// (products.image_url) is added. Gradients live once per page in
// views/partials/svg-defs.ejs and are referenced by id.
import { ARTS, GEMS, METALS } from './config.js';

const MET = {
  gold: ['url(#mGold)', 'url(#mGoldD)'],
  rose: ['url(#mRose)', 'url(#mRoseD)'],
  white: ['url(#mWhite)', 'url(#mWhiteD)'],
};
const GEMF = { ruby: 'url(#gRuby)', emerald: 'url(#gEmerald)', sapphire: 'url(#gSapphire)', diamond: 'url(#gDiamond)', pearl: 'url(#gPearl)' };

const f = (n) => +Number(n).toFixed(2);
const qb = (t, a, b, c) => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1],
];

function gem(cx, cy, r, kind) {
  if (kind === 'pearl') {
    return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${GEMF.pearl}"/><ellipse cx="${f(cx - r * 0.3)}" cy="${f(cy - r * 0.35)}" rx="${f(r * 0.3)}" ry="${f(r * 0.18)}" fill="#fff" opacity=".8"/>`;
  }
  const o = [];
  const i = [];
  for (let k = 0; k < 8; k++) {
    const a = ((k * 45 + 22.5) * Math.PI) / 180;
    o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    i.push([cx + r * 0.55 * Math.cos(a), cy + r * 0.55 * Math.sin(a)]);
  }
  const dia = kind === 'diamond';
  const ln = dia ? 'rgba(70,95,120,.55)' : 'rgba(255,255,255,.4)';
  const pts = (arr) => arr.map((p) => `${f(p[0])},${f(p[1])}`).join(' ');
  let s = `<polygon points="${pts(o)}" fill="${GEMF[kind]}" stroke="${dia ? 'rgba(70,95,120,.6)' : 'rgba(255,255,255,.35)'}" stroke-width=".7"/>`;
  s += `<polygon points="${pts(i)}" fill="${dia ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.12)'}" stroke="${ln}" stroke-width=".5"/>`;
  s += o.map((p, k) => `<path d="M${f(p[0])} ${f(p[1])}L${f(i[k][0])} ${f(i[k][1])}L${f(o[(k + 1) % 8][0])} ${f(o[(k + 1) % 8][1])}" fill="none" stroke="${ln}" stroke-width=".45"/>`).join('');
  s += `<ellipse cx="${f(cx - r * 0.28)}" cy="${f(cy - r * 0.32)}" rx="${f(r * 0.26)}" ry="${f(r * 0.14)}" fill="#fff" opacity=".75" transform="rotate(-30 ${f(cx - r * 0.28)} ${f(cy - r * 0.32)})"/>`;
  return s;
}

const spark = () => '';
const _unusedSpark = (x, y, s, d = 0) =>
  `<path class="tw" style="animation-delay:${d}s" d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z" fill="#fff"/>`;

const DRAW = {
  ring(m, g) {
    const [a, d] = MET[m];
    return `<ellipse cx="100" cy="172" rx="50" ry="6" fill="#5a4026" opacity=".06"/>
      <path d="M46 116A54 44 0 0 1 154 116" fill="none" stroke="${d}" stroke-width="8"/>
      <path d="M46 116A54 44 0 0 0 154 116" fill="none" stroke="${a}" stroke-width="12"/>
      <path d="M58 132A44 30 0 0 0 142 132" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/>
      <path d="M80 78Q100 100 120 78L113 66H87Z" fill="${a}"/>
      <path d="M84 70l-4-12M116 70l4-12M100 72V54" stroke="${a}" stroke-width="3" stroke-linecap="round"/>
      ${gem(100, 58, 20, g)}${spark(126, 40, 7, 0.2)}${spark(70, 50, 5, 1.4)}`;
  },
  band(m, g) {
    const [a, d] = MET[m];
    let st = '';
    for (let k = 1; k < 10; k++) {
      const ang = Math.PI * (k / 10);
      st += gem(100 - 54 * Math.cos(ang), 116 + 44 * Math.sin(ang) - 1, 5.2, g);
    }
    return `<ellipse cx="100" cy="172" rx="50" ry="6" fill="#5a4026" opacity=".06"/>
      <path d="M46 116A54 44 0 0 1 154 116" fill="none" stroke="${d}" stroke-width="10"/>
      <path d="M46 116A54 44 0 0 0 154 116" fill="none" stroke="${a}" stroke-width="16"/>${st}
      ${spark(150, 90, 8, 0.5)}${spark(60, 150, 5, 1.8)}`;
  },
  jhumka(m, g) {
    const [a, d] = MET[m];
    const one = (cx) => {
      let p = '';
      for (let k = -3; k <= 3; k++) {
        const x = cx + k * 8.6;
        p += `<path d="M${f(x)} 136V146" stroke="${a}" stroke-width="1"/>` + gem(x, 150, 4.2, 'pearl');
      }
      let dots = '';
      for (let k = 0; k < 7; k++) {
        const pt = qb((k + 0.5) / 7, [cx - 30, 128], [cx, 64], [cx + 30, 128]);
        dots += `<circle cx="${f(pt[0])}" cy="${f(pt[1] + 3)}" r="1.6" fill="#FFF3C9"/>`;
      }
      return `<path d="M${cx} 30q12-14 20 0" fill="none" stroke="${a}" stroke-width="2.5"/>
        <circle cx="${cx}" cy="50" r="12" fill="${a}"/>${gem(cx, 50, 7.5, g)}
        <path d="M${cx} 62v12" stroke="${a}" stroke-width="3"/><circle cx="${cx}" cy="78" r="4" fill="${a}"/>
        <path d="M${cx - 32} 130C${cx - 32} 86 ${cx + 32} 86 ${cx + 32} 130Z" fill="${a}"/>
        <path d="M${cx - 22} 124C${cx - 20} 98 ${cx + 20} 98 ${cx + 22} 124" fill="none" stroke="${d}" stroke-width="1.2" opacity=".7"/>${dots}
        ${gem(cx, 110, 5, g)}<ellipse cx="${cx}" cy="131" rx="33" ry="5" fill="${d}"/>${p}`;
    };
    return one(60) + one(140) + spark(100, 60, 7, 0.6) + spark(170, 170, 5, 2);
  },
  studs(m, g) {
    const [a] = MET[m];
    const ring = g === 'emerald' || g === 'ruby' || g === 'sapphire' ? g : 'diamond';
    const one = (cx, cy) => {
      let p = `<circle cx="${cx}" cy="${cy}" r="27" fill="${a}"/>`;
      for (let k = 0; k < 6; k++) {
        const an = (k * Math.PI) / 3;
        p += gem(cx + 15 * Math.cos(an), cy + 15 * Math.sin(an), 8.4, ring);
      }
      return p + gem(cx, cy, 8.5, g);
    };
    return one(62, 92) + one(138, 112) + spark(90, 60, 8, 0.3) + spark(165, 80, 6, 1.5) + spark(40, 140, 5, 2.4);
  },
  necklace(m, g) {
    const [a, d] = MET[m];
    const P0 = [18, 24], P1 = [100, 190], P2 = [182, 24];
    let drops = '';
    for (let k = 0; k <= 12; k++) {
      const t = 0.2 + k * 0.05;
      if (Math.abs(t - 0.5) < 0.02) continue;
      const [x, y] = qb(t, P0, P1, P2);
      const sz = 7 - Math.abs(t - 0.5) * 10;
      drops += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(sz)}" fill="${a}"/>${gem(x, y, sz * 0.62, g)}<path d="M${f(x)} ${f(y + sz)}v6" stroke="${a}" stroke-width="1"/>${gem(x, y + sz + 9, sz * 0.42, 'pearl')}`;
    }
    return `<path d="M${P0}Q${P1} ${P2}" fill="none" stroke="${a}" stroke-width="3"/><path d="M${P0}Q${P1} ${P2}" fill="none" stroke="${d}" stroke-width="1" stroke-dasharray="2 3" transform="translate(0,1)"/>${drops}
      <path d="M100 96l18 16-18 30-18-30z" fill="${a}"/>${gem(100, 116, 13, g)}<path d="M100 142v6" stroke="${a}" stroke-width="1.5"/>${gem(100, 156, 7, 'pearl')}${spark(130, 140, 7, 0.4)}${spark(60, 60, 6, 1.7)}`;
  },
  temple(m, g) {
    const [a, d] = MET[m];
    let s = `<path d="M14 20Q100 150 186 20" fill="none" stroke="${a}" stroke-width="3"/><path d="M22 20Q100 196 178 20" fill="none" stroke="${a}" stroke-width="2"/>`;
    const arc = (p0, p1, p2, n, fn) => { for (let k = 0; k <= n; k++) { const t = k / n; s += fn(qb(t, p0, p1, p2), t); } };
    arc([20, 26], [100, 160], [180, 26], 14, (p) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="3.4" fill="url(#gPearl)"/>`);
    arc([28, 34], [100, 200], [172, 34], 10, (p, t) => {
      const r = t > 0.3 && t < 0.7 ? 9 : 7;
      return `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" fill="${a}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r - 2.6}" fill="none" stroke="${d}" stroke-width=".8"/>${gem(p[0], p[1], r * 0.42, g)}<path d="M${f(p[0])} ${f(p[1] + r)}v5" stroke="${a}"/><circle cx="${f(p[0])}" cy="${f(p[1] + r + 8)}" r="3" fill="${GEMF.pearl}"/>`;
    });
    s += `<path d="M100 104c14 0 26 10 26 26s-12 30-26 40c-14-10-26-24-26-40s12-26 26-26z" fill="${a}"/>
      <path d="M100 116c8 6 10 14 6 22-2 4-4 6-6 8-2-2-4-4-6-8-4-8-2-16 6-22z" fill="${d}" opacity=".5"/>${gem(100, 134, 10, g)}
      ${gem(86, 118, 3.5, g)}${gem(114, 118, 3.5, g)}<path d="M100 170v6" stroke="${a}" stroke-width="1.4"/>${gem(100, 182, 6, 'pearl')}
      ${spark(140, 150, 7, 0.3)}${spark(50, 80, 6, 1.2)}${spark(100, 95, 5, 2.2)}`;
    return s;
  },
  bangle(m, g) {
    const [a, d] = MET[m];
    const one = (cy) => {
      let st = '';
      for (let k = 1; k < 12; k++) {
        const an = Math.PI * (k / 12);
        st += gem(100 - 66 * Math.cos(an), cy + 24 * Math.sin(an), 4.2, g);
      }
      return `<path d="M34 ${cy}A66 24 0 0 1 166 ${cy}" fill="none" stroke="${d}" stroke-width="10"/><path d="M34 ${cy}A66 24 0 0 0 166 ${cy}" fill="none" stroke="${a}" stroke-width="15"/><path d="M40 ${cy + 6}A60 20 0 0 0 160 ${cy + 6}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.2"/>${st}`;
    };
    return one(84) + one(116) + spark(160, 64, 8, 0.6) + spark(46, 150, 6, 1.9);
  },
  bracelet(m, g) {
    const [a, d] = MET[m];
    let s = '';
    for (let k = 0; k < 16; k++) {
      const an = (k / 16) * Math.PI * 2;
      const x = 100 + 68 * Math.cos(an);
      const y = 104 + 34 * Math.sin(an);
      s += k % 4 === 0
        ? `<rect x="${f(x - 8)}" y="${f(y - 6)}" width="16" height="12" rx="4" fill="${a}"/>${gem(x, y, 4.4, g)}`
        : `<ellipse cx="${f(x)}" cy="${f(y)}" rx="7" ry="5" fill="none" stroke="${Math.sin(an) > 0 ? a : d}" stroke-width="3" transform="rotate(${f(an * 57.3 + 90)} ${f(x)} ${f(y)})"/>`;
    }
    return s + spark(150, 60, 8, 0.3) + spark(50, 150, 6, 1.5);
  },
  pendant(m, g) {
    const [a] = MET[m];
    return `<path d="M36 14L96 90M164 14L104 90" stroke="${a}" stroke-width="1.6" stroke-dasharray="3 1.5"/>
      <rect x="93" y="86" width="14" height="14" rx="5" fill="${a}"/>
      <path d="M100 100C126 126 132 150 100 176C68 150 74 126 100 100Z" fill="${a}"/>
      <path d="M100 112C118 132 120 150 100 166C80 150 82 132 100 112Z" fill="${GEMF[g]}"/>
      <path d="M100 112L100 166M86 140L114 140M100 112L86 140L100 166L114 140Z" stroke="rgba(255,255,255,.4)" stroke-width=".6" fill="none"/>
      <ellipse cx="94" cy="128" rx="4" ry="8" fill="#fff" opacity=".55" transform="rotate(20 94 128)"/>
      ${gem(100, 104, 4, 'diamond')}${spark(130, 120, 8, 0.4)}${spark(70, 170, 5, 1.6)}`;
  },
  mangalsutra(m, g) {
    const [a, d] = MET[m];
    const P0 = [22, 18], P1 = [100, 196], P2 = [178, 18];
    let s = '';
    for (let k = 0; k <= 48; k++) {
      const t = k / 48;
      if (t > 0.44 && t < 0.56) continue;
      const [x, y] = qb(t, P0, P1, P2);
      s += k % 6 === 0 ? `<circle cx="${f(x)}" cy="${f(y)}" r="3.6" fill="${a}"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r="2.8" fill="url(#gBead)"/>`;
    }
    s += `<path d="M78 104a11 11 0 0 1 22 0zM100 104a11 11 0 0 1 22 0z" fill="${a}"/>
      <path d="M78 104a11 11 0 0 0 22 0zM100 104a11 11 0 0 0 22 0z" fill="${d}"/>${gem(89, 104, 4, g)}${gem(111, 104, 4, g)}
      <path d="M100 116v6" stroke="${a}" stroke-width="1.5"/><path d="M100 122l14 14-14 18-14-18z" fill="${a}"/>${gem(100, 138, 8, g)}
      ${spark(126, 128, 7, 0.5)}${spark(64, 70, 5, 1.7)}`;
    return s;
  },
};

const DEFAULT_ART = { rings: 'ring', earrings: 'jhumka', necklaces: 'necklace', bangles: 'bangle', pendants: 'pendant', mangalsutra: 'mangalsutra' };

/** SVG markup for a product (or any {art, metal, gem, category}). */
export function art(p, cls = 'art') {
  if (p.imageUrl) {
    const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    return `<img class="${cls} photo" src="${esc(p.imageUrl)}" alt="${esc(p.name || '')}" loading="lazy" decoding="async">`;
  }
  const kind = ARTS.includes(p.art) ? p.art : DEFAULT_ART[p.category] || 'pendant';
  const metal = METALS.includes(p.metal) ? p.metal : 'gold';
  const g = GEMS.includes(p.gem) ? p.gem : 'diamond';
  return `<svg class="${cls}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><g filter="url(#soft)">${DRAW[kind](metal, g)}</g></svg>`;
}

/** Natural backdrop (stone, blush, sage, mist, sand) that flatters the piece. */
export function velvetOf(p) {
  return { ruby: 'oxblood', emerald: 'bottle', sapphire: 'midnight', diamond: 'graphite', pearl: 'plum' }[p.gem] || 'oxblood';
}
