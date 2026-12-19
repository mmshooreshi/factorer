export interface FontPreset {
  id: string;
  label: string;
  badge?: string;
  description: string;
  bodyFamily: string;
  headingFamily: string;
  excelBodyFont: string;
  excelHeadingFont: string;
  hasNativeFaNum: boolean;
}

export const FONT_PRESETS: FontPreset[] = [
  {
    id: 'peyda',
    label: 'پیدا (Peyda)',
    badge: 'محبوب‌ترین',
    description: 'مدرن، مهندسی‌شده و بسیار شیک برای پیش‌فاکتورهای شرکتی',
    bodyFamily: "'Peyda', 'Vazirmatn', sans-serif",
    headingFamily: "'Peyda', 'Vazirmatn', sans-serif",
    excelBodyFont: 'Peyda',
    excelHeadingFont: 'Peyda',
    hasNativeFaNum: false,
  },
  {
    id: 'vazirmatn',
    label: 'وزیرمتن (Vazirmatn)',
    badge: 'استاندارد',
    description: 'فوق‌العاده خوانا، متعادل و رسمی برای اسناد و جداول مالی',
    bodyFamily: "'Vazirmatn', sans-serif",
    headingFamily: "'Vazirmatn', sans-serif",
    excelBodyFont: 'Vazirmatn',
    excelHeadingFont: 'Vazirmatn',
    hasNativeFaNum: false,
  },
  {
    id: 'yekan-bakh',
    label: 'یکان بخ (Yekan Bakh)',
    badge: 'حرفه‌ای',
    description: 'ظریف، امروزی و فوق‌العاده تمیز با اعداد فارسی هماهنگ',
    bodyFamily: "'YekanBakhFaNum', 'Vazirmatn', sans-serif",
    headingFamily: "'YekanBakhFaNum', 'Vazirmatn', sans-serif",
    excelBodyFont: 'Yekan Bakh FaNum',
    excelHeadingFont: 'Yekan Bakh FaNum',
    hasNativeFaNum: true,
  },
  {
    id: 'iransansx',
    label: 'ایران‌سنس ایکس (IRANSansX)',
    description: 'کلاسیکِ مدرن، پرکاربردترین فونت سازمانی و نرم‌افزاری ایران',
    bodyFamily: "'IRANSansXFaNum', 'Vazirmatn', sans-serif",
    headingFamily: "'IRANSansXFaNum', 'Vazirmatn', sans-serif",
    excelBodyFont: 'IRANSansXFaNum',
    excelHeadingFont: 'IRANSansXFaNum',
    hasNativeFaNum: true,
  },
  {
    id: 'iranyekan',
    label: 'ایران‌یکان (IRANYekan)',
    description: 'شفاف، دقیق و مناسب جداول پرتراکم اعداد و قیمت',
    bodyFamily: "'IRANYekanFaNum', 'Vazirmatn', sans-serif",
    headingFamily: "'IRANYekanFaNum', 'Vazirmatn', sans-serif",
    excelBodyFont: 'IRANYekanFaNum',
    excelHeadingFont: 'IRANYekanFaNum',
    hasNativeFaNum: true,
  },
  {
    id: 'pelak',
    label: 'پلاک (Pelak)',
    description: 'هندسی، محکم و صنعتی — عالی برای تجهیزات فنی و مهندسی',
    bodyFamily: "'PelakFA', 'Vazirmatn', sans-serif",
    headingFamily: "'PelakFA', 'Vazirmatn', sans-serif",
    excelBodyFont: 'PelakFA',
    excelHeadingFont: 'PelakFA',
    hasNativeFaNum: true,
  },
  {
    id: 'anjoman',
    label: 'انجمن (Anjoman)',
    description: 'شخصیت‌دار، متمایز و استوار برای برندهای تکنولوژی',
    bodyFamily: "'Anjoman', 'Vazirmatn', sans-serif",
    headingFamily: "'Anjoman', 'Vazirmatn', sans-serif",
    excelBodyFont: 'Anjoman',
    excelHeadingFont: 'Anjoman',
    hasNativeFaNum: false,
  },
  {
    id: 'estedad',
    label: 'استعداد (Estedad)',
    description: 'نرم، متوازن و چشم‌نواز با اعداد هم‌عرض جدول',
    bodyFamily: "'EstedadFD', 'Vazirmatn', sans-serif",
    headingFamily: "'EstedadFD', 'Vazirmatn', sans-serif",
    excelBodyFont: 'Estedad-FD',
    excelHeadingFont: 'Estedad-FD',
    hasNativeFaNum: true,
  },
  {
    id: 'doran',
    label: 'دوران (Doran)',
    description: 'رسمی و اداری با ریشه‌های خوش‌نویسی معاصر',
    bodyFamily: "'DoranFaNum', 'Vazirmatn', sans-serif",
    headingFamily: "'DoranFaNum', 'Vazirmatn', sans-serif",
    excelBodyFont: 'DoranFaNum',
    excelHeadingFont: 'DoranFaNum',
    hasNativeFaNum: true,
  },
  {
    id: 'ravi',
    label: 'راوی (Ravi)',
    description: 'شکیل، ملایم و لوکس برای فاکتورهای خدماتی و تجاری',
    bodyFamily: "'RaviFaNum', 'Vazirmatn', sans-serif",
    headingFamily: "'RaviFaNum', 'Vazirmatn', sans-serif",
    excelBodyFont: 'RaviFaNum',
    excelHeadingFont: 'RaviFaNum',
    hasNativeFaNum: true,
  },
  {
    id: 'rokh',
    label: 'رخ (Rokh)',
    description: 'تیترهای خاص و رسمی با خوانایی بالا در چاپ',
    bodyFamily: "'RokhFaNum', 'Vazirmatn', sans-serif",
    headingFamily: "'RokhFaNum', 'Vazirmatn', sans-serif",
    excelBodyFont: 'RokhFaNum',
    excelHeadingFont: 'RokhFaNum',
    hasNativeFaNum: true,
  },
  {
    id: 'alibaba',
    label: 'آلیبابا (Alibaba)',
    description: 'ساده، دوستانه و مدرن برای کسب‌وکارهای دیجیتال',
    bodyFamily: "'Alibaba', 'Vazirmatn', sans-serif",
    headingFamily: "'Alibaba', 'Vazirmatn', sans-serif",
    excelBodyFont: 'Alibaba',
    excelHeadingFont: 'Alibaba',
    hasNativeFaNum: false,
  },
  {
    id: 'classic-nazanin',
    label: 'کلاسیک اداری (B Titr + B Nazanin)',
    badge: 'اداری سنتی',
    description: 'ترکیب سنتی و رسمی تیتر و نازنین — دقیقاً حال‌وهوای اسناد رسمی ایران',
    bodyFamily: "'BNazanin', 'Vazirmatn', sans-serif",
    headingFamily: "'BTitrBd', 'BNazanin', sans-serif",
    excelBodyFont: 'B Nazanin',
    excelHeadingFont: 'B Titr',
    hasNativeFaNum: false,
  },
  {
    id: 'classic-zar',
    label: 'کلاسیک اکسل (B Titr + B Zar)',
    description: 'ترکیب B Titr و B Zar مشابه قالب اصلی فایل اکسل شما',
    bodyFamily: "'BZar', 'BNazanin', sans-serif",
    headingFamily: "'BTitrBd', 'BZar', sans-serif",
    excelBodyFont: 'B Zar',
    excelHeadingFont: 'B Titr',
    hasNativeFaNum: false,
  },
];

export function getFontPreset(id: string): FontPreset {
  return FONT_PRESETS.find((f) => f.id === id) ?? FONT_PRESETS[0];
}
