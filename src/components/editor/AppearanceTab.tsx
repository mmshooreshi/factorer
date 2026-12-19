'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { FONT_PRESETS } from '@/lib/fonts';
import { INVOICE_THEMES, InvoiceData } from '@/lib/invoice-types';

interface AppearanceTabProps {
  data: InvoiceData;
  onChange: (updater: (prev: InvoiceData) => InvoiceData) => void;
}

export function AppearanceTab({ data, onChange }: AppearanceTabProps) {
  return (
    <div className="space-y-5">
      {/* Themes */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <h3 className="text-xs font-bold text-slate-700">تم رنگی سند</h3>
        <div className="grid grid-cols-1 gap-2">
          {INVOICE_THEMES.map((theme) => {
            const active = data.themeId === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() =>
                  onChange((prev) => ({ ...prev, themeId: theme.id }))
                }
                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition ${
                  active
                    ? 'border-slate-900 bg-slate-50 font-bold text-slate-900'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-5 w-5 rounded-full border border-black/15"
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

      {/* Fonts */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <h3 className="text-xs font-bold text-slate-700">فونت فاکتور</h3>
        <div className="space-y-2">
          {FONT_PRESETS.map((preset) => {
            const active = data.fontId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onChange((prev) => ({ ...prev, fontId: preset.id }))
                }
                className={`w-full rounded-lg border p-2.5 text-right transition ${
                  active
                    ? 'border-slate-900 bg-slate-50'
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
                  {preset.badge && (
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-700">
                      {preset.badge}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Display Toggles */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <h3 className="text-xs font-bold text-slate-700">تنظیمات نمایش جدول</h3>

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

        <div className="pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-700">حداقل ردیف‌های جدول</span>
            <span className="font-bold tabular-nums text-slate-900">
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
            className="w-full accent-slate-900"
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
    <label className="flex cursor-pointer items-center justify-between gap-3 py-1">
      <span className="text-xs text-slate-700">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-slate-300 accent-slate-900"
      />
    </label>
  );
}
