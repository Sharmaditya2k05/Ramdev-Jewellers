// Jewellery pricing: metal value + making charges + stone value, then GST.
export const GST_RATE = 0.03;

export function priceOf(p, rates) {
  const rate = Number(rates[p.karat] || 0);
  const metal = p.weight * rate;
  const making = metal * (p.making / 100);
  const stone = Number(p.stone || 0);
  const subtotal = metal + making + stone;
  const gst = subtotal * GST_RATE;
  return {
    rate,
    metal: Math.round(metal),
    making: Math.round(making),
    stone: Math.round(stone),
    subtotal: Math.round(subtotal),
    gst: Math.round(gst),
    total: Math.round(subtotal + gst),
  };
}

const INR = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const inr = (n) => INR.format(Math.round(Number(n) || 0));

export const metalName = (p) => `${p.karat} ${({ gold: 'Yellow', rose: 'Rose', white: 'White' })[p.metal] || ''} Gold`.replace('  ', ' ');
