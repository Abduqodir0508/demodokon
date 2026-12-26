import { Inter, Playfair_Display } from 'next/font/google';
import Script from 'next/script';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-playfair',
  display: 'swap',
});

export const metadata = {
  title: 'DEMO DOKON — Minimalist Onlayn Do‘kon | O‘zbekiston bo‘ylab yetkazib berish',
  description:
    'Reels’da ko‘ring — 2 bosishda buyurtma bering. Zamonaviy kiyim, poyabzal va aksessuarlar katalogi.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F4EE' },
    { media: '(prefers-color-scheme: dark)', color: '#0E0E0E' },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="uz" className={`${inter.variable} ${playfair.variable}`} suppressHydrationWarning>
      <head>
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="beforeInteractive"
        />
      </head>
      <body className="font-sans selection:bg-gold/25 selection:text-charcoal dark:selection:text-white">
        {children}
      </body>
    </html>
  );
}
