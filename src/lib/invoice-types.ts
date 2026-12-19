export type DocumentKind = 'proforma' | 'invoice' | 'official';
export type CurrencyUnit = 'ریال' | 'تومان';
export type PaymentMethod = 'cash' | 'noncash';

export interface PartyInfo {
  name: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  economicCode: string;
  nationalId: string;
  postalCode: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  discount: number;
  tax: number;
}

export interface InvoiceTheme {
  id: string;
  name: string;
  accentHex: string; // e.g. #1e293b
  sectionBgHex: string; // e.g. #e2e8f0
  sectionTextHex: string; // e.g. #0f172a
  tableHeaderBgHex: string;
  tableHeaderTextHex: string;
  totalBgHex: string;
  borderHex: string;
  excelSectionFill: string; // ARGB without #
  excelSectionText: string;
  excelHeaderFill: string;
  excelTotalFill: string;
}

export const INVOICE_THEMES: InvoiceTheme[] = [
  {
    id: 'classic-official',
    name: 'رسمی کلاسیک (مشابه اکسل)',
    accentHex: '#18181b',
    sectionBgHex: '#f1f5f9',
    sectionTextHex: '#09090b',
    tableHeaderBgHex: '#f8fafc',
    tableHeaderTextHex: '#09090b',
    totalBgHex: '#f1f5f9',
    borderHex: '#18181b',
    excelSectionFill: 'FFF1F5F9',
    excelSectionText: 'FF09090B',
    excelHeaderFill: 'FFF8FAFC',
    excelTotalFill: 'FFF1F5F9',
  },
  {
    id: 'navy-executive',
    name: 'سرمه‌ای اجرایی',
    accentHex: '#1e3a5f',
    sectionBgHex: '#1e3a5f',
    sectionTextHex: '#ffffff',
    tableHeaderBgHex: '#e8eff7',
    tableHeaderTextHex: '#0f2942',
    totalBgHex: '#e8eff7',
    borderHex: '#1e3a5f',
    excelSectionFill: 'FF1E3A5F',
    excelSectionText: 'FFFFFFFF',
    excelHeaderFill: 'FFE8EFF7',
    excelTotalFill: 'FFE8EFF7',
  },
  {
    id: 'slate-minimal',
    name: 'ذغالی مدرن',
    accentHex: '#27272a',
    sectionBgHex: '#27272a',
    sectionTextHex: '#ffffff',
    tableHeaderBgHex: '#f4f4f5',
    tableHeaderTextHex: '#18181b',
    totalBgHex: '#f4f4f5',
    borderHex: '#3f3f46',
    excelSectionFill: 'FF27272A',
    excelSectionText: 'FFFFFFFF',
    excelHeaderFill: 'FFF4F4F5',
    excelTotalFill: 'FFF4F4F5',
  },
  {
    id: 'emerald-corp',
    name: 'زمردی شرکتی',
    accentHex: '#065f46',
    sectionBgHex: '#065f46',
    sectionTextHex: '#ffffff',
    tableHeaderBgHex: '#ecfdf5',
    tableHeaderTextHex: '#064e3b',
    totalBgHex: '#ecfdf5',
    borderHex: '#065f46',
    excelSectionFill: 'FF065F46',
    excelSectionText: 'FFFFFFFF',
    excelHeaderFill: 'FFECFDF5',
    excelTotalFill: 'FFECFDF5',
  },
  {
    id: 'burgundy-formal',
    name: 'زرشکی رسمی',
    accentHex: '#7f1d1d',
    sectionBgHex: '#7f1d1d',
    sectionTextHex: '#ffffff',
    tableHeaderBgHex: '#fef2f2',
    tableHeaderTextHex: '#7f1d1d',
    totalBgHex: '#fef2f2',
    borderHex: '#7f1d1d',
    excelSectionFill: 'FF7F1D1D',
    excelSectionText: 'FFFFFFFF',
    excelHeaderFill: 'FFFEF2F2',
    excelTotalFill: 'FFFEF2F2',
  },
];

