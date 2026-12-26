import { NextResponse } from 'next/server';
import { formatOrderMessage, generateOrderId } from '@/lib/formatters';
import { processOrderAndNotify } from '@/lib/telegram';

export async function POST(request) {
  try {
    const payload = await request.json();

    if (!payload?.items?.length || !payload?.customer?.name || !payload?.customer?.phone) {
      return NextResponse.json(
        { ok: false, error: "Buyurtma ma'lumotlari to'liq emas." },
        { status: 400 }
      );
    }

    const order = {
      orderId: payload.orderId || generateOrderId(),
      customer: payload.customer,
      items: payload.items,
      total: payload.total,
      source: payload.source || 'web',
      telegramUserId: payload.telegramUserId || null,
      telegramUsername: payload.telegramUsername || null,
      createdAt: new Date().toISOString(),
    };

    // On Vercel (or whenever BOT_TOKEN + ADMIN_CHAT_ID are configured), send directly via Telegram API
    if (process.env.BOT_TOKEN && process.env.ADMIN_CHAT_ID) {
      const result = await processOrderAndNotify(order);
      if (result.delivered) {
        return NextResponse.json(result);
      }
    }

    // Fallback to local bot.js Express server if running
    const botApiUrl = process.env.BOT_API_URL || 'http://localhost:3001';
    try {
      const response = await fetch(`${botApiUrl}/api/order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
        signal: AbortSignal.timeout(4500),
      });

      if (response.ok) {
        const data = await response.json();
        return NextResponse.json({
          ok: true,
          delivered: Boolean(data.delivered),
          simulated: Boolean(data.simulated),
          orderId: data.orderId || order.orderId,
          messageText: data.messageText || formatOrderMessage(order),
          order,
        });
      }
    } catch {
      // bot.js server is not running locally; return simulated preview cleanly
    }

    return NextResponse.json({
      ok: true,
      delivered: false,
      simulated: true,
      orderId: order.orderId,
      messageText: formatOrderMessage(order),
      order,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error?.message || 'Server xatoligi' },
      { status: 500 }
    );
  }
}
