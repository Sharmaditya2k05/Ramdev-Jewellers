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
