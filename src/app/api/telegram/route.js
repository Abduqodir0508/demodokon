import { NextResponse } from 'next/server';
import { callTelegramApi, escapeHtml, processOrderAndNotify } from '@/lib/telegram';

function resolveWebAppUrl(request) {
  const envUrl = process.env.WEBAPP_URL || '';
  if (
    /^https:\/\//i.test(envUrl) &&
    !/^https:\/\/(t\.me|telegram\.me)\//i.test(envUrl) &&
    !/your-domain/i.test(envUrl)
  ) {
    return envUrl;
  }

  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  const proto = request.headers.get('x-forwarded-proto') || 'https';
  if (host && !host.includes('localhost') && !host.includes('127.0.0.1')) {
    return `${proto}://${host}`;
  }
  return '';
}

export async function GET(request) {
  if (!process.env.BOT_TOKEN) {
    return NextResponse.json(
      { ok: false, error: 'BOT_TOKEN Vercel Environment Variables ga kiritilmagan.' },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  const proto = request.headers.get('x-forwarded-proto') || 'https';
  const webhookUrl = `${proto}://${host}/api/telegram`;

  if (searchParams.get('setup') === '1' || (host && !host.includes('localhost'))) {
    try {
      await callTelegramApi('setWebhook', {
        url: webhookUrl,
        drop_pending_updates: true,
      });

      return NextResponse.json({
        ok: true,
        message: 'Telegram Webhook muvaffaqiyatli ulandi! Endi botga /start yuboring.',
        webhookUrl,
        webAppUrl: resolveWebAppUrl(request),
        adminConfigured: Boolean(process.env.ADMIN_CHAT_ID),
      });
    } catch (error) {
      return NextResponse.json(
        { ok: false, error: error.message, webhookUrl },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({
    ok: true,
    service: 'DEMO DOKON Telegram Webhook',
    hint: 'Vercel da webhook ulash uchun ?setup=1 bilan oching.',
  });
}

export async function POST(request) {
  try {
    if (!process.env.BOT_TOKEN) {
      return NextResponse.json({ ok: false, error: 'BOT_TOKEN missing' }, { status: 500 });
    }

    const update = await request.json();
    const message = update?.message;

    if (!message) {
      return NextResponse.json({ ok: true });
    }

    const chatId = message.chat?.id;
    const text = message.text || '';

    // Handle /start command
    if (text.startsWith('/start') && chatId) {
      const firstName = escapeHtml(message.from?.first_name || 'Mehmon');
      const webAppUrl = resolveWebAppUrl(request);
      const operatorUsername = (process.env.OPERATOR_USERNAME || 'sizningdokoningiz_bot').replace(/^@/, '');

      const welcomeText = [
        `Assalomu alaykum, ${firstName}!`,
        ``,
        `🛍 <b>DEMO DOKON</b> ga xush kelibsiz!`,
        `O'zbekiston bo'ylab tez va ishonchli yetkazib berish.`,
        ``,
        webAppUrl
          ? `Quyidagi tugma orqali katalogni ochib, 2 bosishda buyurtma bering:`
          : `Bot tayyor! Mini App tugmasini ulash uchun Vercel URL manzilini tekshiring.`,
      ].join('\n');

      const inlineKeyboard = [];
      if (webAppUrl) {
        inlineKeyboard.push([{ text: '🛍 Katalogni ochish', web_app: { url: webAppUrl } }]);
      }
      inlineKeyboard.push([
        { text: "📞 Operator bilan bog'lanish", url: `https://t.me/${operatorUsername}` },
      ]);

      await callTelegramApi('sendMessage', {
        chat_id: chatId,
        text: welcomeText,
        parse_mode: 'HTML',
        reply_markup: { inline_keyboard: inlineKeyboard },
      });

      return NextResponse.json({ ok: true });
    }

    // Handle web_app_data from Reply Keyboard
    if (message.web_app_data?.data && chatId) {
      const order = JSON.parse(message.web_app_data.data);
      order.source = 'telegram_webapp';
      order.telegramUserId = message.from?.id || chatId;
      order.telegramUsername = message.from?.username || null;
      await processOrderAndNotify(order, chatId);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Telegram webhook error:', error.message);
    return NextResponse.json({ ok: true });
  }
}
