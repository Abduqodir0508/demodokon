import { formatOrderMessage, formatUZS, generateOrderId } from './formatters';

export function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function callTelegramApi(method, body) {
  const token = process.env.BOT_TOKEN;
  if (!token) {
    throw new Error('BOT_TOKEN is not configured');
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  if (!data.ok) {
    throw new Error(data.description || `Telegram API error (${method})`);
  }
  return data.result;
}

export async function processOrderAndNotify(payload, customerChatId = null) {
  const order = {
    orderId: payload.orderId || generateOrderId(),
    customer: payload.customer || {},
    items: Array.isArray(payload.items) ? payload.items : [],
    total: Number(payload.total) || 0,
    source: payload.source || 'web',
    telegramUserId: payload.telegramUserId || customerChatId || null,
    telegramUsername: payload.telegramUsername || null,
    createdAt: new Date().toISOString(),
  };

  const messageText = formatOrderMessage(order);
  const adminChatId = process.env.ADMIN_CHAT_ID;
  const hasToken = Boolean(process.env.BOT_TOKEN);
  let delivered = false;

  if (hasToken && adminChatId && adminChatId !== 'YOUR_ADMIN_TELEGRAM_CHAT_ID') {
    try {
      await callTelegramApi('sendMessage', {
        chat_id: adminChatId,
        text: messageText,
      });
      delivered = true;
    } catch (err) {
      console.error('Admin Telegram notification error:', err.message);
    }
  }

  const targetCustomerId = customerChatId || order.telegramUserId;
  if (hasToken && targetCustomerId) {
    try {
      await callTelegramApi('sendMessage', {
        chat_id: targetCustomerId,
        text: [
          `✅ Buyurtmangiz qabul qilindi!`,
          ``,
          `Buyurtma raqami: #${order.orderId}`,
          `Jami summa: ${formatUZS(order.total)}`,
          `Shahar: ${order.customer?.city || '-'}`,
          ``,
          `Tez orada operatorimiz siz bilan bog'lanadi. Rahmat!`,
        ].join('\n'),
      });
    } catch (err) {
      console.error('Customer confirmation error:', err.message);
    }
  }

  return {
    ok: true,
    delivered,
    simulated: !delivered,
    orderId: order.orderId,
    messageText,
    order,
  };
}
