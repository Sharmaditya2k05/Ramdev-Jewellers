# Payments

## Razorpay
- Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. Use test keys first.
- Checkout creates a Razorpay order. After payment, the signature `order_id|payment_id` is verified with HMAC-SHA256 before the order is marked **paid**.
- Webhook: in the Razorpay Dashboard, go to Webhooks and add `https://<your-domain>/api/razorpay/webhook` with the `payment.captured` and `order.paid` events. Use the same secret as `RAZORPAY_WEBHOOK_SECRET`. This catches payments where the customer closed the tab early.

## Direct UPI (QR)
- Set `UPI_VPA` and `UPI_PAYEE_NAME`. Orders up to `UPI_MAX` (default ₹1,00,000) can pay by scanning the QR or tapping the UPI link.
- The customer enters the 12-digit UTR, and the order moves to **verifying**.
- Check the UTR against your bank statement, then mark the order **paid** in `/admin/orders`.
- Do not dispatch a UPI order until you have seen the money arrive.
