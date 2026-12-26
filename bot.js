require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Telegraf, Markup } = require('telegraf');

const BOT_TOKEN = process.env.BOT_TOKEN;
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID;
const WEBAPP_URL = process.env.WEBAPP_URL || '';
const PORT = Number(process.env.PORT) || 3001;
const OPERATOR_USERNAME = (process.env.OPERATOR_USERNAME || 'sizningdokoningiz_bot').replace(/^@/, '');

if (!BOT_TOKEN) {
  console.error('❌ BOT_TOKEN topilmadi! .env faylini tekshiring.');
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);
const app = express();

app.use(cors());
app.use(express.json());

/**
 * Format number into Uzbek soum format: 480000 -> "480 000 so'm"
 */
function formatUZS(amount) {
  const num = Number(amount) || 0;
  return `${num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm`;
}

/**
 * Generate a simple order ID if frontend did not supply one.
 */
function generateOrderId() {
  return `DD-${Math.floor(1000 + Math.random() * 9000)}`;
}

/**
 * Format order payload into a clean admin Telegram message.
 */
function formatOrderMessage(order) {
  const itemsText = (order.items || [])
    .map((item, idx) => {
      const lineTotal = formatUZS(Number(item.price) * Number(item.qty));
      return [
        `${idx + 1}. ${item.name}`,
        `   • O'lcham: ${item.size || '-'} | Rang: ${item.color || '-'}`,
        `   • Soni: ${item.qty} dona — ${lineTotal}`,
      ].join('\n');
    })
    .join('\n');

  const sourceLabel =
    order.source === 'telegram_webapp' ? 'Telegram Mini App' : 'Veb-sayt';

  const usernameLine = order.telegramUsername
    ? `\n🔗 Telegram: @${order.telegramUsername}`
    : '';

  return [
    `🛍 YANGI BUYURTMA — #${order.orderId}`,
    `━━━━━━━━━━━━━━━━━━`,
    `👤 Mijoz: ${order.customer?.name || "Noma'lum"}`,
    `📞 Telefon: ${order.customer?.phone || '-'}${usernameLine}`,
    `📍 Shahar: ${order.customer?.city || '-'}`,
    `🌐 Manba: ${sourceLabel}`,
    ``,
    `📦 Mahsulotlar:`,
    itemsText,
    `━━━━━━━━━━━━━━━━━━`,
    `💰 Jami: ${formatUZS(order.total)}`,
  ].join('\n');
}

/**
 * Send formatted order to ADMIN_CHAT_ID (and confirm to customer when chatId exists).
 */
