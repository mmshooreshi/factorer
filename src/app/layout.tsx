import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'فاکتور ساز حرفه‌ای | پیش‌فاکتور و فاکتور رسمی',
  description:
    'ساخت پیش‌فاکتور و فاکتور رسمی فروش کالا و خدمات با خروجی اکسل (XLSX) و PDF و فونت‌های فارسی پیدا، وزیرمتن، یکان بخ و ایران‌سنس',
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