export interface InvoiceData {
  id: string;
  documentKind: DocumentKind;
  customTitle: string;
  invoiceNumber: string;
  issueDate: string;
  validityText: string;
  currency: CurrencyUnit;
  fontId: string;
  themeId: string;
  usePersianDigits: boolean;
  showOfficialIds: boolean;
  showUnitColumn: boolean;
  showAmountInWords: boolean;
  minVisibleRows: number;
  seller: PartyInfo;
  buyer: PartyInfo;
  items: InvoiceItem[];
  paymentMethod: PaymentMethod;
  notes: string;
  sellerSubtitle: string;
  logoDataUrl?: string;
  stampDataUrl?: string;
  labels?: Partial<InvoiceLabels>;
  updatedAt: string;
}

export interface InvoiceLabels {
  issueDateLabel: string;
  invoiceNumberLabel: string;
  sellerSectionTitle: string;
  buyerSectionTitle: string;
  itemsSectionTitle: string;
  partyNameLabel: string;
  phoneLabel: string;
  provinceLabel: string;
  cityLabel: string;
  addressLabel: string;
  grandTotalLabel: string;
  amountInWordsLabel: string;
  paymentLabel: string;
  cashLabel: string;
  nonCashLabel: string;
  notesLabel: string;
  sellerSignatureLabel: string;
  buyerSignatureLabel: string;
}

export const DEFAULT_INVOICE_LABELS: InvoiceLabels = {
  issueDateLabel: 'تاریخ صدور :',
  invoiceNumberLabel: 'شماره سند :',
  sellerSectionTitle: 'مشخصات فروشنده',
  buyerSectionTitle: 'مشخصات خریدار',
  itemsSectionTitle: 'مشخصات کالا یا خدمات مورد معامله',
  partyNameLabel: 'نام شخص حقیقی / حقوقی :',
  phoneLabel: 'شماره تلفن / نمابر :',
  provinceLabel: 'نشانی : استان :',
  cityLabel: 'شهرستان :',
  addressLabel: 'نشانی :',
  grandTotalLabel: 'جمع کل',
  amountInWordsLabel: 'جمع کل به حروف :',
  paymentLabel: 'شرایط و نحوه فروش :',
  cashLabel: 'نقدی',
  nonCashLabel: 'غیر نقدی',
  notesLabel: 'توضیحات :',
  sellerSignatureLabel: 'مهر و امضاء فروشنده',
  buyerSignatureLabel: 'مهر و امضاء خریدار',
};

export function getInvoiceLabels(data: InvoiceData): InvoiceLabels {
  return {
    ...DEFAULT_INVOICE_LABELS,
    ...(data.labels ?? {}),
  };
}

export interface SellerProfile {
  id: string;
  label: string;
  seller: PartyInfo;
  sellerSubtitle: string;
  logoDataUrl?: string;
  stampDataUrl?: string;
}

export interface BuyerProfile {
  id: string;
  label: string;
  buyer: PartyInfo;
}

export interface SavedItemPreset {
  id: string;
  description: string;
  unit: string;
  unitPrice: number;
  defaultTaxPercent?: number;
}

export interface InvoicePreset {
  id: string;
  name: string;
  description?: string;
  template: InvoiceData;
  createdAt: string;
}

export const DOCUMENT_TITLES: Record<DocumentKind, string> = {
  proforma: 'پیش فاکتور فروش کالا و خدمات',
  invoice: 'فاکتور فروش کالا و خدمات',
  official: 'صورتحساب رسمی فروش کالا و خدمات',
};

export function getInvoiceTitle(data: InvoiceData): string {
  return data.customTitle.trim() || DOCUMENT_TITLES[data.documentKind];
}

export function getTheme(themeId: string): InvoiceTheme {
  return INVOICE_THEMES.find((t) => t.id === themeId) ?? INVOICE_THEMES[0];
}

export function computeItemTotals(item: InvoiceItem) {
  const gross = Math.max(0, Math.round(item.quantity * item.unitPrice));
  const afterDiscount = Math.max(0, gross - Math.round(item.discount));
  const finalTotal = Math.max(0, afterDiscount + Math.round(item.tax));
  return { gross, afterDiscount, finalTotal };
}

