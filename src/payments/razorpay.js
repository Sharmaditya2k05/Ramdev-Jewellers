// Razorpay Orders API + signature checks (https://razorpay.com/docs/payments/server-integration/)
import { hmacHex, safeEqual } from '../crypto.js';

export async function createRazorpayOrder(rz, { amountPaise, receipt, notes }) {
  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Basic ' + btoa(`${rz.keyId}:${rz.keySecret}`),
    },
    body: JSON.stringify({ amount: amountPaise, currency: 'INR', receipt: receipt.slice(0, 40), notes }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Razorpay order failed: ${body?.error?.description || res.status}`);
  return body; // { id: 'order_…', amount, status, … }
}

// Checkout handler signature: HMAC_SHA256(order_id + "|" + payment_id, key_secret)
export async function verifyCheckoutSignature(rz, { orderId, paymentId, signature }) {
  if (!orderId || !paymentId || !signature) return false;
  return safeEqual(await hmacHex(rz.keySecret, `${orderId}|${paymentId}`), signature);
}

// Webhook signature: HMAC_SHA256(raw request body, webhook secret)
export async function verifyWebhookSignature(rz, rawBody, signature) {
  if (!rz.webhookSecret || !signature) return false;
  return safeEqual(await hmacHex(rz.webhookSecret, rawBody), signature);
}
