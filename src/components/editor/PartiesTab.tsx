'use client';

import React, { useRef, useState } from 'react';
import { BookmarkPlus, ImagePlus, Trash2, UserCheck } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { CustomCombobox } from '@/components/ui/CustomCombobox';
import { resizeImageToDataUrl } from '@/lib/image-utils';
import {
  BuyerProfile,
  InvoiceData,
  PartyInfo,
  SellerProfile,
} from '@/lib/invoice-types';

const IRAN_PROVINCES = [
  'تهران',
  'اصفهان',
  'خراسان رضوی',
  'فارس',
  'آذربایجان شرقی',
  'البرز',
  'مازندران',
  'گیلان',
  'خوزستان',
  'قم',
  'کرمان',
  'یزد',
  'مرکزی',
  'قزوین',
  'آذربایجان غربی',
  'همدان',
  'زنجان',
  'گلستان',
  'سمنان',
  'کرمانشاه',
  'بوشهر',
  'هرمزگان',
  'لرستان',
  'اردبیل',
  'کردستان',
  'سیستان و بلوچستان',
  'چهارمحال و بختیاری',
  'خراسان شمالی',
  'خراسان جنوبی',
  'کهگیلویه و بویراحمد',
  'ایلام',
];

interface PartiesTabProps {
  data: InvoiceData;
  sellerProfiles: SellerProfile[];
  buyerProfiles: BuyerProfile[];
  onChange: (updater: (prev: InvoiceData) => InvoiceData) => void;
  onSaveSellerProfile: (label: string) => void;
  onLoadSellerProfile: (profile: SellerProfile) => void;
  onDeleteSellerProfile: (id: string) => void;
  onSaveBuyerProfile: (label: string) => void;
  onLoadBuyerProfile: (profile: BuyerProfile) => void;
  onDeleteBuyerProfile: (id: string) => void;
}