export function computeInvoiceTotals(items: InvoiceItem[]) {
  return items.reduce(
    (acc, item) => {
      const t = computeItemTotals(item);
      acc.gross += t.gross;
      acc.discount += Math.round(item.discount);
      acc.afterDiscount += t.afterDiscount;
      acc.tax += Math.round(item.tax);
      acc.grandTotal += t.finalTotal;
      return acc;
    },
    { gross: 0, discount: 0, afterDiscount: 0, tax: 0, grandTotal: 0 }
  );
}

export const DEFAULT_INVOICE: InvoiceData = {
  id: 'default-proforma',
  documentKind: 'proforma',
  customTitle: 'پیش فاکتور فروش کالا و خدمات',
  invoiceNumber: '۱۴۰۴-۱۰۱۸',
  issueDate: '1404/10/18',
  validityText: 'اعتبار پیش فاکتور ۲ روز کاری می‌باشد',
  currency: 'ریال',
  fontId: 'peyda',
  themeId: 'classic-official',
  usePersianDigits: true,
  showOfficialIds: false,
  showUnitColumn: false,
  showAmountInWords: true,
  minVisibleRows: 10,
  sellerSubtitle: '',
  seller: {
    name: 'ارتباط ابزار پارس',
    phone: '',
    province: 'تهران',
    city: 'تهران',
    address: 'تهران - خیابان آزادی - ابتدای اتوبان نواب نبش کوچه فروغ ساختمان توحید واحد ۱',
    economicCode: '',
    nationalId: '',
    postalCode: '',
  },
  buyer: {
    name: 'شرکت فرآورده‌های شیمیایی ایران',
    phone: '',
    province: 'تهران',
    city: 'تهران',
    address: '',
    economicCode: '',
    nationalId: '',
    postalCode: '',
  },
  items: [
    {
      id: 'item-1',
      description: 'دوربین بالت 4 مگاپیکسل لنز متغیر dahua',
      quantity: 4,
      unit: 'عدد',
      unitPrice: 165000000,
      discount: 0,
      tax: 0,
    },
    {
      id: 'item-2',
      description: 'دوربین بالت 4 مگاپیکسل لنز ثابت dahua',
      quantity: 8,
      unit: 'عدد',
      unitPrice: 86000000,
      discount: 0,
      tax: 0,
    },
    {
      id: 'item-3',
      description: 'NVR 32 ch dahua 4232HS-E1',
      quantity: 1,
      unit: 'دستگاه',
      unitPrice: 236000000,
      discount: 0,
      tax: 0,
    },
    {
      id: 'item-4',
      description: 'هارد 4 ترابایت بنفش اصلی',
      quantity: 2,
      unit: 'عدد',
      unitPrice: 243000000,
      discount: 0,
      tax: 0,
    },
    {
      id: 'item-5',
      description: 'سوییچ 5 پورت و 8 پورت',
      quantity: 5,
      unit: 'عدد',
      unitPrice: 70000000,
      discount: 0,
      tax: 0,
    },
    {
      id: 'item-6',
      description: 'اکستندر 100 متر HDMI و USB',
      quantity: 2,
      unit: 'عدد',
      unitPrice: 50000000,
      discount: 0,
      tax: 0,
    },
    {
      id: 'item-7',
      description: 'کابل شبکه cat6 sftp',
      quantity: 610,
      unit: 'متر',
      unitPrice: 550000,
      discount: 0,
      tax: 0,
    },
  ],
  paymentMethod: 'cash',
  notes: [
    '۱- کلیه قطعات شامل ۱ سال گارانتی شرکتی می‌باشند.',
    '۲- با توجه به نوسانات بازار، اعتبار پیش فاکتور ۲ روز کاری می‌باشد.',
    '۳- فاکتور غیر رسمی می‌باشد؛ در صورت نیاز به فاکتور رسمی ۱۰٪ به مبلغ کل اضافه می‌گردد.',
    '۴- کلیه لوازم تا تسویه کامل نزد خریدار به امانت می‌باشد.',
  ].join('\n'),
  updatedAt: new Date().toISOString(),
};
