// Direct UPI: a upi://pay intent + QR code. The customer pays from any UPI app,
// then submits the 12-digit UTR, which the store verifies in /admin.
import QRCode from 'qrcode';

export function upiLink(upi, { amount, orderNo }) {
  const params = new URLSearchParams({
    pa: upi.vpa,
    pn: upi.payee,
    am: Number(amount).toFixed(2),
    cu: 'INR',
    tn: `Ramdev Jewellers order ${orderNo}`,
    tr: orderNo,
  });
  return `upi://pay?${params.toString().replace(/\+/g, '%20')}`;
}

export async function upiQrSvg(link) {
  return QRCode.toString(link, {
    type: 'svg',
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#1A0B0F', light: '#F6EEDC' },
  });
}

export const isValidUtr = (utr) => /^\d{12}$/.test(String(utr || '').trim());
