'use client';

import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, Plus, Search, X } from 'lucide-react';

interface CustomComboboxProps {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  placeholder?: string;
  title?: string;
  allowCustom?: boolean;
  className?: string;
}

export function CustomCombobox({
  value,
  options,
  onChange,
  placeholder = 'انتخاب کنید...',
  title = 'انتخاب گزینه',
  allowCustom = true,
  className = '',
}: CustomComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return options;
    return options.filter((opt) => opt.includes(q));
  }, [options, query]);

  const trimmedQuery = query.trim();
  const canUseCustom =
    allowCustom &&
    trimmedQuery.length > 0 &&
    !options.some((opt) => opt === trimmedQuery);

  const handleSelect = (val: string) => {
    onChange(val);
    setOpen(false);
    setQuery('');
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setQuery('');
          setOpen(true);
        }}
        className={`flex w-full items-center justify-between gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 transition hover:border-slate-300 active:bg-slate-50 ${className}`}
      >
        <span className={value ? 'truncate font-medium' : 'truncate text-slate-400'}>
          {value || placeholder}
        </span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
      </button>

      {open && (
        <div
          className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[1px] sm:items-center sm:p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag handle on mobile */}
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />

            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">{title}</h4>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Search / Custom Input */}
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && trimmedQuery) {
                    e.preventDefault();
                    handleSelect(trimmedQuery);
                  }
                }}
                placeholder={
                  allowCustom ? 'جستجو یا تایپ مقدار دلخواه...' : 'جستجو...'
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-9 pl-3 text-xs focus:border-slate-500 focus:bg-white focus:outline-none"
              />
            </div>

            {canUseCustom && (
              <button
                type="button"
                onClick={() => handleSelect(trimmedQuery)}
                className="mb-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white active:scale-[0.99]"
              >
                <Plus className="h-4 w-4" />
                استفاده از «{trimmedQuery}»
              </button>
            )}

            <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto pr-0.5">
              {filtered.map((opt) => {
                const active = opt === value;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelect(opt)}
                    className={`flex min-h-[42px] items-center justify-between rounded-xl border px-3 py-2 text-xs transition active:scale-[0.98] ${
                      active
                        ? 'border-slate-900 bg-slate-900 font-bold text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{opt}</span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                  </button>
                );
              })}
              {filtered.length === 0 && !canUseCustom && (
                <div className="col-span-2 py-6 text-center text-xs text-slate-500">
                  موردی یافت نشد
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
