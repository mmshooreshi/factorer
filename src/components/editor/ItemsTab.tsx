'use client';

import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  Copy,
  GripVertical,
  PackagePlus,
  Percent,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { CustomCombobox } from '@/components/ui/CustomCombobox';
import { JalaliDatePicker } from '@/components/ui/JalaliDatePicker';
import {
  computeItemTotals,
  DOCUMENT_TITLES,
  DocumentKind,
  InvoiceData,
  InvoiceItem,
  SavedItemPreset,
} from '@/lib/invoice-types';
import { formatNumber, parseNumberInput } from '@/lib/persian-utils';
import { createUniqueId } from '@/lib/storage';

interface ItemsTabProps {
  data: InvoiceData;
  itemBank: SavedItemPreset[];
  onChange: (updater: (prev: InvoiceData) => InvoiceData) => void;
  onSaveItemPreset: (item: InvoiceItem) => void;
}

const COMMON_UNITS = [
  'عدد',
  'دستگاه',
  'متر',
  'کیلوگرم',
  'بسته',
  'کارتن',
  'ساعت',
  'خدمت',
  'رول',
  'جفت',
  'شاخه',
  'لیتر',
];

export function ItemsTab({
  data,
  itemBank,
  onChange,
  onSaveItemPreset,
}: ItemsTabProps) {
  const money = (v: number) => formatNumber(v, data.usePersianDigits, false);

  const [addedId, setAddedId] = useState<string | null>(null);
  const [movedId, setMovedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteItem, setConfirmDeleteItem] =
    useState<InvoiceItem | null>(null);
  const [bankOpen, setBankOpen] = useState(false);
  const [bankQuery, setBankQuery] = useState('');

  // Pointer-based drag-and-drop state (works on both touch and desktop mouse)
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const dragIndexRef = useRef<number | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const flashAdded = (id: string) => {
    setAddedId(id);
    window.setTimeout(() => {
      setAddedId((cur) => (cur === id ? null : cur));
    }, 1150);
  };

  const flashMoved = (id: string) => {
    setMovedId(id);
    window.setTimeout(() => {
      setMovedId((cur) => (cur === id ? null : cur));
    }, 800);
  };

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
    const id = `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newItem: InvoiceItem = {
      id,
      description: '',
      quantity: 1,
      unit: 'عدد',
      unitPrice: 0,
      discount: 0,
      tax: 0,
    };
    onChange((prev) => ({ ...prev, items: [...prev.items, newItem] }));
    flashAdded(id);
  };

  const insertFromBank = (preset: SavedItemPreset) => {
    const id = createUniqueId('item');
    const tax = preset.defaultTaxPercent
      ? Math.round((preset.unitPrice * preset.defaultTaxPercent) / 100)
      : 0;
    const newItem: InvoiceItem = {
      id,
      description: preset.description,
      quantity: 1,
      unit: preset.unit || 'عدد',
      unitPrice: preset.unitPrice,
      discount: 0,
      tax,
    };
    onChange((prev) => ({ ...prev, items: [...prev.items, newItem] }));
    setBankOpen(false);
    flashAdded(id);
  };

  const duplicateItem = (index: number) => {
    const source = data.items[index];
    if (!source) return;
    const newId = `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    onChange((prev) => {
      const currentSource = prev.items[index];
      if (!currentSource) return prev;
      const copy: InvoiceItem = {
        ...currentSource,
        id: newId,
      };
      const next = [...prev.items];
      next.splice(index + 1, 0, copy);
      return { ...prev, items: next };
    });
    flashAdded(newId);
  };

  const moveItem = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex === toIndex ||
      toIndex < 0 ||
      toIndex >= data.items.length
    ) {
      return;
    }
    const movedItem = data.items[fromIndex];
    onChange((prev) => {
      const next = [...prev.items];
      const [removed] = next.splice(fromIndex, 1);
      if (!removed) return prev;
      next.splice(toIndex, 0, removed);
      return { ...prev, items: next };
    });
    if (movedItem) flashMoved(movedItem.id);
  };

  const executeDeleteItem = (item: InvoiceItem) => {
    setConfirmDeleteItem(null);
    setDeletingId(item.id);
    window.setTimeout(() => {
      onChange((prev) => ({
        ...prev,
        items: prev.items.filter((it) => it.id !== item.id),
      }));
      setDeletingId((cur) => (cur === item.id ? null : cur));
    }, 200);
  };

  const handleDragPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    index: number
  ) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragIndexRef.current = index;
    setDragIndex(index);
  };

  const handleDragPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const currentFrom = dragIndexRef.current;
    if (currentFrom === null || !listRef.current) return;

    const cards = listRef.current.querySelectorAll<HTMLElement>('[data-item-index]');
    for (const card of cards) {
      const rect = card.getBoundingClientRect();
      if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
        const targetIdx = Number(card.dataset.itemIndex);
        if (!Number.isNaN(targetIdx) && targetIdx !== currentFrom) {
          dragIndexRef.current = targetIdx;
          setDragIndex(targetIdx);
          moveItem(currentFrom, targetIdx);
        }
        break;
      }
    }
  };

  const handleDragPointerEnd = () => {
    dragIndexRef.current = null;
    setDragIndex(null);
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

  const filteredBank = itemBank.filter((it) =>
    bankQuery.trim() ? it.description.includes(bankQuery.trim()) : true
  );

  return (
    <div className="space-y-4">
      {/* Document Metadata */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3.5 shadow-2xs">
        <h3 className="text-xs font-bold text-slate-800">مشخصات سند</h3>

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
                className={`whitespace-nowrap rounded-xl px-2 py-2.5 text-[11px] font-medium transition active:scale-[0.98] ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs font-bold'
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
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-slate-500 focus:outline-none"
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
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs tabular-nums focus:border-slate-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              تاریخ صدور
            </label>
            <JalaliDatePicker
              value={data.issueDate}
              onChange={(val) =>
                onChange((prev) => ({ ...prev, issueDate: val }))
              }
              usePersianDigits={data.usePersianDigits}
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
                  className={`whitespace-nowrap rounded-xl py-2 text-xs font-medium transition ${
                    data.currency === curr
                      ? 'bg-slate-900 text-white font-bold'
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
                  className={`whitespace-nowrap rounded-xl py-2 text-xs font-medium transition ${
                    data.paymentMethod === pm.id
                      ? 'bg-slate-900 text-white font-bold'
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
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-slate-500 focus:outline-none"
          />
        </div>
      </section>

      {/* Line Items */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-slate-800 whitespace-nowrap">
            اقلام کالا / خدمات ({money(data.items.length)})
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {itemBank.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setBankQuery('');
                  setBankOpen(true);
                }}
                className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[11px] font-medium text-indigo-800 hover:bg-indigo-100 active:scale-95 transition"
              >
                <PackagePlus className="w-3.5 h-3.5" />
                از بانک اقلام
              </button>
            )}
            <button
              type="button"
              onClick={applyTenPercentTaxAll}
              title="اعمال ۱۰٪ مالیات برای همه ردیف‌ها"
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 active:scale-95 transition"
            >
              <Percent className="w-3 h-3" />
              ۱۰٪ مالیات کل
            </button>
            <button
              type="button"
              onClick={addItem}
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800 active:scale-95 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              ردیف جدید
            </button>
          </div>
        </div>

        <p className="text-[10.5px] text-slate-400">
          برای جابه‌جایی ردیف‌ها می‌توانید دستگیره کنار شماره ردیف را بکشید و رها کنید.
        </p>

        <div ref={listRef} className="space-y-2.5">
          {data.items.map((item, idx) => {
            const totals = computeItemTotals(item);
            const isDragging = dragIndex === idx;
            const isAdded = addedId === item.id;
            const isMoved = movedId === item.id;
            const isDeleting = deletingId === item.id;

            return (
              <div
                key={item.id}
                data-item-index={idx}
                className={`rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5 transition-all duration-200 ${
                  isDragging
                    ? 'scale-[1.01] border-slate-900 bg-white shadow-lg ring-2 ring-slate-900/15 z-10 relative'
                    : ''
                } ${isAdded ? 'animate-row-added' : ''} ${
                  isMoved ? 'animate-row-moved' : ''
                } ${isDeleting ? 'opacity-0 scale-95 -translate-x-3' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onPointerDown={(e) => handleDragPointerDown(e, idx)}
                      onPointerMove={handleDragPointerMove}
                      onPointerUp={handleDragPointerEnd}
                      onPointerCancel={handleDragPointerEnd}
                      title="بکشید تا جابه‌جا شود"
                      className="touch-none cursor-grab active:cursor-grabbing rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                    >
                      <GripVertical className="w-4 h-4" />
                    </button>
                    <span className="inline-flex whitespace-nowrap items-center justify-center rounded-md bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                      ردیف {money(idx + 1)}
                    </span>
                    {isAdded && (
                      <span className="inline-flex whitespace-nowrap items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        اضافه شد
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onSaveItemPreset(item)}
                      disabled={!item.description.trim()}
                      className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50 disabled:opacity-30"
                      title="ذخیره در بانک اقلام"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, idx - 1)}
                      disabled={idx === 0}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                      title="انتقال به بالا"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, idx + 1)}
                      disabled={idx === data.items.length - 1}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                      title="انتقال به پایین"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateItem(idx)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200"
                      title="کپی ردیف"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteItem(item)}
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-100"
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
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-slate-500 focus:outline-none"
                />

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">
                      تعداد / مقدار
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      inputMode="decimal"
                      value={item.quantity || ''}
                      onChange={(e) =>
                        updateItem(item.id, {
                          quantity: parseNumberInput(e.target.value),
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-center tabular-nums focus:border-slate-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">
                      واحد
                    </label>
                    <CustomCombobox
                      value={item.unit}
                      options={COMMON_UNITS}
                      onChange={(val) => updateItem(item.id, { unit: val })}
                      title="انتخاب واحد کالا یا خدمات"
                      placeholder="واحد"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">
                      فی ({data.currency})
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      inputMode="numeric"
                      value={item.unitPrice || ''}
                      onChange={(e) =>
                        updateItem(item.id, {
                          unitPrice: parseNumberInput(e.target.value),
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-center tabular-nums focus:border-slate-500 focus:outline-none"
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
                      inputMode="numeric"
                      value={item.discount || ''}
                      onChange={(e) =>
                        updateItem(item.id, {
                          discount: parseNumberInput(e.target.value),
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-center tabular-nums focus:border-slate-500 focus:outline-none"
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
                        className="whitespace-nowrap text-[10px] font-bold text-slate-600 hover:text-slate-900"
                      >
                        +۱۰٪
                      </button>
                    </div>
                    <input
                      type="text"
                      dir="ltr"
                      inputMode="numeric"
                      value={item.tax || ''}
                      onChange={(e) =>
                        updateItem(item.id, {
                          tax: parseNumberInput(e.target.value),
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-center tabular-nums focus:border-slate-500 focus:outline-none"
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
            <div className="rounded-xl border border-dashed border-slate-300 py-6 text-center text-xs text-slate-500">
              هنوز ردیفی اضافه نشده است. روی «ردیف جدید» کلیک کنید.
            </div>
          )}
        </div>
      </section>

      {/* Notes */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 shadow-2xs">
        <label className="block text-xs font-bold text-slate-800">
          توضیحات و شرایط فروش (پایین فاکتور)
        </label>
        <textarea
          rows={4}
          value={data.notes}
          onChange={(e) =>
            onChange((prev) => ({ ...prev, notes: e.target.value }))
          }
          placeholder="شرایط گارانتی، زمان تحویل، شماره حساب و..."
          className="w-full rounded-xl border border-slate-200 p-2.5 text-xs leading-relaxed focus:border-slate-500 focus:outline-none"
        />
      </section>

      {/* Delete Item Confirm Dialog */}
      <ConfirmDialog
        open={confirmDeleteItem !== null}
        title="حذف ردیف کالا / خدمات"
        message={
          confirmDeleteItem?.description
            ? `آیا از حذف ردیف «${confirmDeleteItem.description}» مطمئن هستید؟`
            : 'آیا از حذف این ردیف از فاکتور مطمئن هستید؟'
        }
        confirmLabel="حذف ردیف"
        onConfirm={() => {
          if (confirmDeleteItem) executeDeleteItem(confirmDeleteItem);
        }}
        onCancel={() => setConfirmDeleteItem(null)}
      />

      {/* Saved Item Bank Picker Modal */}
      {bankOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[1px] sm:items-center sm:p-4 animate-fade-in"
          onClick={() => setBankOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">
                افزودن از بانک اقلام ذخیره‌شده
              </h4>
              <button
                type="button"
                onClick={() => setBankOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative mb-3">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={bankQuery}
                onChange={(e) => setBankQuery(e.target.value)}
                placeholder="جستجو در اقلام..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-9 pl-3 text-xs focus:border-slate-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="max-h-72 space-y-2 overflow-y-auto">
              {filteredBank.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => insertFromBank(preset)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-right hover:bg-slate-50 active:scale-[0.99] transition"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-slate-900">
                      {preset.description}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                      واحد: {preset.unit} • فی: {money(preset.unitPrice)}{' '}
                      {data.currency}
                    </div>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white">
                    افزودن
                  </span>
                </button>
              ))}
              {filteredBank.length === 0 && (
                <p className="py-6 text-center text-xs text-slate-500">
                  موردی در بانک اقلام یافت نشد.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