export function PartiesTab({
  data,
  sellerProfiles,
  buyerProfiles,
  onChange,
  onSaveSellerProfile,
  onLoadSellerProfile,
  onDeleteSellerProfile,
  onSaveBuyerProfile,
  onLoadBuyerProfile,
  onDeleteBuyerProfile,
}: PartiesTabProps) {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const stampInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'seller' | 'buyer';
    id: string;
    label: string;
  } | null>(null);

  const updateParty = (
    role: 'seller' | 'buyer',
    field: keyof PartyInfo,
    value: string
  ) => {
    onChange((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        [field]: value,
      },
    }));
  };

  const handleImageUpload = async (
    file: File | undefined,
    target: 'logoDataUrl' | 'stampDataUrl'
  ) => {
    if (!file) return;
    setUploadError(null);
    try {
      const resized = await resizeImageToDataUrl(
        file,
        target === 'logoDataUrl' ? 420 : 320,
        target === 'logoDataUrl' ? 180 : 220
      );
      onChange((prev) => ({ ...prev, [target]: resized }));
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'خطا در بارگذاری تصویر'
      );
    }
  };

  return (
    <div className="space-y-4">
      {/* Saved Seller Profiles */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-slate-800 whitespace-nowrap">
            پروفایل‌های فروشنده
          </h3>
          <button
            type="button"
            onClick={() =>
              onSaveSellerProfile(data.seller.name.trim() || 'پروفایل فروشنده')
            }
            className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800 active:scale-95 transition"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            ذخیره فروشنده
          </button>
        </div>

        {sellerProfiles.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {sellerProfiles.map((profile) => (
              <div
                key={profile.id}
                className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 text-xs"
              >
                <button
                  type="button"
                  onClick={() => onLoadSellerProfile(profile)}
                  className="inline-flex whitespace-nowrap items-center gap-1 px-2.5 py-1.5 text-slate-700 hover:text-slate-900"
                >
                  <UserCheck className="w-3 h-3 shrink-0" />
                  <span>{profile.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmDelete({
                      kind: 'seller',
                      id: profile.id,
                      label: profile.label,
                    })
                  }
                  className="border-r border-slate-200 px-2 py-1.5 text-rose-500 hover:bg-rose-50 rounded-l-xl"
                  title="حذف پروفایل"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-slate-500">
            مشخصات فروشنده و لوگو/مهر را ذخیره کنید تا در فاکتورهای بعدی با یک کلیک فراخوانی شوند.
          </p>
        )}
      </section>

      {/* Saved Buyer Profiles */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-slate-800 whitespace-nowrap">
            مشتریان (خریدارهای) ذخیره‌شده
          </h3>
          <button
            type="button"
            onClick={() =>
              onSaveBuyerProfile(data.buyer.name.trim() || 'مشتری جدید')
            }
            className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-800 hover:bg-slate-100 active:scale-95 transition"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            ذخیره خریدار
          </button>
        </div>

        {buyerProfiles.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {buyerProfiles.map((profile) => (
              <div
                key={profile.id}
                className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 text-xs"
              >
                <button
                  type="button"
                  onClick={() => onLoadBuyerProfile(profile)}
                  className="inline-flex whitespace-nowrap items-center gap-1 px-2.5 py-1.5 text-slate-700 hover:text-slate-900"
                >
                  <UserCheck className="w-3 h-3 shrink-0" />
                  <span>{profile.label}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmDelete({
                      kind: 'buyer',
                      id: profile.id,
                      label: profile.label,
                    })
                  }
                  className="border-r border-slate-200 px-2 py-1.5 text-rose-500 hover:bg-rose-50 rounded-l-xl"
                  title="حذف مشتری"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-slate-500">
            مشتریان دائمی خود را ذخیره کنید تا برای فاکتورهای بعدی آماده باشند.
          </p>
        )}
      </section>

      {/* Logo & Stamp */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
        <h3 className="text-xs font-bold text-slate-800">لوگو و مهر / امضا</h3>
        {uploadError && (
          <div className="rounded-xl bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
            {uploadError}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-dashed border-slate-300 p-3 text-center space-y-2">
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) =>
                handleImageUpload(e.target.files?.[0], 'logoDataUrl')
              }
            />
            {data.logoDataUrl ? (
              <div className="space-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.logoDataUrl}
                  alt="لوگو"
                  className="mx-auto h-12 w-auto object-contain"
                />
                <div className="flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="whitespace-nowrap text-[11px] font-medium text-slate-700 hover:text-slate-900"
                  >
                    تغییر
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, logoDataUrl: undefined }))
                    }
                    className="whitespace-nowrap text-[11px] font-medium text-rose-600 hover:text-rose-700"
                  >
                    حذف
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="flex w-full flex-col items-center gap-1 py-2 text-xs text-slate-600 hover:text-slate-900"
              >
                <ImagePlus className="w-5 h-5 text-slate-400" />
                <span className="whitespace-nowrap">آپلود لوگو</span>
              </button>
            )}
          </div>

          <div className="rounded-xl border border-dashed border-slate-300 p-3 text-center space-y-2">
            <input
              ref={stampInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) =>
                handleImageUpload(e.target.files?.[0], 'stampDataUrl')
              }
            />
            {data.stampDataUrl ? (
              <div className="space-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.stampDataUrl}
                  alt="مهر و امضا"
                  className="mx-auto h-12 w-auto object-contain"
                />
                <div className="flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => stampInputRef.current?.click()}
                    className="whitespace-nowrap text-[11px] font-medium text-slate-700 hover:text-slate-900"
                  >
                    تغییر
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((prev) => ({ ...prev, stampDataUrl: undefined }))
                    }
                    className="whitespace-nowrap text-[11px] font-medium text-rose-600 hover:text-rose-700"
                  >
                    حذف
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => stampInputRef.current?.click()}
                className="flex w-full flex-col items-center gap-1 py-2 text-xs text-slate-600 hover:text-slate-900"
              >
                <ImagePlus className="w-5 h-5 text-slate-400" />
                <span className="whitespace-nowrap">آپلود مهر و امضا</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Seller Form */}
      <PartyForm
        title="مشخصات فروشنده"
        party={data.seller}
        showOfficialIds={data.showOfficialIds}
        subtitle={data.sellerSubtitle}
        onSubtitleChange={(val) =>
          onChange((prev) => ({ ...prev, sellerSubtitle: val }))
        }
        onChange={(field, value) => updateParty('seller', field, value)}
      />

      {/* Buyer Form */}
      <PartyForm
        title="مشخصات خریدار"
        party={data.buyer}
        showOfficialIds={data.showOfficialIds}
        onChange={(field, value) => updateParty('buyer', field, value)}
      />

      <ConfirmDialog
        open={confirmDelete !== null}
        title={
          confirmDelete?.kind === 'seller'
            ? 'حذف پروفایل فروشنده'
            : 'حذف پروفایل خریدار'
        }
        message={`آیا از حذف پروفایل «${confirmDelete?.label ?? ''}» مطمئن هستید؟`}
        confirmLabel="حذف پروفایل"
        onConfirm={() => {
          if (!confirmDelete) return;
          if (confirmDelete.kind === 'seller') {
            onDeleteSellerProfile(confirmDelete.id);
          } else {
            onDeleteBuyerProfile(confirmDelete.id);
          }
          setConfirmDelete(null);
        }}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}

