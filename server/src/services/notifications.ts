import { CONFIG } from '../config.js';
import { logNotification } from '../db.js';

export async function dispatchCustomerNotification(params: {
  bookingId: string;
  channel: 'whatsapp' | 'email';
  recipient: string;
  message: string;
}) {
  let deliveryStatus = 'logged_local';

  if (params.channel === 'whatsapp' && CONFIG.whatsappApiUrl && CONFIG.whatsappApiToken) {
    try {
      const resp = await fetch(CONFIG.whatsappApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${CONFIG.whatsappApiToken}`,
        },
        body: JSON.stringify({
          to: params.recipient,
          message: params.message,
          referenceId: params.bookingId,
        }),
      });
      deliveryStatus = resp.ok ? 'sent' : `failed_${resp.status}`;
    } catch {
      deliveryStatus = 'webhook_error';
    }
  }

  logNotification({
    bookingId: params.bookingId,
    channel: params.channel,
    recipient: params.recipient,
    message: params.message,
    deliveryStatus,
  });
}
