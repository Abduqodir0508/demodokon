# DEMO DOKON — Minimalist Onlayn Do'kon & Telegram Mini App

O'zbekiston bo'ylab yetkazib berishga mo'ljallangan **DEMO DOKON** universal onlayn do'koni demo loyihasi.
Loyiha ikki qismdan iborat:
1. **Frontend (Next.js / React + Tailwind CSS, faqat JavaScript — TypeScript yo'q)** — minimalist, hashamatli, mobile-first katalog va Telegram Mini App.
2. **Backend / Bot (`bot.js`, Node.js + Telegraf + Express)** — `@sizningdokoningiz_bot` orqali Mini App ochuvchi va buyurtmalarni admin Telegram chatiga yuboruvchi bot.

---

## 📁 Loyiha tuzilishi

```text
demodokon/
├── public/
│   └── images/              # Mahsulot rasmlari (3 ta studio foto + 5 ta SVG namuna)
├── src/
│   ├── app/
│   │   ├── api/order/route.js   # Next.js API route (bot.js ga proxy/fallback)
│   │   ├── globals.css          # Tailwind, safe-area va animatsiyalar
│   │   ├── layout.js            # Shriftlar va Telegram WebApp SDK
│   │   └── page.js              # Bosh sahifa
│   ├── components/
│   │   ├── Header.js            # Sticky sarlavha, qidiruv, Light/Dark, savat
│   │   ├── Hero.js              # Asosiy banner va CTA tugmalar
│   │   ├── CategoryPills.js     # Gorizontal kategoriya tugmalari
│   │   ├── ProductCard.js       # Rang, o'lcham va "Savatga qo'shish"
│   │   ├── ProductGrid.js       # 2-ustun (mobil) / 3-4 ustun (desktop)
│   │   ├── CartDrawer.js        # Bottom-sheet savat va buyurtma formasi
│   │   ├── OrderPreviewModal.js # Brauzerda Telegram admin xabari simulyatsiyasi
│   │   ├── Footer.js
│   │   └── Storefront.js        # Asosiy holat va Telegram WebApp integratsiyasi
│   ├── data/
│   │   └── mockData.js          # 8 ta namuna mahsulot, kategoriyalar, shaharlar
│   └── lib/
│       └── formatters.js        # Narx (so'm), Order ID va xabar formatlash
├── bot.js                   # Telegraf bot + Express POST /api/order
├── .env.example             # Muhit o'zgaruvchilari shabloni
├── .gitignore               # .env faylini Git'dan yashiradi
├── package.json
└── README.md
```

---

## ⚙️ 1-qadam: O'rnatish

Node.js (v18+) o'rnatilganiga ishonch hosil qiling va loyiha papkasida paketlarni o'rnating:

```bash
npm install
```

---

## 🔐 2-qadam: `.env` faylini sozlash

`.env.example` dan `.env` nusxa oling (loyihada `.env` tayyor yaratilgan):

```env
BOT_TOKEN=YOUR_TELEGRAM_BOT_TOKEN
ADMIN_CHAT_ID=YOUR_ADMIN_TELEGRAM_CHAT_ID
WEBAPP_URL=https://your-https-url.example
PORT=3001
BOT_API_URL=http://localhost:3001
OPERATOR_USERNAME=sizningdokoningiz_bot
```

- **ADMIN_CHAT_ID** ni olish uchun Telegram'da [@userinfobot](https://t.me/userinfobot) ga `/start` yuboring va chiqqan `Id` raqamini kiriting.
- **WEBAPP_URL** — Telegram Mini App faqat **HTTPS** manzilni qabul qiladi (Vercel URL yoki lokal test uchun `ngrok` / `cloudflared` HTTPS havolasi).

> **Xavfsizlik:** `.env` fayli `.gitignore` ga kiritilgan. `BOT_TOKEN` hech qachon klient-tomon (frontend) kodiga yozilmaydi.

---

## 🚀 3-qadam: Ishga tushirish

### Variant A: Ikkalasini birga ishga tushirish
```bash
npm run dev:all
```

### Variant B: Alohida terminallarda
1. Frontend (Next.js):
   ```bash
   npm run dev
   ```
   Sayt manzili: `http://localhost:3000`

2. Telegram Bot + API (`bot.js`):
   ```bash
   npm run bot
   ```
   Express API: `http://localhost:3001/health`

---

## 📱 4-qadam: Telegram Mini App sifatida ulash

1. Saytni **Vercel** ga joylashtiring yoki lokal testda `ngrok http 3000` buyrug'i bilan HTTPS URL oling.
2. Olingan `https://...` havolani `.env` dagi `WEBAPP_URL` ga yozing.
3. `npm run bot` ni qayta ishga tushiring.
4. Telegram'da [@sizningdokoningiz_bot](https://t.me/sizningdokoningiz_bot) ga `/start` yuboring va **"🛍 Katalogni ochish"** tugmasini bosing.

---

## 🛍 Oddiy brauzerda test qilish

Saytni oddiy brauzerda (`http://localhost:3000`) ochib, mahsulotlarni savatga qo'shing va **"Buyurtmani yuborish"** tugmasini bosing:
- Agar `bot.js` ishlayotgan va `ADMIN_CHAT_ID` sozlangan bo'lsa, buyurtma **to'g'ridan-to'g'ri adminning Telegram chatiga** yuboriladi.
- Aks holda, brauzerda **Telegram admin xabarining jonli ko'rinishi (simulyatsiya modal)** ochiladi.

---

## 🖼 Mahsulot rasmlarini almashtirish

`public/images/` papkasidagi fayllarni o'zingizning haqiqiy mahsulot rasmlaringiz bilan almashtiring va kerak bo'lsa `src/data/mockData.js` dagi `image` yo'lini yangilang.