interface PartyFormProps {
  title: string;
  party: PartyInfo;
  showOfficialIds: boolean;
  subtitle?: string;
  onSubtitleChange?: (value: string) => void;
  onChange: (field: keyof PartyInfo, value: string) => void;
}

function PartyForm({
  title,
  party,
  showOfficialIds,
  subtitle,
  onSubtitleChange,
  onChange,
}: PartyFormProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
      <h3 className="text-xs font-bold text-slate-800">{title}</h3>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[11px] text-slate-600 mb-1">
            نام شخص / شرکت
          </label>
          <input
            type="text"
            value={party.name}
            onChange={(e) => onChange('name', e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs focus:border-slate-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] text-slate-600 mb-1">
            تلفن / فکس
          </label>
          <input
            type="text"
            dir="ltr"
            inputMode="tel"
            value={party.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs text-center tabular-nums focus:border-slate-500 focus:outline-none"
          />
        </div>
      </div>

      {onSubtitleChange && (
        <div>
          <label className="block text-[11px] text-slate-600 mb-1">
            زیرعنوان فروشنده (اختیاری - زیر لوگو / نام)
          </label>
          <input
            type="text"
            value={subtitle ?? ''}
            onChange={(e) => onSubtitleChange(e.target.value)}
            placeholder="مثلاً: مدیر فروش / واحد بازرگانی"
            className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs focus:border-slate-500 focus:outline-none"
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[11px] text-slate-600 mb-1">استان</label>
          <CustomCombobox
            value={party.province}
            options={IRAN_PROVINCES}
            onChange={(val) => onChange('province', val)}
            title="انتخاب استان"
            placeholder="انتخاب استان..."
          />
        </div>

        <div>
          <label className="block text-[11px] text-slate-600 mb-1">شهر</label>
          <input
            type="text"
            value={party.city}
            onChange={(e) => onChange('city', e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs focus:border-slate-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] text-slate-600 mb-1">نشانی</label>
        <textarea
          rows={2}
          value={party.address}
          onChange={(e) => onChange('address', e.target.value)}
          className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:border-slate-500 focus:outline-none"
        />
      </div>

      {showOfficialIds && (
        <div className="grid grid-cols-3 gap-2 pt-1">
          <div>
            <label className="block text-[10px] text-slate-600 mb-1">
              شماره اقتصادی
            </label>
            <input
              type="text"
              dir="ltr"
              inputMode="numeric"
              value={party.economicCode}
              onChange={(e) => onChange('economicCode', e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-center tabular-nums focus:border-slate-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] text-slate-600 mb-1">
              شناسه / کد ملی
            </label>
            <input
              type="text"
              dir="ltr"
              inputMode="numeric"
              value={party.nationalId}
              onChange={(e) => onChange('nationalId', e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-center tabular-nums focus:border-slate-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] text-slate-600 mb-1">
              کد پستی
            </label>
            <input
              type="text"
              dir="ltr"
              inputMode="numeric"
              value={party.postalCode}
              onChange={(e) => onChange('postalCode', e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-center tabular-nums focus:border-slate-500 focus:outline-none"
            />
          </div>
        </div>
      )}
    </section>
  );
}
