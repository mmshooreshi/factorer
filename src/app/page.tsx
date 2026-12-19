'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileSpreadsheet,
  FileText,
  PenLine,
  Printer,
  Save,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { InvoiceEditor } from '@/components/InvoiceEditor';
import { InvoicePreview } from '@/components/InvoicePreview';
import { exportInvoiceToExcel } from '@/lib/export-excel';
import { exportInvoiceToPdf } from '@/lib/export-pdf';
import {
  DEFAULT_INVOICE,
  DOCUMENT_TITLES,
  InvoiceData,
  SellerProfile,
} from '@/lib/invoice-types';
import { getTodayJalali } from '@/lib/persian-utils';

const DRAFT_STORAGE_KEY = 'factorer:draft:v1';
const ARCHIVE_STORAGE_KEY = 'factorer:archive:v1';
const SELLERS_STORAGE_KEY = 'factorer:sellers:v1';

export default function Home() {
  const [invoice, setInvoice] = useState<InvoiceData>(DEFAULT_INVOICE);
  const [savedInvoices, setSavedInvoices] = useState<InvoiceData[]>([]);
  const [sellerProfiles, setSellerProfiles] = useState<SellerProfile[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const [zoom, setZoom] = useState<number>(0.82);
  const [exporting, setExporting] = useState<'excel' | 'pdf' | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const sheetRef = useRef<HTMLDivElement | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2800);
  };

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

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-100">
      {/* Top Studio Bar */}
      <header className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white font-bold text-sm">
            ف
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900">
              فاکتور ساز حرفه‌ای
            </h1>
            <p className="text-[11px] text-slate-500">
              پیش‌فاکتور و صورتحساب رسمی • خروجی اکسل، PDF و چاپ A4 افقی
            </p>
          </div>
        </div>

        {/* Mobile View Switcher */}
        <div className="flex items-center rounded-lg bg-slate-100 p-1 lg:hidden">
          <button
            type="button"
            onClick={() => setMobilePane('editor')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
              mobilePane === 'editor'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            <PenLine className="w-3.5 h-3.5" />
            ویرایشگر
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('preview')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
              mobilePane === 'preview'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            پیش‌نمایش
          </button>
        </div>

        {/* Export & Actions */}
        <div className="flex flex-wrap items-center gap-2">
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
          className={`print-only-root relative flex-1 overflow-auto bg-slate-200/75 p-4 lg:block lg:p-6 ${
            mobilePane === 'preview' ? 'block' : 'hidden'
          }`}
        >
          {/* Zoom Bar */}
          <div className="no-print mb-4 flex items-center justify-between">
            <div className="text-xs font-medium text-slate-600">
              پیش‌نمایش زنده (قطع A4 افقی)
            </div>
            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1 shadow-2xs">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))}
                className="rounded p-1 text-slate-600 hover:bg-slate-100"
                title="کوچک‌نمایی"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="min-w-[44px] text-center text-xs font-medium tabular-nums text-slate-700">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.25, +(z + 0.1).toFixed(2)))}
                className="rounded p-1 text-slate-600 hover:bg-slate-100"
                title="بزرگ‌نمایی"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex justify-center pb-10">
            <div
              className="invoice-sheet-wrapper origin-top transition-transform duration-150 shadow-xl"
              style={{ transform: `scale(${zoom})` }}
            >
              <InvoicePreview data={invoice} sheetRef={sheetRef} />
            </div>
          </div>
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
