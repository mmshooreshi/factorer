import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'فاکتور ساز حرفه‌ای | پیش‌فاکتور و فاکتور رسمی',
    short_name: 'فاکتور ساز',
    description:
      'ساخت سریع پیش‌فاکتور و فاکتور رسمی فروش کالا و خدمات روی موبایل و دسکتاپ با خروجی اکسل، PDF و چاپ A4',
    start_url: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#f1f5f9',
    theme_color: '#0f172a',
    dir: 'rtl',
    lang: 'fa',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
