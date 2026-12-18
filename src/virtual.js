/* The virtual shop: pieces photographed in the showroom, cut out of their trays so they can be tried on.
   To add one: put a transparent cut-out in public/img/vs/ and add a line here.
   kind: 'neck' (one image, hangs from the neck) or 'ear' (shown as a mirrored pair).
   weight: gross weight in grams as printed on the tag, when the tag was readable.
   fit: optional { w, y } = width and top edge as fractions of the mirror frame. */
export const VIRTUAL = [
  { slug: 'vs-paisley', name: 'Paisley fringe necklace', weight: 11.96 },
  { slug: 'vs-lakshmi-coin', name: 'Lakshmi coin necklace' },
  { slug: 'vs-antique-fan', name: 'Antique fan pendant haar' },
  { slug: 'vs-floral-fan', name: 'Floral fan necklace' },
  { slug: 'vs-ruby-ribbon', name: 'Ruby ribbon pendant necklace', weight: 15.18 },
  { slug: 'vs-teardrop', name: 'Teardrop flower necklace', weight: 14.36 },
  { slug: 'vs-oval-link', name: 'Oval link necklace', weight: 11.19 },
  { slug: 'vs-flower-drop', name: 'Flower link drop necklace' },
  { slug: 'vs-temple-medallion', name: 'Temple medallion chain', weight: 8.95 },
  { slug: 'vs-peacock-lakshmi', name: 'Peacock Lakshmi chain' },
].map((v, i) => ({ kind: 'neck', src: `/img/vs/${v.slug}.webp`, no: `VS ${String(i + 1).padStart(2, '0')}`, ...v }));

/* Where the display panels sit in the tour photographs, as [left, top, width, height] fractions of each photo. */
export const TOUR = {
  a: [[0.0475, 0.1445, 0.1374, 0.3584], [0.2454, 0.1436, 0.1309, 0.3594], [0.4355, 0.1455, 0.1309, 0.3594], [0.625, 0.1436, 0.1315, 0.3613], [0.819, 0.1436, 0.1322, 0.3613]],
  b: [[0.0508, 0.1396, 0.1354, 0.3457], [0.2461, 0.1387, 0.1309, 0.3467], [0.4355, 0.1406, 0.1309, 0.3457], [0.6243, 0.1377, 0.1328, 0.3486], [0.8171, 0.1367, 0.1335, 0.3486]],
  out: [[0.055, 0.32, 0.24, 0.33], [0.705, 0.32, 0.24, 0.33]],   // the two shop windows
};
