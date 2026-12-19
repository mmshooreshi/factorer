'use client';

import React, { useState } from 'react';
import { Check, Sparkles, Type } from 'lucide-react';
import { FONT_PRESETS } from '@/lib/fonts';
import { INVOICE_THEMES, InvoiceData } from '@/lib/invoice-types';

interface AppearanceTabProps {
  data: InvoiceData;
  onChange: (updater: (prev: InvoiceData) => InvoiceData) => void;
}

const SAMPLE_SNIPPETS = [
  {
    label: 'فاکتور + عدد',
    text: 'پیش‌فاکتور فروش کالا — ۱۴۰۴/۱۰/۱۸ — ۱۶۵,۰۰۰,۰۰۰ ریال',
  },
  {
    label: 'شرح فنی',
    text: 'دوربین بالت ۴ مگاپیکسل لنز متغیر dahua — ۴ عدد',
  },
  {
    label: 'ارقام ۰-۹',
    text: '۰۱۲۳۴۵۶۷۸۹ — 0123456789 — ۹۸/۷۶۵/۴۳۲',
  },
];

export function AppearanceTab({ data, onChange }: AppearanceTabProps) {
  const [sampleText, setSampleText] = useState(SAMPLE_SNIPPETS[0].text);
  const [showAllFonts, setShowAllFonts] = useState(false);

  const displayedFonts = showAllFonts ? FONT_PRESETS : FONT_PRESETS.slice(0, 6);

  return (
    <div className="space-y-4">
      {/* Themes */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
        <h3 className="text-xs font-bold text-slate-800">تم رنگی سند</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
          {INVOICE_THEMES.map((theme) => {
            const active = data.themeId === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() =>
                  onChange((prev) => ({ ...prev, themeId: theme.id }))
                }
                className={`flex min-h-[42px] items-center justify-between rounded-xl border px-3 py-2 text-xs transition active:scale-[0.99] ${
                  active
                    ? 'border-slate-900 bg-slate-50 font-bold text-slate-900 ring-1 ring-slate-900/10'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-5 w-5 shrink-0 rounded-full border border-black/15 shadow-inner"
                    style={{ backgroundColor: theme.accentHex }}
                  />
                  <span>{theme.name}</span>
                </div>
                {active && <Check className="w-4 h-4 text-slate-900" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Font Tester & Picker */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Type className="w-4 h-4 text-slate-700" />
            <h3 className="text-xs font-bold text-slate-800">
              انتخاب و تست زنده فونت ({FONT_PRESETS.length} فونت)
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700">
            <Sparkles className="w-3 h-3" />
            تست همزمان
          </span>
        </div>

        {/* Live Font Test Input */}
        <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-200/80 space-y-2">
          <input
            type="text"
            value={sampleText}
            onChange={(e) => setSampleText(e.target.value)}
            placeholder="متن دلخواه برای تست فونت بنویسید..."
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-slate-500 focus:outline-none"
          />
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_SNIPPETS.map((snippet) => (
              <button
                key={snippet.label}
                type="button"
                onClick={() => setSampleText(snippet.text)}
                className={`rounded-md px-2 py-1 text-[10px] font-medium transition ${
                  sampleText === snippet.text
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {snippet.label}
              </button>
            ))}
          </div>
        </div>

        {/* Font Cards with Real Font Rendering */}
        <div className="space-y-2">
          {displayedFonts.map((preset) => {
            const active = data.fontId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onChange((prev) => ({ ...prev, fontId: preset.id }))
                }
                className={`w-full rounded-xl border p-3 text-right transition active:scale-[0.99] ${
                  active
                    ? 'border-slate-900 bg-slate-50/90 ring-1 ring-slate-900/10'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-sm font-bold text-slate-900"
                    style={{ fontFamily: preset.headingFamily }}
                  >
                    {preset.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {preset.hasNativeFaNum && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                        اعداد فارسی
                      </span>
                    )}
                    {preset.badge && (
                      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-700">
                        {preset.badge}
                      </span>
                    )}
                    {active && <Check className="w-4 h-4 text-slate-900" />}
                  </div>
                </div>

                {/* Live rendered sample in this exact font */}
                <div
                  className="mt-2 rounded-lg border border-slate-200/70 bg-white px-2.5 py-2 text-[13px] leading-relaxed text-slate-800"
                  style={{ fontFamily: preset.bodyFamily }}
                >
                  {sampleText || 'نمونه متن فارسی ۱۲۳۴۵۶۷۸۹۰'}
                </div>

                <p className="mt-1.5 text-[11px] text-slate-500">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>

        {FONT_PRESETS.length > 6 && (
          <button
            type="button"
            onClick={() => setShowAllFonts((v) => !v)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
          >
            {showAllFonts
              ? 'نمایش فونت‌های برگزیده'
              : `مشاهده همه ${FONT_PRESETS.length} فونت (${FONT_PRESETS.length - 6} فونت دیگر)`}
          </button>
        )}
      </section>

      {/* Display Toggles */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 shadow-2xs">
        <h3 className="text-xs font-bold text-slate-800 mb-1">
          تنظیمات نمایش جدول
        </h3>

        <ToggleRow
          label="نمایش اعداد با ارقام فارسی (۰-۹)"
          checked={data.usePersianDigits}
          onChange={(v) =>
            onChange((prev) => ({ ...prev, usePersianDigits: v }))
          }
        />
        <ToggleRow
          label="نمایش ستون واحد (عدد، متر، ...)"
          checked={data.showUnitColumn}
          onChange={(v) =>
            onChange((prev) => ({ ...prev, showUnitColumn: v }))
          }
        />
        <ToggleRow
          label="نمایش شناسه‌های رسمی (اقتصادی / ملی / کد پستی)"
          checked={data.showOfficialIds}
          onChange={(v) =>
            onChange((prev) => ({ ...prev, showOfficialIds: v }))
          }
        />
        <ToggleRow
          label="نمایش مبلغ کل به حروف"
          checked={data.showAmountInWords}
          onChange={(v) =>
            onChange((prev) => ({ ...prev, showAmountInWords: v }))
          }
        />

        <div className="pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-slate-700 font-medium">حداقل ردیف‌های جدول</span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-bold tabular-nums text-slate-900">
              {data.minVisibleRows}
            </span>
          </div>
          <input
            type="range"
            min={5}
            max={16}
            value={data.minVisibleRows}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                minVisibleRows: Number(e.target.value),
              }))
            }
            className="w-full h-2 accent-slate-900 cursor-pointer"
          />
        </div>
      </section>
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-[42px] cursor-pointer items-center justify-between gap-3 rounded-xl px-2 py-1.5 hover:bg-slate-50 transition">
      <span className="text-xs text-slate-700">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-slate-900' : 'bg-slate-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            checked ? '-translate-x-6' : '-translate-x-1'
          }`}
        />
      </button>
    </label>
  );
}
