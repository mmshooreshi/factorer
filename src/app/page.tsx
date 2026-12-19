'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileSpreadsheet,
  FileText,
  Maximize2,
  PenLine,
  Printer,
  Save,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { InvoiceEditor } from '@/components/InvoiceEditor';
import { InvoicePreview } from '@/components/InvoicePreview';
import {
  InstallAppButton,
  IosInstallModal,
  usePwaInstall,
} from '@/components/PwaManager';
import { exportInvoiceToExcel } from '@/lib/export-excel';
import { exportInvoiceToPdf } from '@/lib/export-pdf';
import { FONT_PRESETS } from '@/lib/fonts';
import {
  computeInvoiceTotals,
  DEFAULT_INVOICE,
  DOCUMENT_TITLES,
  INVOICE_THEMES,
  InvoiceData,
  SellerProfile,
} from '@/lib/invoice-types';
import { formatNumber, getTodayJalali } from '@/lib/persian-utils';

const DRAFT_STORAGE_KEY = 'factorer:draft:v1';
const ARCHIVE_STORAGE_KEY = 'factorer:archive:v1';
const SELLERS_STORAGE_KEY = 'factorer:sellers:v1';
const SHEET_WIDTH_PX = 1122;

export default function Home() {
  const [invoice, setInvoice] = useState<InvoiceData>(DEFAULT_INVOICE);
  const [savedInvoices, setSavedInvoices] = useState<InvoiceData[]>([]);
  const [sellerProfiles, setSellerProfiles] = useState<SellerProfile[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const [fitMode, setFitMode] = useState(true);
  const [fitZoom, setFitZoom] = useState(0.82);
  const [manualZoom, setManualZoom] = useState(0.82);
  const [exporting, setExporting] = useState<'excel' | 'pdf' | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const previewContainerRef = useRef<HTMLElement | null>(null);

  const pwa = usePwaInstall();

  const effectiveZoom = fitMode ? fitZoom : manualZoom;
  const totals = computeInvoiceTotals(invoice.items);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2800);
  };

  // Auto-fit preview scale to available container width (mobile & desktop)
  useEffect(() => {
    const el = previewContainerRef.current;
    if (!el) return;

    const updateFit = () => {
      const padding = window.innerWidth < 1024 ? 24 : 48;
      const available = Math.max(280, el.clientWidth - padding);
      const nextFit = Math.min(1, Math.max(0.28, +(available / SHEET_WIDTH_PX).toFixed(3)));
      setFitZoom(nextFit);
    };

    updateFit();
    const observer = new ResizeObserver(updateFit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [mobilePane]);

  // Hydrate from localStorage on mount
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const rawDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
        if (rawDraft) {
          const parsed = JSON.parse(rawDraft) as InvoiceData;
          if (parsed && Array.isArray(parsed.items) && parsed.seller && parsed.buyer) {
            setInvoice(parsed);
          }
        }

        const rawArchive = localStorage.getItem(ARCHIVE_STORAGE_KEY);
        if (rawArchive) {
          const parsedArchive = JSON.parse(rawArchive) as InvoiceData[];
          if (Array.isArray(parsedArchive)) {
            setSavedInvoices(parsedArchive);
          }
        }

        const rawSellers = localStorage.getItem(SELLERS_STORAGE_KEY);
        if (rawSellers) {
          const parsedSellers = JSON.parse(rawSellers) as SellerProfile[];
          if (Array.isArray(parsedSellers)) {
            setSellerProfiles(parsedSellers);
          }
        }
      } catch {
        // Fallback to defaults if localStorage is unavailable or corrupted
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  // Auto-save draft
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(invoice));
    } catch {
      // Ignore storage quota errors
    }
  }, [invoice, hydrated]);

  const updateInvoice = (updater: (prev: InvoiceData) => InvoiceData) => {
    setInvoice((prev) => ({
      ...updater(prev),
      updatedAt: new Date().toISOString(),
    }));
  };

  const persistArchive = (next: InvoiceData[]) => {
    setSavedInvoices(next);
    try {
      localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const persistSellers = (next: SellerProfile[]) => {
    setSellerProfiles(next);
    try {
      localStorage.setItem(SELLERS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSaveToArchive = () => {
    const entry: InvoiceData = {
      ...invoice,
      updatedAt: new Date().toISOString(),
    };
    const existsIndex = savedInvoices.findIndex((item) => item.id === entry.id);
    const next =
      existsIndex >= 0
        ? savedInvoices.map((item, i) => (i === existsIndex ? entry : item))
        : [entry, ...savedInvoices];
    persistArchive(next);
    showToast('سند در بایگانی ذخیره شد');
  };

  const handleLoadInvoice = (loaded: InvoiceData) => {
    setInvoice(loaded);
    showToast('سند از بایگانی بارگذاری شد');
  };

  const handleDeleteInvoice = (id: string) => {
    persistArchive(savedInvoices.filter((item) => item.id !== id));
    showToast('سند از بایگانی حذف شد');
  };

  const handleCreateNew = () => {
    const fresh: InvoiceData = {
      ...DEFAULT_INVOICE,
      id: `inv-${Date.now()}`,
      documentKind: 'proforma',
      customTitle: DOCUMENT_TITLES.proforma,
      invoiceNumber: '',
      issueDate: getTodayJalali(),
      buyer: {
        name: '',
        phone: '',
        province: '',
        city: '',
        address: '',
        economicCode: '',
        nationalId: '',
        postalCode: '',
      },
      items: [
        {
          id: `item-${Date.now()}`,
          description: '',
          quantity: 1,
          unit: 'عدد',
          unitPrice: 0,
          discount: 0,
          tax: 0,
        },
      ],
      notes: '',
      updatedAt: new Date().toISOString(),
    };
    setInvoice(fresh);
    showToast('فاکتور جدید ایجاد شد');
  };

  const handleResetSample = () => {
    setInvoice({
      ...DEFAULT_INVOICE,
      updatedAt: new Date().toISOString(),
    });
    showToast('پیش‌فاکتور نمونه بازگردانی شد');
  };

  const handleSaveSellerProfile = (label: string) => {
    const profile: SellerProfile = {
      id: `seller-${Date.now()}`,
      label,
      seller: { ...invoice.seller },
      sellerSubtitle: invoice.sellerSubtitle,
      logoDataUrl: invoice.logoDataUrl,
      stampDataUrl: invoice.stampDataUrl,
    };
    persistSellers([profile, ...sellerProfiles]);
    showToast('پروفایل فروشنده ذخیره شد');
  };

  const handleLoadSellerProfile = (profile: SellerProfile) => {
    updateInvoice((prev) => ({
      ...prev,
      seller: { ...profile.seller },
      sellerSubtitle: profile.sellerSubtitle,
      logoDataUrl: profile.logoDataUrl,
      stampDataUrl: profile.stampDataUrl,
    }));
    showToast(`پروفایل «${profile.label}» اعمال شد`);
  };

  const handleDeleteSellerProfile = (id: string) => {
    persistSellers(sellerProfiles.filter((p) => p.id !== id));
  };

  const handleExportExcel = async () => {
    setExporting('excel');
    try {
      await exportInvoiceToExcel(invoice);
      showToast('فایل اکسل (XLSX) آماده و دانلود شد');
    } catch {
      showToast('خطا در تولید فایل اکسل');
    } finally {
      setExporting(null);
    }
  };

  const handleExportPdf = async () => {
    if (!sheetRef.current) return;
    setExporting('pdf');
    try {
      await exportInvoiceToPdf(sheetRef.current, invoice);
      showToast('فایل PDF آماده و دانلود شد');
    } catch {
      showToast('خطا در تولید فایل PDF');
    } finally {
      setExporting(null);
    }
  };

  const stepZoom = (delta: number) => {
    const base = effectiveZoom;
    setFitMode(false);
    setManualZoom(Math.min(1.25, Math.max(0.28, +(base + delta).toFixed(2))));
  };

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-slate-100">
      {/* Top Studio Bar */}
      <header className="no-print flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2.5 lg:px-4 shadow-2xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white font-bold text-sm shadow-xs">
            ف
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold text-slate-900">
              فاکتور ساز حرفه‌ای
            </h1>
            <p className="hidden sm:block truncate text-[11px] text-slate-500">
              پیش‌فاکتور و صورتحساب رسمی • خروجی اکسل، PDF و چاپ A4 افقی
            </p>
            <p className="sm:hidden truncate text-[11px] font-medium text-emerald-700 tabular-nums">
              جمع کل: {formatNumber(totals.grandTotal, invoice.usePersianDigits, false)}{' '}
              {invoice.currency}
            </p>
          </div>
        </div>

        {/* Mobile Quick Actions (Save + Install) */}
        <div className="flex items-center gap-1.5 lg:hidden">
          <InstallAppButton
            canInstall={pwa.canInstall}
            onClick={pwa.triggerInstall}
            compact
          />
          <button
            type="button"
            onClick={handleSaveToArchive}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 active:bg-slate-100"
          >
            <Save className="w-3.5 h-3.5" />
            ذخیره
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 active:bg-slate-100"
            title="چاپ"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>

        {/* Desktop Export & Actions */}
        <div className="hidden lg:flex items-center gap-2">
          <InstallAppButton
            canInstall={pwa.canInstall}
            onClick={pwa.triggerInstall}
          />

          <button
            type="button"
            onClick={handleSaveToArchive}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Save className="w-3.5 h-3.5" />
            ذخیره
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            disabled={exporting !== null}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            {exporting === 'excel' ? 'در حال ساخت...' : 'خروجی اکسل'}
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={exporting !== null}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <FileText className="w-3.5 h-3.5" />
            {exporting === 'pdf' ? 'در حال ساخت...' : 'دانلود PDF'}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Printer className="w-3.5 h-3.5" />
            چاپ
          </button>
        </div>
      </header>

      {/* Main Split Studio */}
      <div className="flex flex-1 overflow-hidden">
        {/* Editor Sidebar */}
        <aside
          className={`no-print h-full w-full shrink-0 border-l border-slate-200 bg-slate-50 lg:block lg:w-[440px] xl:w-[470px] ${
            mobilePane === 'editor' ? 'block' : 'hidden'
          }`}
        >
          <InvoiceEditor
            data={invoice}
            savedInvoices={savedInvoices}
            sellerProfiles={sellerProfiles}
            onChange={updateInvoice}
            onSaveInvoice={handleSaveToArchive}
            onLoadInvoice={handleLoadInvoice}
            onDeleteInvoice={handleDeleteInvoice}
            onCreateNew={handleCreateNew}
            onResetSample={handleResetSample}
            onSaveSellerProfile={handleSaveSellerProfile}
            onLoadSellerProfile={handleLoadSellerProfile}
            onDeleteSellerProfile={handleDeleteSellerProfile}
          />
        </aside>

        {/* Live Preview Canvas */}
        <main
          ref={previewContainerRef}
          className={`print-only-root relative flex-1 overflow-auto bg-slate-200/75 p-3 lg:block lg:p-6 ${
            mobilePane === 'preview' ? 'block' : 'hidden'
          }`}
        >
          {/* Preview Controls + Quick Font & Theme Strip */}
          <div className="no-print mb-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-medium text-slate-600">
                پیش‌نمایش زنده (قطع A4 افقی)
              </div>
              <div className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2 py-1 shadow-2xs">
                <button
                  type="button"
                  onClick={() => stepZoom(-0.1)}
                  className="rounded-lg p-1 text-slate-600 hover:bg-slate-100"
                  title="کوچک‌نمایی"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="min-w-[42px] text-center text-xs font-medium tabular-nums text-slate-700">
                  {Math.round(effectiveZoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => stepZoom(0.1)}
                  className="rounded-lg p-1 text-slate-600 hover:bg-slate-100"
                  title="بزرگ‌نمایی"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setFitMode(true)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                    fitMode
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                  title="تنظیم خودکار با عرض صفحه"
                >
                  <Maximize2 className="w-3 h-3" />
                  متناسب
                </button>
              </div>
            </div>

            {/* Quick Font & Theme Test Strip */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <div className="flex shrink-0 items-center gap-1 rounded-xl border border-slate-300/80 bg-white px-2 py-1">
                {INVOICE_THEMES.map((t) => {
                  const active = invoice.themeId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        updateInvoice((prev) => ({ ...prev, themeId: t.id }))
                      }
                      title={t.name}
                      className={`h-5 w-5 rounded-full border transition ${
                        active
                          ? 'scale-110 ring-2 ring-slate-900 ring-offset-1 border-white'
                          : 'border-black/15 opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: t.accentHex }}
                    />
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                {FONT_PRESETS.map((preset) => {
                  const active = invoice.fontId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        updateInvoice((prev) => ({ ...prev, fontId: preset.id }))
                      }
                      style={{ fontFamily: preset.bodyFamily }}
                      className={`shrink-0 rounded-xl px-2.5 py-1 text-xs transition ${
                        active
                          ? 'bg-slate-900 text-white font-bold shadow-xs'
                          : 'border border-slate-300/80 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {preset.label.split(' (')[0]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex justify-center pb-10">
            <div
              className="invoice-sheet-wrapper origin-top transition-transform duration-150 shadow-xl"
              style={{
                transform: `scale(${effectiveZoom})`,
                marginBottom: `${-(1 - effectiveZoom) * 794}px`,
              }}
            >
              <InvoicePreview data={invoice} sheetRef={sheetRef} />
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <nav className="no-print grid grid-cols-4 gap-1.5 border-t border-slate-200 bg-white px-2.5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePane('editor')}
          className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[11px] font-medium transition ${
            mobilePane === 'editor'
              ? 'bg-slate-900 text-white font-bold'
              : 'text-slate-600 active:bg-slate-100'
          }`}
        >
          <PenLine className="w-4 h-4" />
          <span>ویرایشگر</span>
        </button>

        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[11px] font-medium transition ${
            mobilePane === 'preview'
              ? 'bg-slate-900 text-white font-bold'
              : 'text-slate-600 active:bg-slate-100'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>پیش‌نمایش</span>
        </button>

        <button
          type="button"
          onClick={handleExportExcel}
          disabled={exporting !== null}
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-emerald-50 py-2 text-[11px] font-medium text-emerald-800 active:bg-emerald-100 disabled:opacity-50"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>{exporting === 'excel' ? '...' : 'اکسل'}</span>
        </button>

        <button
          type="button"
          onClick={handleExportPdf}
          disabled={exporting !== null}
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-indigo-50 py-2 text-[11px] font-medium text-indigo-900 active:bg-indigo-100 disabled:opacity-50"
        >
          <FileText className="w-4 h-4" />
          <span>{exporting === 'pdf' ? '...' : 'PDF'}</span>
        </button>
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg lg:bottom-4">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* iOS PWA Install Instructions Modal */}
      <IosInstallModal open={pwa.showIosGuide} onClose={pwa.closeIosGuide} />
    </div>
  );
}
