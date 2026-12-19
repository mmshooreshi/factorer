'use client';

import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Copy,
  Percent,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  computeItemTotals,
  DOCUMENT_TITLES,
  DocumentKind,
  InvoiceData,
  InvoiceItem,
} from '@/lib/invoice-types';
import {
  formatNumber,
  getTodayJalali,
  parseNumberInput,
} from '@/lib/persian-utils';

interface ItemsTabProps {
  data: InvoiceData;
  onChange: (updater: (prev: InvoiceData) => InvoiceData) => void;
}

const COMMON_UNITS = ['عدد', 'دستگاه', 'متر', 'کیلوگرم', 'بسته', 'ساعت', 'خدمت'];

export function ItemsTab({ data, onChange }: ItemsTabProps) {
  const money = (v: number) => formatNumber(v, data.usePersianDigits, false);

  const handleKindChange = (kind: DocumentKind) => {
    onChange((prev) => ({
      ...prev,
      documentKind: kind,
      customTitle: DOCUMENT_TITLES[kind],
    }));
  };

  const updateItem = (id: string, patch: Partial<InvoiceItem>) => {
    onChange((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      description: '',
      quantity: 1,
      unit: 'عدد',
      unitPrice: 0,
      discount: 0,
      tax: 0,
    };
    onChange((prev) => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const duplicateItem = (index: number) => {
    onChange((prev) => {
      const source = prev.items[index];
      if (!source) return prev;
      const copy: InvoiceItem = {
        ...source,
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      const next = [...prev.items];
      next.splice(index + 1, 0, copy);
      return { ...prev, items: next };
    });
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    onChange((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.items.length) return prev;
      const next = [...prev.items];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, items: next };
    });
  };

  const removeItem = (id: string) => {
    onChange((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  const applyTenPercentTax = (item: InvoiceItem) => {
    const gross = Math.max(0, Math.round(item.quantity * item.unitPrice));
    const afterDiscount = Math.max(0, gross - Math.round(item.discount));
    updateItem(item.id, { tax: Math.round(afterDiscount * 0.1) });
  };

  const applyTenPercentTaxAll = () => {
    onChange((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        const gross = Math.max(0, Math.round(item.quantity * item.unitPrice));
        const afterDiscount = Math.max(0, gross - Math.round(item.discount));
        return { ...item, tax: Math.round(afterDiscount * 0.1) };
      }),
    }));
  };

  return (
    <div className="space-y-5">
      {/* Document Metadata */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-3.5">
        <h3 className="text-xs font-bold text-slate-700">مشخصات سند</h3>

        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: 'proforma', label: 'پیش‌فاکتور' },
              { id: 'invoice', label: 'فاکتور فروش' },
              { id: 'official', label: 'صورتحساب رسمی' },
            ] as const
          ).map((k) => {
            const active = data.documentKind === k.id;
            return (
              <button
                key={k.id}
                type="button"
                onClick={() => handleKindChange(k.id)}
                className={`rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {k.label}
              </button>
            );
          })}
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">
            عنوان بالای فاکتور
          </label>
          <input
            type="text"
            value={data.customTitle}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, customTitle: e.target.value }))
            }
            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-slate-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              شماره سند
            </label>
            <input
              type="text"
              value={data.invoiceNumber}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, invoiceNumber: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs tabular-nums focus:border-slate-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-medium text-slate-600">
                تاریخ صدور
              </label>
              <button
                type="button"
                onClick={() =>
                  onChange((prev) => ({ ...prev, issueDate: getTodayJalali() }))
                }
                className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-600 hover:text-slate-900"
              >
                <Calendar className="w-3 h-3" />
                امروز
              </button>
            </div>
            <input
              type="text"
              dir="ltr"
              value={data.issueDate}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, issueDate: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-center tabular-nums focus:border-slate-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              واحد پول
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(['ریال', 'تومان'] as const).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, currency: curr }))
                  }
                  className={`rounded-lg py-1.5 text-xs font-medium transition ${
                    data.currency === curr
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              نحوه پرداخت
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'cash' as const, label: 'نقدی' },
                { id: 'noncash' as const, label: 'غیر نقدی' },
              ].map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, paymentMethod: pm.id }))
                  }
                  className={`rounded-lg py-1.5 text-xs font-medium transition ${
                    data.paymentMethod === pm.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {pm.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">
            متن اعتبار / زیرنویس هدر
          </label>
          <input
            type="text"
            value={data.validityText}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, validityText: e.target.value }))
            }
            placeholder="مثلاً: اعتبار پیش فاکتور ۲ روز کاری می‌باشد"
            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-slate-500 focus:outline-none"
          />
        </div>
      </section>

      {/* Line Items */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-slate-700">
            اقلام کالا / خدمات ({data.items.length})
          </h3>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={applyTenPercentTaxAll}
              title="اعمال ۱۰٪ مالیات برای همه ردیف‌ها"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
            >
              <Percent className="w-3 h-3" />
              ۱۰٪ مالیات کل
            </button>
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-slate-800"
            >
              <Plus className="w-3.5 h-3.5" />
              ردیف جدید
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {data.items.map((item, idx) => {
            const totals = computeItemTotals(item);
            return (
              <div
                key={item.id}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center justify-center rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                    ردیف {money(idx + 1)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      className="rounded p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                      title="انتقال به بالا"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === data.items.length - 1}
                      className="rounded p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                      title="انتقال به پایین"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateItem(idx)}
                      className="rounded p-1 text-slate-500 hover:bg-slate-200"
                      title="کپی ردیف"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="rounded p-1 text-rose-500 hover:bg-rose-100"
                      title="حذف ردیف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={item.description}
                  onChange={(e) =>
                    updateItem(item.id, { description: e.target.value })
                  }
                  placeholder="شرح کالا یا خدمات..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-slate-500 focus:outline-none"
                />

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">
                      تعداد / مقدار
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={item.quantity || ''}
                      onChange={(e) =>
                        updateItem(item.id, {
                          quantity: parseNumberInput(e.target.value),
                        })
                      }
                      className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-center tabular-nums focus:border-slate-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">
                      واحد
                    </label>
                    <input
                      type="text"
                      list="invoice-units"
                      value={item.unit}
                      onChange={(e) =>
                        updateItem(item.id, { unit: e.target.value })
                      }
                      className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-center focus:border-slate-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">
                      فی ({data.currency})
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={item.unitPrice || ''}
                      onChange={(e) =>
                        updateItem(item.id, {
                          unitPrice: parseNumberInput(e.target.value),
                        })
                      }
                      className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-center tabular-nums focus:border-slate-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">
                      تخفیف ({data.currency})
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={item.discount || ''}
                      onChange={(e) =>
                        updateItem(item.id, {
                          discount: parseNumberInput(e.target.value),
                        })
                      }
                      className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-center tabular-nums focus:border-slate-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-0.5">
                      <label className="text-[10px] text-slate-500">
                        مالیات و عوارض
                      </label>
                      <button
                        type="button"
                        onClick={() => applyTenPercentTax(item)}
                        className="text-[10px] font-medium text-slate-600 hover:text-slate-900"
                      >
                        +۱۰٪
                      </button>
                    </div>
                    <input
                      type="text"
                      dir="ltr"
                      value={item.tax || ''}
                      onChange={(e) =>
                        updateItem(item.id, {
                          tax: parseNumberInput(e.target.value),
                        })
                      }
                      className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-center tabular-nums focus:border-slate-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-200 pt-1.5 text-[11px]">
                  <span className="text-slate-500">جمع نهایی ردیف:</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {money(totals.finalTotal)} {data.currency}
                  </span>
                </div>
              </div>
            );
          })}

          {data.items.length === 0 && (
            <div className="rounded-lg border border-dashed border-slate-300 py-6 text-center text-xs text-slate-500">
              هنوز ردیفی اضافه نشده است. روی «ردیف جدید» کلیک کنید.
            </div>
          )}
        </div>

        <datalist id="invoice-units">
          {COMMON_UNITS.map((u) => (
            <option key={u} value={u} />
          ))}
        </datalist>
      </section>

      {/* Notes */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
        <label className="block text-xs font-bold text-slate-700">
          توضیحات و شرایط فروش (پایین فاکتور)
        </label>
        <textarea
          rows={4}
          value={data.notes}
          onChange={(e) =>
            onChange((prev) => ({ ...prev, notes: e.target.value }))
          }
          placeholder="شرایط گارانتی، زمان تحویل، شماره حساب و..."
          className="w-full rounded-lg border border-slate-200 p-2.5 text-xs leading-relaxed focus:border-slate-500 focus:outline-none"
        />
      </section>
    </div>
  );
}
