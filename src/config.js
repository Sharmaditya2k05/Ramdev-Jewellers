// Read on every call so Cloudflare (vars/secrets) and Node (.dev.vars) both work.
export function config() {
  const e = process.env;
  return {
    siteName: 'Ramdev Jewellers',
    // On Vercel, fall back to the project's production domain when SITE_URL isn't set.
    siteUrl: (e.SITE_URL || (e.VERCEL_PROJECT_PRODUCTION_URL ? `https://${e.VERCEL_PROJECT_PRODUCTION_URL}` : '')).replace(/\/$/, ''),
    isProd: e.NODE_ENV === 'production',
    phone: e.STORE_PHONE || '+91 80506 90339',
    whatsapp: (e.WHATSAPP_NUMBER || '918050690339').replace(/\D/g, ''),
    address: e.STORE_ADDRESS || 'Ramdev Jewellers, No. 567/1, Ground Floor, Opposite Mr. DLY, Hosa Rd, Bengaluru, Karnataka 560100',
    hours: e.STORE_HOURS || 'Open daily · 10:30 AM – 8:30 PM',
    email: e.STORE_EMAIL || '',
    mapsUrl: e.MAPS_URL || 'https://maps.google.com/?q=Ramdev+Jewellers+Hosa+Road+Bengaluru+560100',
    gst: 0.03,
    razorpay: {
      keyId: e.RAZORPAY_KEY_ID || '',
      keySecret: e.RAZORPAY_KEY_SECRET || '',
      webhookSecret: e.RAZORPAY_WEBHOOK_SECRET || '',
      get enabled() { return !!(this.keyId && this.keySecret); },
    },
    upi: {
      vpa: e.UPI_VPA || '8050690339@ybl',
      payee: e.UPI_PAYEE_NAME || 'Ramdev Jewellers and Bankers',
      max: Number(e.UPI_MAX || 100000),
      get enabled() { return !!this.vpa; },
    },
    adminPassword: e.ADMIN_PASSWORD || '',
    sessionSecret: e.SESSION_SECRET || 'dev-only-insecure-secret-change-me',
  };
}

export const KARATS = ['24K', '22K', '18K', '14K'];
export const PURITY = { '24K': '99.9%', '22K': '91.6% · 916', '18K': '75.0% · 750', '14K': '58.5% · 585' };
export const GEMS = ['ruby', 'emerald', 'sapphire', 'diamond', 'pearl'];
export const METALS = ['gold', 'rose', 'white'];
export const ARTS = ['ring', 'band', 'jhumka', 'studs', 'necklace', 'temple', 'bangle', 'bracelet', 'pendant', 'mangalsutra'];
export const PRICE_BANDS = [
  { id: 'u50', label: 'Under ₹50,000', min: 0, max: 50000 },
  { id: '50-100', label: '₹50,000 – ₹1 lakh', min: 50000, max: 100000 },
  { id: '100-300', label: '₹1 – 3 lakh', min: 100000, max: 300000 },
  { id: '300+', label: 'Above ₹3 lakh', min: 300000, max: Infinity },
];
