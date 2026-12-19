'use client';

import React, { useRef } from 'react';
import {
  Archive,
  Download,
  FilePlus2,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { computeInvoiceTotals, InvoiceData } from '@/lib/invoice-types';
import { formatDigits, formatNumber } from '@/lib/persian-utils';

interface ArchiveTabProps {
  currentData: InvoiceData;
  savedInvoices: InvoiceData[];
  onSaveCurrent: () => void;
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
  onLoadInvoice,
  onDeleteInvoice,
  onCreateNew,
  onResetSample,
  onImportJson,
}: ArchiveTabProps) {
  const jsonInputRef = useRef<HTMLInputElement>(null);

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
    <div className="space-y-5">
      {/* Quick Actions */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
        <h3 className="text-xs font-bold text-slate-700">عملیات سند</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onSaveCurrent}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800"
          >
            <Archive className="w-3.5 h-3.5" />
            ذخیره در بایگانی
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            فاکتور خالی جدید
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            خروجی JSON
          </button>
          <button
            type="button"
            onClick={() => jsonInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Upload className="w-3.5 h-3.5" />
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
          onClick={onResetSample}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          بازگردانی به پیش‌فاکتور نمونه
        </button>
      </section>

      {/* Saved List */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <h3 className="text-xs font-bold text-slate-700">
          اسناد ذخیره‌شده ({savedInvoices.length})
        </h3>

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
                  className={`rounded-lg border p-3 transition ${
                    isCurrent
                      ? 'border-slate-900 bg-slate-50'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadInvoice(inv)}
                      className="flex-1 text-right"
                    >
                      <div className="text-xs font-bold text-slate-900">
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
                      onClick={() => onDeleteInvoice(inv.id)}
                      className="rounded p-1 text-rose-500 hover:bg-rose-100"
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
    </div>
  );
}
