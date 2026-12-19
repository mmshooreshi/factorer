'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Archive,
  ArrowRight,
  BookmarkCheck,
  Building2,
  CheckCircle2,
  Copy,
  FilePlus2,
  Layers,
  Package,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { CustomCombobox } from '@/components/ui/CustomCombobox';
import {
  BuyerProfile,
  computeInvoiceTotals,
  DEFAULT_INVOICE,
  InvoiceData,
  InvoicePreset,
  SavedItemPreset,
  SellerProfile,
} from '@/lib/invoice-types';
import {
  formatDigits,
  formatNumber,
  getTodayJalali,
  parseNumberInput,
} from '@/lib/persian-utils';
import {
  createUniqueId,
  loadLibrarySnapshot,
  readStorage,
  STORAGE_KEYS,
  writeStorage,
} from '@/lib/storage';

type LibraryTab = 'presets' | 'invoices' | 'parties' | 'items';

const UNIT_OPTIONS = [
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
];

export default function SavedLibraryPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<LibraryTab>('presets');
  const [query, setQuery] = useState('');

  const [invoices, setInvoices] = useState<InvoiceData[]>([]);
  const [presets, setPresets] = useState<InvoicePreset[]>([]);
  const [sellers, setSellers] = useState<SellerProfile[]>([]);
  const [buyers, setBuyers] = useState<BuyerProfile[]>([]);
  const [itemBank, setItemBank] = useState<SavedItemPreset[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  // New item preset form
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemUnit, setNewItemUnit] = useState('عدد');
  const [newItemPrice, setNewItemPrice] = useState('');

  // Confirm delete dialog
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'preset' | 'invoice' | 'seller' | 'buyer' | 'item';
    id: string;
    label: string;
  } | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 2600);
  };

  useEffect(() => {
    queueMicrotask(() => {
      const snap = loadLibrarySnapshot();
      setInvoices(snap.invoices);
      setPresets(snap.presets);
      setSellers(snap.sellers);
      setBuyers(snap.buyers);
      setItemBank(snap.itemBank);
    });
  }, []);

  const openInStudio = (data: InvoiceData) => {
    writeStorage(STORAGE_KEYS.draft, data);
    router.push('/');
  };

  const handleUsePreset = (preset: InvoicePreset) => {
    const fresh: InvoiceData = {
      ...preset.template,
      id: createUniqueId('inv'),
      issueDate: getTodayJalali(),
      invoiceNumber: '',
      updatedAt: new Date().toISOString(),
    };
    openInStudio(fresh);
  };

  const handleSaveCurrentDraftAsPreset = () => {
    const draft = readStorage<InvoiceData>(STORAGE_KEYS.draft, DEFAULT_INVOICE);
    const name =
      draft.buyer.name.trim() ||
      draft.customTitle.trim() ||
      'قالب از پیش‌نویس فعلی';
    const entry: InvoicePreset = {
      id: `preset-${Date.now()}`,
      name,
      template: draft,
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...presets];
    setPresets(next);
    writeStorage(STORAGE_KEYS.presets, next);
    showToast(`قالب «${name}» ساخته شد`);
  };

  const handleConvertInvoiceToPreset = (inv: InvoiceData) => {
    const name = inv.buyer.name.trim() || inv.customTitle || 'قالب جدید';
    const entry: InvoicePreset = {
      id: `preset-${Date.now()}`,
      name,
      template: inv,
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...presets];
    setPresets(next);
    writeStorage(STORAGE_KEYS.presets, next);
    setActiveTab('presets');
    showToast(`به عنوان قالب «${name}» ذخیره شد`);
  };

  const handleDuplicateInvoiceToStudio = (inv: InvoiceData) => {
    const copy: InvoiceData = {
      ...inv,
      id: `inv-${Date.now()}`,
      issueDate: getTodayJalali(),
      invoiceNumber: '',
      updatedAt: new Date().toISOString(),
    };
    openInStudio(copy);
  };

  const handleApplySeller = (profile: SellerProfile) => {
    const draft = readStorage<InvoiceData>(STORAGE_KEYS.draft, DEFAULT_INVOICE);
    openInStudio({
      ...draft,
      seller: { ...profile.seller },
      sellerSubtitle: profile.sellerSubtitle,
      logoDataUrl: profile.logoDataUrl,
      stampDataUrl: profile.stampDataUrl,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleApplyBuyer = (profile: BuyerProfile) => {
    const draft = readStorage<InvoiceData>(STORAGE_KEYS.draft, DEFAULT_INVOICE);
    openInStudio({
      ...draft,
      buyer: { ...profile.buyer },
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddItemToDraft = (preset: SavedItemPreset) => {
    const draft = readStorage<InvoiceData>(STORAGE_KEYS.draft, DEFAULT_INVOICE);
    const nextDraft: InvoiceData = {
      ...draft,
      items: [
        ...draft.items,
        {
          id: createUniqueId('item'),
          description: preset.description,
          quantity: 1,
          unit: preset.unit || 'عدد',
          unitPrice: preset.unitPrice,
          discount: 0,
          tax: 0,
        },
      ],
      updatedAt: new Date().toISOString(),
    };
    writeStorage(STORAGE_KEYS.draft, nextDraft);
    showToast(`«${preset.description}» به فاکتور فعلی اضافه شد`);
  };

  const handleCreateItemPreset = (e: React.FormEvent) => {
    e.preventDefault();
    const desc = newItemDesc.trim();
    if (!desc) return;
    const entry: SavedItemPreset = {
      id: `bank-${Date.now()}`,
      description: desc,
      unit: newItemUnit || 'عدد',
      unitPrice: parseNumberInput(newItemPrice),
    };
    const next = [entry, ...itemBank];
    setItemBank(next);
    writeStorage(STORAGE_KEYS.itemBank, next);
    setNewItemDesc('');
    setNewItemPrice('');
    showToast('کالا در بانک اقلام ذخیره شد');
  };

  const executeDelete = () => {
    if (!confirmDelete) return;
    const { kind, id } = confirmDelete;
    if (kind === 'preset') {
      const next = presets.filter((p) => p.id !== id);
      setPresets(next);
      writeStorage(STORAGE_KEYS.presets, next);
    } else if (kind === 'invoice') {
      const next = invoices.filter((i) => i.id !== id);
      setInvoices(next);
      writeStorage(STORAGE_KEYS.archive, next);
    } else if (kind === 'seller') {
      const next = sellers.filter((s) => s.id !== id);
      setSellers(next);
      writeStorage(STORAGE_KEYS.sellers, next);
    } else if (kind === 'buyer') {
      const next = buyers.filter((b) => b.id !== id);
      setBuyers(next);
      writeStorage(STORAGE_KEYS.buyers, next);
    } else if (kind === 'item') {
      const next = itemBank.filter((it) => it.id !== id);
      setItemBank(next);
      writeStorage(STORAGE_KEYS.itemBank, next);
    }
    setConfirmDelete(null);
    showToast('با موفقیت حذف شد');
  };

  const q = query.trim();
  const filteredPresets = presets.filter((p) =>
    q ? p.name.includes(q) || p.template.buyer.name.includes(q) : true
  );
  const filteredInvoices = invoices.filter((i) =>
    q
      ? i.buyer.name.includes(q) ||
        i.invoiceNumber.includes(q) ||
        i.customTitle.includes(q)
      : true
  );
  const filteredSellers = sellers.filter((s) =>
    q ? s.label.includes(q) || s.seller.name.includes(q) : true
  );
  const filteredBuyers = buyers.filter((b) =>
    q ? b.label.includes(q) || b.buyer.name.includes(q) : true
  );
  const filteredItems = itemBank.filter((it) =>
    q ? it.description.includes(q) : true
  );

  return (
    <div className="min-h-[100dvh] bg-slate-100 pb-10">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white px-3 sm:px-4 py-2.5 sm:py-3 shadow-2xs">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 sm:px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 active:scale-95 transition"
            >
              <ArrowRight className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">بازگشت</span>
              <span className="hidden sm:inline">بازگشت به استودیو</span>
            </Link>
            <div className="min-w-0">
              <h1 className="truncate text-xs sm:text-base font-bold text-slate-900">
                <span className="sm:hidden">ذخیره‌ها و پریست‌ها</span>
                <span className="hidden sm:inline">کتابخانه ذخیره‌ها و پریست‌ها</span>
              </h1>
              <p className="hidden sm:block truncate text-[11px] text-slate-500">
                استفاده مجدد از فاکتورها، ساخت قالب آماده، مدیریت فروشنده/خریدار و بانک اقلام
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveCurrentDraftAsPreset}
            className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl bg-indigo-600 px-2.5 sm:px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 active:scale-95 transition"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">ساخت پریست</span>
            <span className="hidden sm:inline">پریست از سند فعلی</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-3 sm:px-4 pt-4 space-y-4">
        {/* Search + Category Tabs */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3 space-y-3 shadow-2xs">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در قالب‌ها، فاکتورها، مشتریان یا کالاها..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-9 pl-3 text-xs focus:border-slate-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 sm:flex gap-1.5">
            {(
              [
                {
                  id: 'presets',
                  label: `پریست‌ها (${formatDigits(presets.length, true)})`,
                  icon: <Layers className="w-3.5 h-3.5 shrink-0" />,
                },
                {
                  id: 'invoices',
                  label: `فاکتورها (${formatDigits(invoices.length, true)})`,
                  icon: <Archive className="w-3.5 h-3.5 shrink-0" />,
                },
                {
                  id: 'parties',
                  label: `فروشنده و مشتری (${formatDigits(sellers.length + buyers.length, true)})`,
                  icon: <Building2 className="w-3.5 h-3.5 shrink-0" />,
                },
                {
                  id: 'items',
                  label: `بانک اقلام (${formatDigits(itemBank.length, true)})`,
                  icon: <Package className="w-3.5 h-3.5 shrink-0" />,
                },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 whitespace-nowrap items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
                    active
                      ? 'bg-slate-900 font-bold text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: Presets */}
        {activeTab === 'presets' && (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredPresets.map((preset) => {
              const totals = computeInvoiceTotals(preset.template.items);
              return (
                <div
                  key={preset.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <BookmarkCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                        <h3 className="truncate text-sm font-bold text-slate-900">
                          {preset.name}
                        </h3>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {formatDigits(preset.template.items.length, true)} قلم کالا • جمع:{' '}
                        {formatNumber(totals.grandTotal, true, false)}{' '}
                        {preset.template.currency}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({
                          kind: 'preset',
                          id: preset.id,
                          label: preset.name,
                        })
                      }
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleUsePreset(preset)}
                    className="flex w-full whitespace-nowrap items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800 active:scale-[0.98] transition"
                  >
                    <FilePlus2 className="w-4 h-4" />
                    ساخت فاکتور جدید از این پریست
                  </button>
                </div>
              );
            })}

            {filteredPresets.length === 0 && (
              <div className="sm:col-span-2 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-3">
                <p className="text-xs text-slate-500">
                  هنوز قالبی نساخته‌اید. می‌توانید از سند فعلی یک قالب (پریست) بسازید تا همیشه با یک کلیک فاکتور آماده بسازید.
                </p>
                <button
                  type="button"
                  onClick={handleSaveCurrentDraftAsPreset}
                  className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white"
                >
                  <Sparkles className="w-4 h-4" />
                  ساخت اولین پریست از سند فعلی
                </button>
              </div>
            )}
          </section>
        )}

        {/* Tab 2: Saved Invoices */}
        {activeTab === 'invoices' && (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredInvoices.map((inv) => {
              const totals = computeInvoiceTotals(inv.items);
              return (
                <div
                  key={inv.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-slate-900">
                        {inv.buyer.name || 'خریدار بدون نام'}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                        شماره: {formatDigits(inv.invoiceNumber || '—', true)} •{' '}
                        {formatDigits(inv.issueDate || '—', true)}
                      </p>
                      <p className="mt-1 text-xs font-bold text-emerald-700 tabular-nums">
                        {formatNumber(totals.grandTotal, true, false)} {inv.currency}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({
                          kind: 'invoice',
                          id: inv.id,
                          label: inv.buyer.name || inv.invoiceNumber || 'این سند',
                        })
                      }
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => openInStudio(inv)}
                      className="whitespace-nowrap rounded-xl bg-slate-900 px-2 py-2 text-[11px] font-bold text-white hover:bg-slate-800"
                    >
                      ویرایش
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicateInvoiceToStudio(inv)}
                      className="inline-flex whitespace-nowrap items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-2 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Copy className="w-3 h-3" />
                      کپی جدید
                    </button>
                    <button
                      type="button"
                      onClick={() => handleConvertInvoiceToPreset(inv)}
                      className="whitespace-nowrap rounded-xl border border-indigo-200 bg-indigo-50 px-2 py-2 text-[11px] font-bold text-indigo-800 hover:bg-indigo-100"
                    >
                      تبدیل به پریست
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredInvoices.length === 0 && (
              <div className="sm:col-span-2 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                هیچ فاکتور ذخیره‌شده‌ای یافت نشد.
              </div>
            )}
          </section>
        )}

        {/* Tab 3: Sellers & Buyers */}
        {activeTab === 'parties' && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
              <h3 className="text-xs font-bold text-slate-800">
                پروفایل‌های فروشنده ({formatDigits(filteredSellers.length, true)})
              </h3>
              {filteredSellers.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-500">
                  پروفایل فروشنده‌ای ذخیره نشده است.
                </p>
              ) : (
                <div className="space-y-2">
                  {filteredSellers.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 p-3"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-slate-900">
                          {s.label}
                        </div>
                        <div className="truncate text-[11px] text-slate-500">
                          {s.seller.city || s.seller.province || 'بدون آدرس'}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleApplySeller(s)}
                          className="whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-white"
                        >
                          اعمال
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              kind: 'seller',
                              id: s.id,
                              label: s.label,
                            })
                          }
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
              <h3 className="text-xs font-bold text-slate-800">
                مشتریان (خریدارهای) ذخیره‌شده ({formatDigits(filteredBuyers.length, true)})
              </h3>
              {filteredBuyers.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-500">
                  مشتری ذخیره‌شده‌ای وجود ندارد.
                </p>
              ) : (
                <div className="space-y-2">
                  {filteredBuyers.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 p-3"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-slate-900">
                          {b.label}
                        </div>
                        <div className="truncate text-[11px] text-slate-500">
                          {b.buyer.phone || b.buyer.city || 'بدون شماره'}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleApplyBuyer(b)}
                          className="whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-white"
                        >
                          اعمال
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              kind: 'buyer',
                              id: b.id,
                              label: b.label,
                            })
                          }
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Tab 4: Item Bank */}
        {activeTab === 'items' && (
          <section className="space-y-4">
            <form
              onSubmit={handleCreateItemPreset}
              className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs"
            >
              <h3 className="text-xs font-bold text-slate-800">
                افزودن کالای پرتکرار به بانک اقلام
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  value={newItemDesc}
                  onChange={(e) => setNewItemDesc(e.target.value)}
                  placeholder="شرح کالا یا خدمت..."
                  className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-slate-500 focus:outline-none"
                />
                <CustomCombobox
                  value={newItemUnit}
                  options={UNIT_OPTIONS}
                  onChange={setNewItemUnit}
                  title="انتخاب واحد کالا"
                  placeholder="واحد"
                />
                <input
                  type="text"
                  dir="ltr"
                  inputMode="numeric"
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                  placeholder="قیمت واحد"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-center tabular-nums focus:border-slate-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                <Plus className="w-3.5 h-3.5" />
                ذخیره در بانک اقلام
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredItems.map((it) => (
                <div
                  key={it.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-slate-900">
                      {it.description}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                      واحد: {it.unit} • قیمت: {formatNumber(it.unitPrice, true, false)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleAddItemToDraft(it)}
                      className="whitespace-nowrap rounded-xl bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-700"
                    >
                      افزودن به فاکتور
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({
                          kind: 'item',
                          id: it.id,
                          label: it.description,
                        })
                      }
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {filteredItems.length === 0 && (
                <div className="sm:col-span-2 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                  کالایی در بانک اقلام ذخیره نشده است.
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      <ConfirmDialog
        open={confirmDelete !== null}
        title="تایید حذف"
        message={`آیا از حذف «${confirmDelete?.label ?? ''}» مطمئن هستید؟`}
        confirmLabel="حذف"
        onConfirm={executeDelete}
        onCancel={() => setConfirmDelete(null)}
      />

      {toast && (
        <div className="no-print fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg animate-sheet-up">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="whitespace-nowrap">{toast}</span>
        </div>
      )}
    </div>
  );
}
