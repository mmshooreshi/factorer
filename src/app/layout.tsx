import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#0f172a',
};

export const metadata: Metadata = {
  title: 'فاکتور ساز حرفه‌ای | پیش‌فاکتور و فاکتور رسمی',
  description:
    'ساخت پیش‌فاکتور و فاکتور رسمی فروش کالا و خدمات با خروجی اکسل (XLSX) و PDF و فونت‌های فارسی پیدا، وزیرمتن، یکان بخ و ایران‌سنس',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'فاکتور ساز',
  },
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/apple-touch-icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className="h-full antialiased">
      <body className="min-h-full bg-slate-100 text-slate-900 font-ui selection:bg-slate-900 selection:text-white">
        {children}
      </body>
    </html>
  );
}
