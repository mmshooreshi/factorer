'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  Archive,
  BookmarkCheck,
  Download,
  ExternalLink,
  FilePlus2,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { computeInvoiceTotals, InvoiceData } from '@/lib/invoice-types';
import { formatDigits, formatNumber } from '@/lib/persian-utils';

interface ArchiveTabProps {
  currentData: InvoiceData;
  savedInvoices: InvoiceData[];
  onSaveCurrent: () => void;
  onSaveAsPreset: (name: string) => void;
  onLoadInvoice: (invoice: InvoiceData) => void;
  onDeleteInvoice: (id: string) => void;
  onCreateNew: () => void;
  onResetSample: () => void;
  onImportJson: (invoice: InvoiceData) => void;
}

export function ArchiveTab({
  currentData,
  savedInvoices,
  onSaveCurrent,
  onSaveAsPreset,
  onLoadInvoice,
  onDeleteInvoice,
  onCreateNew,
  onResetSample,
  onImportJson,
}: ArchiveTabProps) {
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const [presetName, setPresetName] = useState('');
  const [confirmAction, setConfirmAction] = useState<
    | { type: 'delete'; id: string; label: string }
    | { type: 'new' }
    | { type: 'reset' }
    | null
  >(null);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(currentData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `invoice-${currentData.invoiceNumber || 'draft'}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as InvoiceData;
      if (parsed && Array.isArray(parsed.items) && parsed.seller && parsed.buyer) {
        onImportJson({
          ...parsed,
          id: `inv-${Date.now()}`,
          updatedAt: new Date().toISOString(),
        });
      }
    } catch {
      // Ignore malformed JSON
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      {/* Dedicated Library & Presets Page Banner */}
      <Link
        href="/saved"
        className="flex items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4 text-indigo-950 hover:bg-indigo-100/80 transition active:scale-[0.99]"
      >
        <div className="min-w-0">
          <div className="text-xs font-bold">
            صفحه کامل ذخیره‌ها و پریست‌ها
          </div>
          <p className="mt-0.5 text-[11px] text-indigo-700">
            مدیریت فاکتورها، قالب‌های آماده، مشتریان و بانک اقلام برای استفاده مجدد
          </p>
        </div>
        <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white">
          باز کردن
          <ExternalLink className="w-3.5 h-3.5" />
        </span>
      </Link>

      {/* Save as Reusable Preset */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-2xs">
        <h3 className="text-xs font-bold text-slate-800">
          ساخت قالب (پریست) قابل استفاده مجدد
        </h3>
        <div className="flex gap-2">
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="نام قالب (مثلاً: پیش‌فاکتور دوربین مداربسته)..."
            className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              const title =
                presetName.trim() ||
                currentData.buyer.name.trim() ||
                'قالب سفارشی';
              onSaveAsPreset(title);
              setPresetName('');
            }}
            className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 active:scale-95 transition"
          >
            <BookmarkCheck className="w-3.5 h-3.5" />
            ذخیره پریست
          </button>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-2xs">
        <h3 className="text-xs font-bold text-slate-800">عملیات سند</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onSaveCurrent}
            className="inline-flex whitespace-nowrap items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white hover:bg-slate-800 active:scale-95 transition"
          >
            <Archive className="w-3.5 h-3.5 shrink-0" />
            ذخیره در بایگانی
          </button>
          <button
            type="button"
            onClick={() => setConfirmAction({ type: 'new' })}
            className="inline-flex whitespace-nowrap items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 active:scale-95 transition"
          >
            <FilePlus2 className="w-3.5 h-3.5 shrink-0" />
            فاکتور خالی جدید
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex whitespace-nowrap items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 active:scale-95 transition"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            خروجی JSON
          </button>
          <button
            type="button"
            onClick={() => jsonInputRef.current?.click()}
            className="inline-flex whitespace-nowrap items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 active:scale-95 transition"
          >
            <Upload className="w-3.5 h-3.5 shrink-0" />
            ورودی JSON
          </button>
          <input
            ref={jsonInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>
        <button
          type="button"
          onClick={() => setConfirmAction({ type: 'reset' })}
          className="flex w-full whitespace-nowrap items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          بازگردانی به پیش‌فاکتور نمونه
        </button>
      </section>

      {/* Saved List */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-slate-800 whitespace-nowrap">
            اسناد ذخیره‌شده ({formatDigits(savedInvoices.length, true)})
          </h3>
          <Link
            href="/saved"
            className="whitespace-nowrap text-[11px] font-bold text-indigo-600 hover:text-indigo-700"
          >
            مشاهده همه
          </Link>
        </div>

        {savedInvoices.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-500">
            هنوز سندی در بایگانی ذخیره نشده است.
          </p>
        ) : (
          <div className="space-y-2">
            {savedInvoices.map((inv) => {
              const totals = computeInvoiceTotals(inv.items);
              const isCurrent = inv.id === currentData.id;
              return (
                <div
                  key={inv.id}
                  className={`rounded-xl border p-3 transition ${
                    isCurrent
                      ? 'border-slate-900 bg-slate-50'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadInvoice(inv)}
                      className="flex-1 text-right min-w-0"
                    >
                      <div className="truncate text-xs font-bold text-slate-900">
                        {inv.buyer.name || 'خریدار بدون نام'}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                        شماره: {formatDigits(inv.invoiceNumber || '—', true)} •{' '}
                        {formatDigits(inv.issueDate || '—', true)}
                      </div>
                      <div className="mt-1 text-[11px] font-medium text-slate-700 tabular-nums">
                        مبلغ کل: {formatNumber(totals.grandTotal, true, false)}{' '}
                        {inv.currency}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setConfirmAction({
                          type: 'delete',
                          id: inv.id,
                          label: inv.buyer.name || inv.invoiceNumber || 'این سند',
                        })
                      }
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-100 shrink-0"
                      title="حذف از بایگانی"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={confirmAction !== null}
        title={
          confirmAction?.type === 'delete'
            ? 'حذف سند از بایگانی'
            : confirmAction?.type === 'new'
              ? 'ایجاد فاکتور خالی جدید'
              : 'بازگردانی به پیش‌فاکتور نمونه'
        }
        message={
          confirmAction?.type === 'delete'
            ? `آیا از حذف «${confirmAction.label}» مطمئن هستید؟ این عمل قابل بازگشت نیست.`
            : confirmAction?.type === 'new'
              ? 'اطلاعات فعلی جایگزین یک فاکتور خالی جدید می‌شوند. اگر سند فعلی را ذخیره نکرده‌اید ابتدا آن را ذخیره کنید.'
              : 'سند فعلی با پیش‌فاکتور نمونه جایگزین می‌شود. ادامه می‌دهید؟'
        }
        confirmLabel={
          confirmAction?.type === 'delete' ? 'حذف سند' : 'تایید و ادامه'
        }
        variant={confirmAction?.type === 'delete' ? 'danger' : 'primary'}
        onConfirm={() => {
          if (!confirmAction) return;
          if (confirmAction.type === 'delete') {
            onDeleteInvoice(confirmAction.id);
          } else if (confirmAction.type === 'new') {
            onCreateNew();
          } else {
            onResetSample();
          }
          setConfirmAction(null);
        }}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
