'use client';

import React, { useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { formatDigits, toEnglishDigits } from '@/lib/persian-utils';

interface JalaliDatePickerProps {
  value: string;
  onChange: (value: string) => void;
  usePersianDigits?: boolean;
}

const PERSIAN_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

const WEEKDAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

const jalaliFormatter = new Intl.DateTimeFormat('en-US-u-ca-persian', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

function dateToJalali(date: Date): { y: number; m: number; d: number } {
  const parts = jalaliFormatter.formatToParts(date);
  const y = Number(parts.find((p) => p.type === 'year')?.value ?? 1404);
  const m = Number(parts.find((p) => p.type === 'month')?.value ?? 1);
  const d = Number(parts.find((p) => p.type === 'day')?.value ?? 1);
  return { y, m, d };
}

function jalaliToDate(jy: number, jm: number, jd: number): Date {
  // Approximate Gregorian date, then adjust day-by-day until Persian calendar matches
  const gy = jy + 621;
  const approxMonth = (jm + 2) % 12;
  const approxYear = jm >= 10 ? gy + 1 : gy;
  const cur = new Date(Date.UTC(approxYear, approxMonth, Math.min(28, jd)));

  for (let i = 0; i < 45; i++) {
    const j = dateToJalali(cur);
    const diff = (jy - j.y) * 365 + (jm - j.m) * 30 + (jd - j.d);
    if (diff === 0) return cur;
    cur.setUTCDate(cur.getUTCDate() + (diff > 0 ? Math.max(1, Math.floor(diff / 2)) : Math.min(-1, Math.ceil(diff / 2))));
  }
  return cur;
}

function getJalaliMonthDays(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  // Check if Esfand 30 exists in this year
  const esfand29 = jalaliToDate(jy, 12, 29);
  const nextDay = new Date(esfand29.getTime());
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  return dateToJalali(nextDay).m === 12 ? 30 : 29;
}

function parseJalaliString(raw: string): { y: number; m: number; d: number } | null {
  const clean = toEnglishDigits(raw).trim();
  const match = clean.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (y < 1300 || y > 1500 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { y, m, d };
}

function formatJalaliString(y: number, m: number, d: number): string {
  return `${y}/${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}`;
}

export function JalaliDatePicker({
  value,
  onChange,
  usePersianDigits = true,
}: JalaliDatePickerProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'days' | 'months'>('days');

  const parsed = useMemo(() => parseJalaliString(value), [value]);
  const [today, setToday] = useState<{ y: number; m: number; d: number }>({
    y: parsed?.y ?? 1404,
    m: parsed?.m ?? 10,
    d: parsed?.d ?? 18,
  });

  const [viewYear, setViewYear] = useState(parsed?.y ?? 1404);
  const [viewMonth, setViewMonth] = useState(parsed?.m ?? 10);

  const openPicker = () => {
    const current = dateToJalali(new Date());
    setToday(current);
    const base = parseJalaliString(value) ?? current;
    setViewYear(base.y);
    setViewMonth(base.m);
    setMode('days');
    setOpen(true);
  };

  const daysInMonth = useMemo(
    () => getJalaliMonthDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  // JS getUTCDay(): 0=Sun..6=Sat -> Persian week starts Sat (0=Sat..6=Fri)
  const firstWeekdayOffset = useMemo(() => {
    const first = jalaliToDate(viewYear, viewMonth, 1);
    return (first.getUTCDay() + 1) % 7;
  }, [viewYear, viewMonth]);

  const stepMonth = (delta: number) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m > 12) {
      m = 1;
      y += 1;
    } else if (m < 1) {
      m = 12;
      y -= 1;
    }
    setViewMonth(m);
    setViewYear(y);
  };

  const selectOffsetDay = (offsetDays: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const j = dateToJalali(d);
    onChange(formatJalaliString(j.y, j.m, j.d));
    setOpen(false);
  };

  const selectDay = (day: number) => {
    onChange(formatJalaliString(viewYear, viewMonth, day));
    setOpen(false);
  };

  const d = (val: string | number) => formatDigits(val, usePersianDigits);

  return (
    <>
      <button
        type="button"
        onClick={openPicker}
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 transition hover:border-slate-300 active:bg-slate-50"
      >
        <span className="tabular-nums font-medium">
          {value ? d(value) : 'انتخاب تاریخ'}
        </span>
        <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
      </button>

      {open && (
        <div
          className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[1px] sm:items-center sm:p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-t-3xl bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />

            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">
                انتخاب تاریخ شمسی
              </h4>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Presets */}
            <div className="mb-3 grid grid-cols-3 gap-2">
              {[
                { label: 'دیروز', offset: -1 },
                { label: 'امروز', offset: 0 },
                { label: 'فردا', offset: 1 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => selectOffsetDay(preset.offset)}
                  className="rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 active:scale-[0.98]"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Month / Year Header */}
            <div className="mb-3 flex items-center justify-between rounded-xl bg-slate-100 p-1.5">
              <button
                type="button"
                onClick={() =>
                  mode === 'months' ? setViewYear((y) => y - 1) : stepMonth(-1)
                }
                className="rounded-lg p-2 text-slate-700 hover:bg-white"
                title="ماه قبل"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setMode((m) => (m === 'days' ? 'months' : 'days'))
                }
                className="rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900 hover:bg-white"
              >
                {mode === 'days'
                  ? `${PERSIAN_MONTHS[viewMonth - 1]} ${d(viewYear)}`
                  : `انتخاب ماه — ${d(viewYear)}`}
              </button>

              <button
                type="button"
                onClick={() =>
                  mode === 'months' ? setViewYear((y) => y + 1) : stepMonth(1)
                }
                className="rounded-lg p-2 text-slate-700 hover:bg-white"
                title="ماه بعد"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>

            {mode === 'months' ? (
              <div className="grid grid-cols-3 gap-2 py-1">
                {PERSIAN_MONTHS.map((mName, idx) => {
                  const mNum = idx + 1;
                  const active = mNum === viewMonth;
                  return (
                    <button
                      key={mName}
                      type="button"
                      onClick={() => {
                        setViewMonth(mNum);
                        setMode('days');
                      }}
                      className={`rounded-xl py-2.5 text-xs font-medium transition ${
                        active
                          ? 'bg-slate-900 font-bold text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {mName}
                    </button>
                  );
                })}
              </div>
            ) : (
              <>
                <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-bold text-slate-400">
                  {WEEKDAYS.map((w) => (
                    <div key={w} className="py-1">
                      {w}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: firstWeekdayOffset }).map((_, i) => (
                    <div key={`empty-${i}`} />
                  ))}
                  {Array.from({ length: daysInMonth }).map((_, idx) => {
                    const day = idx + 1;
                    const isSelected =
                      parsed?.y === viewYear &&
                      parsed?.m === viewMonth &&
                      parsed?.d === day;
                    const isToday =
                      today.y === viewYear &&
                      today.m === viewMonth &&
                      today.d === day;

                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => selectDay(day)}
                        className={`flex h-10 items-center justify-center rounded-xl text-xs font-medium tabular-nums transition active:scale-95 ${
                          isSelected
                            ? 'bg-slate-900 font-bold text-white shadow-xs'
                            : isToday
                              ? 'border border-indigo-400 bg-indigo-50 font-bold text-indigo-800'
                              : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {d(day)}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