async function processIncomingOrder(order, customerChatId = null) {
  const normalizedOrder = {
    orderId: order.orderId || generateOrderId(),
    customer: order.customer || {},
    items: Array.isArray(order.items) ? order.items : [],
    total: Number(order.total) || 0,
    source: order.source || 'web',
    telegramUserId: order.telegramUserId || customerChatId || null,
    telegramUsername: order.telegramUsername || null,
  };

  const messageText = formatOrderMessage(normalizedOrder);
  let delivered = false;

  if (ADMIN_CHAT_ID && ADMIN_CHAT_ID !== 'YOUR_ADMIN_TELEGRAM_CHAT_ID') {
    try {
      await bot.telegram.sendMessage(ADMIN_CHAT_ID, messageText);
      delivered = true;
    } catch (err) {
      console.error('❌ Adminga xabar yuborishda xatolik:', err.message);
    }
  } else {
    console.log('\n⚠️ ADMIN_CHAT_ID sozlanmagan. Buyurtma konsolga chiqarildi:');
    console.log(messageText);
  }

  const targetCustomerId = customerChatId || normalizedOrder.telegramUserId;
  if (targetCustomerId) {
    try {
      await bot.telegram.sendMessage(
        targetCustomerId,
        [
          `✅ Buyurtmangiz qabul qilindi!`,
          ``,
          `Buyurtma raqami: #${normalizedOrder.orderId}`,
          `Jami summa: ${formatUZS(normalizedOrder.total)}`,
          `Shahar: ${normalizedOrder.customer.city || '-'}`,
          ``,
          `Tez orada operatorimiz siz bilan bog'lanadi. Rahmat!`,
        ].join('\n')
      );
    } catch (err) {
      console.error('⚠️ Mijozga tasdiq yuborib bo‘lmadi:', err.message);
    }
  }

  return {
    ok: true,
    delivered,
    simulated: !delivered,
    orderId: normalizedOrder.orderId,
    messageText,
  };
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ---------- Telegram Bot Handlers ----------

bot.catch((err, ctx) => {
  console.error(`❌ Bot xatoligi (${ctx.updateType}):`, err.message);
});

bot.start(async (ctx) => {
  const firstName = escapeHtml(ctx.from?.first_name || 'Mehmon');
  const isHttpsWebApp =
    /^https:\/\//i.test(WEBAPP_URL) &&
    !/^https:\/\/(t\.me|telegram\.me)\//i.test(WEBAPP_URL) &&
    !/your-domain/i.test(WEBAPP_URL);

  const welcomeText = [
    `Assalomu alaykum, ${firstName}!`,
    ``,
    `🛍 <b>DEMO DOKON</b> ga xush kelibsiz!`,
    `O'zbekiston bo'ylab tez va ishonchli yetkazib berish.`,
    ``,
    isHttpsWebApp
      ? `Quyidagi tugma orqali katalogni ochib, 2 bosishda buyurtma bering:`
      : `Katalog hozir lokal rejimda (<code>http://localhost:3000</code>) ishlamoqda.\nTelegram Mini App tugmasini yoqish uchun <code>.env</code> dagi <code>WEBAPP_URL</code> ga HTTPS manzil (masalan, ngrok yoki Vercel) kiriting.`,
  ].join('\n');

  const buttons = [];
  if (isHttpsWebApp) {
    buttons.push([Markup.button.webApp('🛍 Katalogni ochish', WEBAPP_URL)]);
  }
  buttons.push([
    Markup.button.url("📞 Operator bilan bog'lanish", `https://t.me/${OPERATOR_USERNAME}`),
  ]);

  await ctx.reply(welcomeText, {
    parse_mode: 'HTML',
    ...Markup.inlineKeyboard(buttons),
  });

  // Optional reply keyboard for seamless tg.sendData() support
  if (isHttpsWebApp) {
    await ctx.reply(
      "Tezkor kirish uchun pastdagi tugmadan ham foydalanishingiz mumkin:",
      Markup.keyboard([
        [Markup.button.webApp('🛍 Katalogni ochish', WEBAPP_URL)],
      ]).resize()
    );
  }
});

bot.on('web_app_data', async (ctx) => {
  try {
    const rawData = ctx.webAppData?.data?.text();
    if (!rawData) return;

    const order = JSON.parse(rawData);
    order.source = 'telegram_webapp';
    order.telegramUserId = ctx.from?.id || null;
    order.telegramUsername = ctx.from?.username || null;

    await processIncomingOrder(order, ctx.chat?.id);
  } catch (err) {
    console.error('❌ web_app_data xatolik:', err.message);
    await ctx.reply("Buyurtmani qayta ishlashda xatolik yuz berdi. Iltimos, qayta urinib ko'ring.");
  }
});

// ---------- Express API Server ----------

app.get('/', (_req, res) => {
  res.send(`<!doctype html>
<html lang="uz">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DEMO DOKON Bot API</title></head>
<body style="font-family:system-ui,sans-serif;background:#F7F4EE;color:#141414;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0;padding:24px;">
  <div style="max-width:440px;background:#fff;border:1px solid #E5DFD5;border-radius:16px;padding:24px;text-align:center;">
    <h1 style="margin:0 0 8px;font-size:20px;">DEMO DOKON — Bot API ishlamoqda</h1>
    <p style="margin:0 0 18px;font-size:14px;color:#555;">Bu port (${PORT}) faqat Telegram bot va buyurtmalar API si uchun. Do'kon (sayt) 3000-portda ochiladi.</p>
    <a href="http://localhost:3000" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#141414;color:#fff;text-decoration:none;font-size:14px;font-weight:500;">Do'konni ochish (localhost:3000)</a>
  </div>
</body>
</html>`);
});

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'DEMO DOKON Bot & API',
    adminConfigured: Boolean(ADMIN_CHAT_ID),
    webappUrlConfigured: /^https:\/\//i.test(WEBAPP_URL),
  });
});

app.post('/api/order', async (req, res) => {
  try {
    const payload = req.body;
    if (!payload || !Array.isArray(payload.items) || payload.items.length === 0) {
      return res.status(400).json({ ok: false, error: "Savat bo'sh." });
    }
    if (!payload.customer?.name || !payload.customer?.phone) {
      return res.status(400).json({ ok: false, error: "Ism va telefon raqam kiritilishi shart." });
    }

    const result = await processIncomingOrder(payload);
    return res.json(result);
  } catch (err) {
    console.error('❌ POST /api/order xatolik:', err.message);
    return res.status(500).json({ ok: false, error: 'Server xatoligi.' });
  }
});

// Start Express + Bot
app.listen(PORT, () => {
  console.log(`🚀 Express API server ishga tushdi: http://localhost:${PORT}`);
});

bot
  .launch()
  .then(() => {
    console.log('🤖 Telegram bot muvaffaqiyatli ishga tushdi! (@sizningdokoningiz_bot)');
  })
  .catch((err) => {
    console.error('❌ Telegram botni ishga tushirishda xatolik:', err.message);
  });

// Graceful shutdown
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
