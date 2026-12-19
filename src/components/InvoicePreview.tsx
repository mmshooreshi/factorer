'use client';

import React from 'react';
import { getFontPreset } from '@/lib/fonts';
import {
  computeInvoiceTotals,
  computeItemTotals,
  getInvoiceLabels,
  getInvoiceTitle,
  getTheme,
  InvoiceData,
} from '@/lib/invoice-types';
import {
  formatDigits,
  formatNumber,
  numberToPersianWords,
} from '@/lib/persian-utils';

interface InvoicePreviewProps {
  data: InvoiceData;
  sheetRef?: React.RefObject<HTMLDivElement | null>;
}

export function InvoicePreview({ data, sheetRef }: InvoicePreviewProps) {
  const font = getFontPreset(data.fontId);
  const theme = getTheme(data.themeId);
  const labels = getInvoiceLabels(data);
  const totals = computeInvoiceTotals(data.items);
  const d = (v: string | number) => formatDigits(v, data.usePersianDigits);
  const money = (v: number) => formatNumber(v, data.usePersianDigits, false);

  const totalRows = Math.max(data.items.length, data.minVisibleRows);
  const rows = Array.from({ length: totalRows }, (_, i) => data.items[i] ?? null);

  const borderStyle = `1px solid ${theme.borderHex}`;
  const outerBorderStyle = `2px solid ${theme.borderHex}`;

  return (
    <div
      ref={sheetRef}
      dir="rtl"
      className="bg-white text-slate-950 select-none"
      style={{
        width: '1122px',
        minHeight: '760px',
        padding: '18px 20px',
        fontFamily: font.bodyFamily,
        boxSizing: 'border-box',
      }}
    >
      {/* Main Framed Document */}
      <div
        style={{
          border: outerBorderStyle,
          width: '100%',
        }}
      >
        {/* === TOP HEADER === */}
        <div
          className="grid items-stretch"
          style={{
            gridTemplateColumns: '230px 1fr 250px',
            borderBottom: outerBorderStyle,
            minHeight: '86px',
          }}
        >
          {/* Right Box: Logo & Seller Name */}
          <div
            className="flex flex-col items-center justify-center p-2 text-center"
            style={{ borderLeft: borderStyle }}
          >
            {data.logoDataUrl ? (
              <div className="flex flex-col items-center gap-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.logoDataUrl}
                  alt="لوگوی فروشنده"
                  className="max-h-14 max-w-[180px] object-contain"
                />
                {data.sellerSubtitle && (
                  <span className="text-[10px] font-medium text-slate-600">
                    {data.sellerSubtitle}
                  </span>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center px-2">
                <span
                  className="text-[15px] font-bold leading-snug"
                  style={{
                    fontFamily: font.headingFamily,
                    color: theme.accentHex,
                  }}
                >
                  {data.seller.name || 'نام شرکت / فروشگاه'}
                </span>
                {data.sellerSubtitle && (
                  <span className="mt-1 text-[10.5px] text-slate-600">
                    {data.sellerSubtitle}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Center Box: Document Title */}
          <div
            className="flex flex-col items-center justify-center px-4 py-2 text-center"
            style={{ borderLeft: borderStyle }}
          >
            <h1
              className="text-[21px] font-bold tracking-tight"
              style={{
                fontFamily: font.headingFamily,
                color: theme.accentHex,
              }}
            >
              {getInvoiceTitle(data)}
            </h1>
          </div>

          {/* Left Box: Issue Date, Invoice Number, Validity */}
          <div className="flex flex-col justify-between text-[11.5px]">
            <div
              className="grid grid-cols-[88px_1fr] items-center px-3 py-1.5"
              style={{ borderBottom: borderStyle }}
            >
              <span className="font-bold text-slate-700">{labels.issueDateLabel}</span>
              <span
                className="font-bold text-center tabular-nums"
                dir="ltr"
                style={{ unicodeBidi: 'isolate' }}
              >
                {d(data.issueDate || '—')}
              </span>
            </div>
            <div
              className="grid grid-cols-[88px_1fr] items-center px-3 py-1.5"
              style={{ borderBottom: borderStyle }}
            >
              <span className="font-bold text-slate-700">{labels.invoiceNumberLabel}</span>
              <span
                className="font-bold text-center tabular-nums"
                dir="ltr"
                style={{ unicodeBidi: 'isolate' }}
              >
                {d(data.invoiceNumber || '—')}
              </span>
            </div>
            <div className="px-3 py-1.5 text-center text-[11px] font-medium text-slate-800">
              {d(data.validityText)}
            </div>
          </div>
        </div>

        {/* === SELLER SECTION === */}
        <div
          className="py-1 text-center text-[13px] font-bold"
          style={{
            fontFamily: font.headingFamily,
            backgroundColor: theme.sectionBgHex,
            color: theme.sectionTextHex,
            borderBottom: borderStyle,
          }}
        >
          {labels.sellerSectionTitle}
        </div>

        <div
          className="grid text-[11.5px]"
          style={{
            gridTemplateColumns: data.showOfficialIds ? '1.3fr 1.2fr 1fr' : '1.35fr 1fr',
            borderBottom: borderStyle,
          }}
        >
          <div className="px-3 py-1.5 flex items-center gap-1.5" style={{ borderLeft: borderStyle }}>
            <span className="font-bold text-slate-700 shrink-0">
              {labels.partyNameLabel}
            </span>
            <span className="font-bold text-slate-950">{data.seller.name}</span>
          </div>
          {data.showOfficialIds && (
            <div
              className="px-3 py-1.5 flex items-center justify-between gap-3 tabular-nums"
              style={{ borderLeft: borderStyle }}
            >
              <span>
                <strong className="text-slate-700">شناسه ملی: </strong>
                {d(data.seller.nationalId || '—')}
              </span>
              <span>
                <strong className="text-slate-700">کد اقتصادی: </strong>
                {d(data.seller.economicCode || '—')}
              </span>
            </div>
          )}
          <div className="px-3 py-1.5 flex items-center gap-1.5 tabular-nums">
            <span className="font-bold text-slate-700 shrink-0">{labels.phoneLabel}</span>
            <span className="font-bold text-slate-950" dir="ltr">
              {d(data.seller.phone)}
            </span>
          </div>
        </div>

        <div
          className="grid text-[11.5px]"
          style={{
            gridTemplateColumns: '175px 175px 1fr',
            borderBottom: outerBorderStyle,
          }}
        >
          <div className="px-3 py-1.5 flex items-center gap-1.5" style={{ borderLeft: borderStyle }}>
            <span className="font-bold text-slate-700">{labels.provinceLabel}</span>
            <span className="font-bold">{data.seller.province}</span>
          </div>
          <div className="px-3 py-1.5 flex items-center gap-1.5" style={{ borderLeft: borderStyle }}>
            <span className="font-bold text-slate-700">{labels.cityLabel}</span>
            <span className="font-bold">{data.seller.city}</span>
          </div>
          <div className="px-3 py-1.5 flex items-center gap-1.5">
            <span className="font-bold text-slate-700 shrink-0">{labels.addressLabel}</span>
            <span className="font-semibold text-slate-950">
              {d(data.seller.address)}
              {data.showOfficialIds && data.seller.postalCode
                ? ` — کد پستی: ${d(data.seller.postalCode)}`
                : ''}
            </span>
          </div>
        </div>

        {/* === BUYER SECTION === */}
        <div
          className="py-1 text-center text-[13px] font-bold"
          style={{
            fontFamily: font.headingFamily,
            backgroundColor: theme.sectionBgHex,
            color: theme.sectionTextHex,
            borderBottom: borderStyle,
          }}
        >
          {labels.buyerSectionTitle}
        </div>

        <div
          className="grid text-[11.5px]"
          style={{
            gridTemplateColumns: data.showOfficialIds ? '1.3fr 1.2fr 1fr' : '1.35fr 1fr',
            borderBottom: borderStyle,
          }}
        >
          <div className="px-3 py-1.5 flex items-center gap-1.5" style={{ borderLeft: borderStyle }}>
            <span className="font-bold text-slate-700 shrink-0">
              {labels.partyNameLabel}
            </span>
            <span className="font-bold text-slate-950">{data.buyer.name}</span>
          </div>
          {data.showOfficialIds && (
            <div
              className="px-3 py-1.5 flex items-center justify-between gap-3 tabular-nums"
              style={{ borderLeft: borderStyle }}
            >
              <span>
                <strong className="text-slate-700">شناسه ملی: </strong>
                {d(data.buyer.nationalId || '—')}
              </span>
              <span>
                <strong className="text-slate-700">کد اقتصادی: </strong>
                {d(data.buyer.economicCode || '—')}
              </span>
            </div>
          )}
          <div className="px-3 py-1.5 flex items-center gap-1.5 tabular-nums">
            <span className="font-bold text-slate-700 shrink-0">{labels.phoneLabel}</span>
            <span className="font-bold text-slate-950" dir="ltr">
              {d(data.buyer.phone)}
            </span>
          </div>
        </div>

        <div
          className="grid text-[11.5px]"
          style={{
            gridTemplateColumns: '175px 175px 1fr',
            borderBottom: outerBorderStyle,
          }}
        >
          <div className="px-3 py-1.5 flex items-center gap-1.5" style={{ borderLeft: borderStyle }}>
            <span className="font-bold text-slate-700">{labels.provinceLabel}</span>
            <span className="font-bold">{data.buyer.province}</span>
          </div>
          <div className="px-3 py-1.5 flex items-center gap-1.5" style={{ borderLeft: borderStyle }}>
            <span className="font-bold text-slate-700">{labels.cityLabel}</span>
            <span className="font-bold">{data.buyer.city}</span>
          </div>
          <div className="px-3 py-1.5 flex items-center gap-1.5">
            <span className="font-bold text-slate-700 shrink-0">{labels.addressLabel}</span>
            <span className="font-semibold text-slate-950">
              {d(data.buyer.address)}
              {data.showOfficialIds && data.buyer.postalCode
                ? ` — کد پستی: ${d(data.buyer.postalCode)}`
                : ''}
            </span>
          </div>
        </div>

        {/* === ITEMS TABLE === */}
        <div
          className="py-1 text-center text-[13px] font-bold"
          style={{
            fontFamily: font.headingFamily,
            backgroundColor: theme.sectionBgHex,
            color: theme.sectionTextHex,
            borderBottom: borderStyle,
          }}
        >
          {labels.itemsSectionTitle}
        </div>

        <table
          className="w-full border-collapse text-center tabular-nums"
          style={{ tableLayout: 'fixed' }}
        >
          <colgroup>
            <col style={{ width: '42px' }} />
            <col style={{ width: '250px' }} />
            <col style={{ width: data.showUnitColumn ? '86px' : '64px' }} />
            <col style={{ width: '108px' }} />
            <col style={{ width: '116px' }} />
            <col style={{ width: '96px' }} />
            <col style={{ width: '124px' }} />
            <col style={{ width: '104px' }} />
            <col />
          </colgroup>
          <thead>
            <tr
              className="text-[11px] font-bold leading-snug"
              style={{
                backgroundColor: theme.tableHeaderBgHex,
                color: theme.tableHeaderTextHex,
              }}
            >
              <th className="py-2 px-1" style={{ borderBottom: borderStyle, borderLeft: borderStyle }}>
                ردیف
              </th>
              <th className="py-2 px-2" style={{ borderBottom: borderStyle, borderLeft: borderStyle }}>
                شرح کالا یا خدمات
              </th>
              <th className="py-2 px-1" style={{ borderBottom: borderStyle, borderLeft: borderStyle }}>
                {data.showUnitColumn ? 'تعداد / واحد' : 'تعداد'}
              </th>
              <th className="py-2 px-1.5" style={{ borderBottom: borderStyle, borderLeft: borderStyle }}>
                قیمت واحد ({data.currency})
              </th>
              <th className="py-2 px-1.5" style={{ borderBottom: borderStyle, borderLeft: borderStyle }}>
                مبلغ کل ({data.currency})
              </th>
              <th className="py-2 px-1.5" style={{ borderBottom: borderStyle, borderLeft: borderStyle }}>
                مبلغ تخفیف ({data.currency})
              </th>
              <th className="py-2 px-1.5" style={{ borderBottom: borderStyle, borderLeft: borderStyle }}>
                مبلغ کل پس از تخفیف ({data.currency})
              </th>
              <th className="py-2 px-1.5" style={{ borderBottom: borderStyle, borderLeft: borderStyle }}>
                جمع مالیات و عوارض ({data.currency})
              </th>
              <th className="py-2 px-2" style={{ borderBottom: borderStyle }}>
                جمع مبلغ کل بعلاوه جمع مالیات و عوارض ({data.currency})
              </th>
            </tr>
          </thead>

          <tbody className="text-[12px]">
            {rows.map((item, idx) => {
              const t = item ? computeItemTotals(item) : null;
              return (
                <tr key={item ? item.id : `empty-${idx}`} style={{ height: '32px' }}>
                  <td
                    className="px-1 py-1 text-slate-700"
                    style={{ borderBottom: borderStyle, borderLeft: borderStyle }}
                  >
                    {d(idx + 1)}
                  </td>
                  <td
                    className="px-2.5 py-1 text-center font-medium text-slate-950 break-words"
                    style={{ borderBottom: borderStyle, borderLeft: borderStyle }}
                  >
                    {item ? d(item.description) : ''}
                  </td>
                  <td
                    className="px-1 py-1"
                    style={{ borderBottom: borderStyle, borderLeft: borderStyle }}
                  >
                    {item
                      ? data.showUnitColumn && item.unit
                        ? `${money(item.quantity)} ${item.unit}`
                        : money(item.quantity)
                      : ''}
                  </td>
                  <td
                    className="px-1.5 py-1"
                    style={{ borderBottom: borderStyle, borderLeft: borderStyle }}
                  >
                    {item ? money(item.unitPrice) : ''}
                  </td>
                  <td
                    className="px-1.5 py-1"
                    style={{ borderBottom: borderStyle, borderLeft: borderStyle }}
                  >
                    {t ? money(t.gross) : ''}
                  </td>
                  <td
                    className="px-1.5 py-1"
                    style={{ borderBottom: borderStyle, borderLeft: borderStyle }}
                  >
                    {item ? money(item.discount) : ''}
                  </td>
                  <td
                    className="px-1.5 py-1"
                    style={{ borderBottom: borderStyle, borderLeft: borderStyle }}
                  >
                    {t ? money(t.afterDiscount) : ''}
                  </td>
                  <td
                    className="px-1.5 py-1"
                    style={{ borderBottom: borderStyle, borderLeft: borderStyle }}
                  >
                    {item ? money(item.tax) : ''}
                  </td>
                  <td
                    className="px-1.5 py-1 font-semibold text-slate-950"
                    style={{ borderBottom: borderStyle }}
                  >
                    {t ? money(t.finalTotal) : ''}
                  </td>
                </tr>
              );
            })}

            {/* Totals Row */}
            <tr
              className="text-[12.5px] font-bold"
              style={{
                height: '32px',
                backgroundColor: theme.totalBgHex,
              }}
            >
              <td
                colSpan={4}
                className="px-3 py-1.5 text-center"
                style={{
                  fontFamily: font.headingFamily,
                  borderTop: outerBorderStyle,
                  borderBottom: borderStyle,
                  borderLeft: borderStyle,
                }}
              >
                {labels.grandTotalLabel}
              </td>
              <td
                className="px-1.5 py-1.5"
                style={{
                  borderTop: outerBorderStyle,
                  borderBottom: borderStyle,
                  borderLeft: borderStyle,
                }}
              >
                {money(totals.gross)}
              </td>
              <td
                className="px-1.5 py-1.5"
                style={{
                  borderTop: outerBorderStyle,
                  borderBottom: borderStyle,
                  borderLeft: borderStyle,
                }}
              >
                {money(totals.discount)}
              </td>
              <td
                className="px-1.5 py-1.5"
                style={{
                  borderTop: outerBorderStyle,
                  borderBottom: borderStyle,
                  borderLeft: borderStyle,
                }}
              >
                {money(totals.afterDiscount)}
              </td>
              <td
                className="px-1.5 py-1.5"
                style={{
                  borderTop: outerBorderStyle,
                  borderBottom: borderStyle,
                  borderLeft: borderStyle,
                }}
              >
                {money(totals.tax)}
              </td>
              <td
                className="px-1.5 py-1.5 text-[13.5px] font-extrabold"
                style={{
                  color: theme.accentHex,
                  borderTop: outerBorderStyle,
                  borderBottom: borderStyle,
                }}
              >
                {money(totals.grandTotal)}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Amount in Words */}
        {data.showAmountInWords && (
          <div
            className="px-3 py-1.5 text-[11.5px] flex items-center gap-2 bg-slate-50/70"
            style={{ borderBottom: borderStyle }}
          >
            <span className="font-bold text-slate-700">{labels.amountInWordsLabel}</span>
            <span className="font-bold text-slate-950">
              {numberToPersianWords(totals.grandTotal)} {data.currency}
            </span>
          </div>
        )}

        {/* === FOOTER: Payment Method, Notes, Signatures === */}
        <div
          className="grid text-[11.5px]"
          style={{ gridTemplateColumns: '320px 1fr' }}
        >
          {/* Right Column: Payment Method + Seller Stamp */}
          <div className="flex flex-col" style={{ borderLeft: borderStyle }}>
            <div
              className="px-3 py-2 flex items-center justify-between gap-2"
              style={{ borderBottom: borderStyle }}
            >
              <span className="font-bold text-slate-800">{labels.paymentLabel}</span>
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <span
                    className="inline-flex items-center justify-center w-4 h-4 border border-slate-900 text-[11px] leading-none"
                    style={{
                      backgroundColor:
                        data.paymentMethod === 'cash' ? theme.accentHex : '#ffffff',
                      color: '#ffffff',
                    }}
                  >
                    {data.paymentMethod === 'cash' ? '✓' : ''}
                  </span>
                  {labels.cashLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <span
                    className="inline-flex items-center justify-center w-4 h-4 border border-slate-900 text-[11px] leading-none"
                    style={{
                      backgroundColor:
                        data.paymentMethod === 'noncash' ? theme.accentHex : '#ffffff',
                      color: '#ffffff',
                    }}
                  >
                    {data.paymentMethod === 'noncash' ? '✓' : ''}
                  </span>
                  {labels.nonCashLabel}
                </span>
              </div>
            </div>

            <div className="flex-1 min-h-[115px] p-2.5 flex flex-col items-center justify-between relative">
              <span className="font-bold text-slate-800 self-start">
                {labels.sellerSignatureLabel}
              </span>
              {data.stampDataUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={data.stampDataUrl}
                  alt="مهر و امضاء فروشنده"
                  className="max-h-24 max-w-[200px] object-contain my-auto"
                />
              )}
            </div>
          </div>

          {/* Left Column: Notes + Buyer Signature */}
          <div className="flex flex-col">
            <div
              className="flex-1 px-3 py-2 text-[11px] leading-relaxed"
              style={{ borderBottom: borderStyle }}
            >
              <div className="font-bold text-slate-800 mb-1">{labels.notesLabel}</div>
              <div className="whitespace-pre-line text-slate-800">
                {d(data.notes)}
              </div>
            </div>

            <div className="h-[46px] flex items-center justify-center font-bold text-slate-800">
              {labels.buyerSignatureLabel}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
