import ExcelJS from 'exceljs';
import { getFontPreset } from './fonts';
import {
  computeInvoiceTotals,
  getInvoiceLabels,
  getInvoiceTitle,
  getTheme,
  InvoiceData,
} from './invoice-types';
import { formatDigits, numberToPersianWords } from './persian-utils';

const COL_WIDTHS = [
  5.5, // A: Row #
  16, // B: Desc part 1
  11, // C: Desc part 2
  26, // D: Desc part 3
  4.5, // E: Qty / Unit 1
  5.5, // F: Qty / Unit 2
  11, // G: Unit Price 1
  5.5, // H: Unit Price 2
  3.5, // I: Gross 1
  5.5, // J: Gross 2
  5.5, // K: Gross 3
  4.5, // L: Gross 4
  4.0, // M: Discount 1
  4.0, // N: Discount 2
  4.5, // O: Discount 3
  4.0, // P: Discount 4
  4.5, // Q: After Discount 1
  7.0, // R: After Discount 2
  8.0, // S: After Discount 3
  4.5, // T: Tax 1
  6.5, // U: Tax 2
  6.5, // V: Tax 3
  2.0, // W: Final 1
  4.5, // X: Final 2
  5.0, // Y: Final 3
  5.0, // Z: Final 4
  5.0, // AA: Final 5
  5.0, // AB: Final 6
  5.0, // AC: Final 7
  4.5, // AD: Final 8
];

type BorderStyle = 'thin' | 'medium';

function applyBoxBorders(
  ws: ExcelJS.Worksheet,
  r1: number,
  c1: number,
  r2: number,
  c2: number,
  colorArgb: string,
  style: BorderStyle = 'thin'
) {
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      const cell = ws.getCell(r, c);
      const prev = cell.border ?? {};
      cell.border = {
        ...prev,
        top: r === r1 ? { style, color: { argb: colorArgb } } : prev.top,
        bottom: r === r2 ? { style, color: { argb: colorArgb } } : prev.bottom,
        left: c === c1 ? { style, color: { argb: colorArgb } } : prev.left,
        right: c === c2 ? { style, color: { argb: colorArgb } } : prev.right,
      };
    }
  }
}

function applyRangeStyle(
  ws: ExcelJS.Worksheet,
  r1: number,
  c1: number,
  r2: number,
  c2: number,
  opts: {
    font?: Partial<ExcelJS.Font>;
    alignment?: Partial<ExcelJS.Alignment>;
    fillArgb?: string;
    numFmt?: string;
  }
) {
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      const cell = ws.getCell(r, c);
      if (opts.font) cell.font = { ...opts.font };
      if (opts.alignment) cell.alignment = { ...opts.alignment };
      if (opts.fillArgb) {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: opts.fillArgb },
        };
      }
      if (opts.numFmt) cell.numFmt = opts.numFmt;
    }
  }
}

function parseDataUrl(dataUrl?: string): { base64: string; ext: 'png' | 'jpeg' } | null {
  if (!dataUrl) return null;
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg);base64,(.+)$/i);
  if (!match) return null;
  const ext = match[1].toLowerCase() === 'png' ? 'png' : 'jpeg';
  return { base64: match[2], ext };
}

export async function exportInvoiceToExcel(data: InvoiceData): Promise<void> {
  const fontPreset = getFontPreset(data.fontId);
  const theme = getTheme(data.themeId);
  const labels = getInvoiceLabels(data);
  const borderArgb = 'FF' + theme.borderHex.replace('#', '').toUpperCase();
  const accentArgb = 'FF' + theme.accentHex.replace('#', '').toUpperCase();
  const totals = computeInvoiceTotals(data.items);
  const d = (val: string | number) => formatDigits(val, data.usePersianDigits);

  const wb = new ExcelJS.Workbook();
  wb.creator = data.seller.name || 'Factorer';
  wb.created = new Date();

  const ws = wb.addWorksheet(
    data.documentKind === 'proforma' ? 'پیش فاکتور' : 'فاکتور فروش',
    {
      views: [{ rightToLeft: true, showGridLines: true }],
      pageSetup: {
        orientation: 'landscape',
        paperSize: 9, // A4
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 1,
        margins: {
          left: 0.25,
          right: 0.25,
          top: 0.3,
          bottom: 0.3,
          header: 0.15,
          footer: 0.15,
        },
      },
    }
  );

  COL_WIDTHS.forEach((w, idx) => {
    ws.getColumn(idx + 1).width = w;
  });

  // === Header Rows 1..3 ===
  ws.getRow(1).height = 24;
  ws.getRow(2).height = 20;
  ws.getRow(3).height = 24;

  // Logo / Seller brand area: A1:D3
  ws.mergeCells(1, 1, 3, 4);
  if (!data.logoDataUrl) {
    ws.getCell(1, 1).value = data.seller.name || '';
  }
  applyRangeStyle(ws, 1, 1, 3, 4, {
    font: { name: fontPreset.excelHeadingFont, size: 12, bold: true, color: { argb: accentArgb } },
    alignment: { horizontal: 'center', vertical: 'middle', wrapText: true },
  });
  applyBoxBorders(ws, 1, 1, 3, 4, borderArgb, 'medium');

  const logoParsed = parseDataUrl(data.logoDataUrl);
  if (logoParsed) {
    const imgId = wb.addImage({
      base64: logoParsed.base64,
      extension: logoParsed.ext,
    });
    ws.addImage(imgId, {
      tl: { col: 0.6, row: 0.15 },
      ext: { width: 110, height: 72 },
      editAs: 'oneCell',
    });
  }

  // Document Title: E1:U3
  ws.mergeCells(1, 5, 3, 21);
  ws.getCell(1, 5).value = getInvoiceTitle(data);
  applyRangeStyle(ws, 1, 5, 3, 21, {
    font: { name: fontPreset.excelHeadingFont, size: 16, bold: true, color: { argb: accentArgb } },
    alignment: { horizontal: 'center', vertical: 'middle', wrapText: true },
  });
  applyBoxBorders(ws, 1, 5, 3, 21, borderArgb, 'medium');

  // Meta Box (Date, Invoice #, Validity): V1:AD3
  ws.mergeCells(1, 22, 1, 25);
  ws.getCell(1, 22).value = labels.issueDateLabel;
  applyRangeStyle(ws, 1, 22, 1, 25, {
    font: { name: fontPreset.excelBodyFont, size: 10, bold: true, color: { argb: 'FF1E293B' } },
    alignment: { horizontal: 'right', vertical: 'middle' },
  });

  ws.mergeCells(1, 26, 1, 30);
  ws.getCell(1, 26).value = d(data.issueDate);
  applyRangeStyle(ws, 1, 26, 1, 30, {
    font: { name: fontPreset.excelBodyFont, size: 10, bold: true, color: { argb: 'FF0F172A' } },
    alignment: { horizontal: 'center', vertical: 'middle' },
  });

  ws.mergeCells(2, 22, 2, 25);
  ws.getCell(2, 22).value = labels.invoiceNumberLabel;
  applyRangeStyle(ws, 2, 22, 2, 25, {
    font: { name: fontPreset.excelBodyFont, size: 10, bold: true, color: { argb: 'FF1E293B' } },
    alignment: { horizontal: 'right', vertical: 'middle' },
  });

  ws.mergeCells(2, 26, 2, 30);
  ws.getCell(2, 26).value = d(data.invoiceNumber || '—');
  applyRangeStyle(ws, 2, 26, 2, 30, {
    font: { name: fontPreset.excelBodyFont, size: 10, bold: true, color: { argb: 'FF0F172A' } },
    alignment: { horizontal: 'center', vertical: 'middle' },
  });

  ws.mergeCells(3, 22, 3, 30);
  ws.getCell(3, 22).value = d(data.validityText);
  applyRangeStyle(ws, 3, 22, 3, 30, {
    font: { name: fontPreset.excelBodyFont, size: 9.5, bold: false, color: { argb: 'FF334155' } },
    alignment: { horizontal: 'center', vertical: 'middle', wrapText: true },
  });
  applyBoxBorders(ws, 1, 22, 3, 30, borderArgb, 'medium');

  // === Seller Section ===
  let r = 4;
  ws.getRow(r).height = 24;
  ws.mergeCells(r, 1, r, 30);
  ws.getCell(r, 1).value = labels.sellerSectionTitle;
  applyRangeStyle(ws, r, 1, r, 30, {
    font: { name: fontPreset.excelHeadingFont, size: 11.5, bold: true, color: { argb: theme.excelSectionText } },
    alignment: { horizontal: 'center', vertical: 'middle' },
    fillArgb: theme.excelSectionFill,
  });
  applyBoxBorders(ws, r, 1, r, 30, borderArgb, 'medium');

  r = 5;
  ws.getRow(r).height = 22;
  if (data.showOfficialIds) {
    ws.mergeCells(r, 1, r, 6);
    ws.getCell(r, 1).value = `  نام شخص حقیقی / حقوقی : ${data.seller.name}`;
    applyRangeStyle(ws, r, 1, r, 6, {
      font: { name: fontPreset.excelBodyFont, size: 10, bold: true },
      alignment: { horizontal: 'right', vertical: 'middle', wrapText: true },
    });
    applyBoxBorders(ws, r, 1, r, 6, borderArgb, 'thin');

    ws.mergeCells(r, 7, r, 18);
    ws.getCell(r, 7).value = d(
      `  شناسه ملی: ${data.seller.nationalId || '—'}   |   کد اقتصادی: ${data.seller.economicCode || '—'}`
    );
    applyRangeStyle(ws, r, 7, r, 18, {
      font: { name: fontPreset.excelBodyFont, size: 9.5, bold: true },
      alignment: { horizontal: 'right', vertical: 'middle', wrapText: true },
    });
    applyBoxBorders(ws, r, 7, r, 18, borderArgb, 'thin');

    ws.mergeCells(r, 19, r, 30);
    ws.getCell(r, 19).value = d(`  شماره تلفن / نمابر : ${data.seller.phone}`);
    applyRangeStyle(ws, r, 19, r, 30, {
      font: { name: fontPreset.excelBodyFont, size: 10, bold: true },
      alignment: { horizontal: 'right', vertical: 'middle', wrapText: true },
    });
    applyBoxBorders(ws, r, 19, r, 30, borderArgb, 'thin');
  } else {
    ws.mergeCells(r, 1, r, 16);
    ws.getCell(r, 1).value = `  نام شخص حقیقی / حقوقی : ${data.seller.name}`;
    applyRangeStyle(ws, r, 1, r, 16, {
      font: { name: fontPreset.excelBodyFont, size: 10, bold: true },
      alignment: { horizontal: 'right', vertical: 'middle', wrapText: true },
    });
    applyBoxBorders(ws, r, 1, r, 16, borderArgb, 'thin');

    ws.mergeCells(r, 17, r, 30);
    ws.getCell(r, 17).value = d(`  شماره تلفن / نمابر : ${data.seller.phone}`);
    applyRangeStyle(ws, r, 17, r, 30, {
      font: { name: fontPreset.excelBodyFont, size: 10, bold: true },
      alignment: { horizontal: 'right', vertical: 'middle', wrapText: true },
    });
    applyBoxBorders(ws, r, 17, r, 30, borderArgb, 'thin');
  }

  r = 6;
  ws.getRow(r).height = 22;
  ws.mergeCells(r, 1, r, 2);
  ws.getCell(r, 1).value = `  استان : ${data.seller.province}`;
  applyRangeStyle(ws, r, 1, r, 2, {
    font: { name: fontPreset.excelBodyFont, size: 10, bold: true },
    alignment: { horizontal: 'right', vertical: 'middle' },
  });
  applyBoxBorders(ws, r, 1, r, 2, borderArgb, 'thin');

  ws.mergeCells(r, 3, r, 4);
  ws.getCell(r, 3).value = `  شهرستان : ${data.seller.city}`;
  applyRangeStyle(ws, r, 3, r, 4, {
    font: { name: fontPreset.excelBodyFont, size: 10, bold: true },
    alignment: { horizontal: 'right', vertical: 'middle' },
  });
  applyBoxBorders(ws, r, 3, r, 4, borderArgb, 'thin');

  ws.mergeCells(r, 5, r, 30);
  const sellerPostal = data.showOfficialIds && data.seller.postalCode ? ` (کد پستی: ${data.seller.postalCode})` : '';
  ws.getCell(r, 5).value = d(`  نشانی : ${data.seller.address}${sellerPostal}`);
  applyRangeStyle(ws, r, 5, r, 30, {
    font: { name: fontPreset.excelBodyFont, size: 10, bold: true },
    alignment: { horizontal: 'right', vertical: 'middle', wrapText: true },
  });
  applyBoxBorders(ws, r, 5, r, 30, borderArgb, 'thin');

  // === Buyer Section ===
  r = 7;
  ws.getRow(r).height = 22;
  ws.mergeCells(r, 1, r, 30);
  ws.getCell(r, 1).value = labels.buyerSectionTitle;
  applyRangeStyle(ws, r, 1, r, 30, {
    font: { name: fontPreset.excelHeadingFont, size: 11.5, bold: true, color: { argb: theme.excelSectionText } },
    alignment: { horizontal: 'center', vertical: 'middle' },
    fillArgb: theme.excelSectionFill,
  });
  applyBoxBorders(ws, r, 1, r, 30, borderArgb, 'medium');

  r = 8;
  ws.getRow(r).height = 22;
  if (data.showOfficialIds) {
    ws.mergeCells(r, 1, r, 6);
    ws.getCell(r, 1).value = `  نام شخص حقیقی / حقوقی : ${data.buyer.name}`;
    applyRangeStyle(ws, r, 1, r, 6, {
      font: { name: fontPreset.excelBodyFont, size: 10, bold: true },
      alignment: { horizontal: 'right', vertical: 'middle', wrapText: true },
    });
    applyBoxBorders(ws, r, 1, r, 6, borderArgb, 'thin');

    ws.mergeCells(r, 7, r, 18);
    ws.getCell(r, 7).value = d(
      `  شناسه ملی: ${data.buyer.nationalId || '—'}   |   کد اقتصادی: ${data.buyer.economicCode || '—'}`
    );
    applyRangeStyle(ws, r, 7, r, 18, {
      font: { name: fontPreset.excelBodyFont, size: 9.5, bold: true },
      alignment: { horizontal: 'right', vertical: 'middle', wrapText: true },
    });
    applyBoxBorders(ws, r, 7, r, 18, borderArgb, 'thin');

    ws.mergeCells(r, 19, r, 30);
    ws.getCell(r, 19).value = d(`  شماره تلفن / نمابر : ${data.buyer.phone}`);
    applyRangeStyle(ws, r, 19, r, 30, {
      font: { name: fontPreset.excelBodyFont, size: 10, bold: true },
      alignment: { horizontal: 'right', vertical: 'middle', wrapText: true },
    });
    applyBoxBorders(ws, r, 19, r, 30, borderArgb, 'thin');
  } else {
    ws.mergeCells(r, 1, r, 16);
    ws.getCell(r, 1).value = `  نام شخص حقیقی / حقوقی : ${data.buyer.name}`;
    applyRangeStyle(ws, r, 1, r, 16, {
      font: { name: fontPreset.excelBodyFont, size: 10, bold: true },
      alignment: { horizontal: 'right', vertical: 'middle', wrapText: true },
    });
    applyBoxBorders(ws, r, 1, r, 16, borderArgb, 'thin');

    ws.mergeCells(r, 17, r, 30);
    ws.getCell(r, 17).value = d(`  شماره تلفن / نمابر : ${data.buyer.phone}`);
    applyRangeStyle(ws, r, 17, r, 30, {
      font: { name: fontPreset.excelBodyFont, size: 10, bold: true },
      alignment: { horizontal: 'right', vertical: 'middle', wrapText: true },
    });
    applyBoxBorders(ws, r, 17, r, 30, borderArgb, 'thin');
  }

  r = 9;
  ws.getRow(r).height = 22;
  ws.mergeCells(r, 1, r, 2);
  ws.getCell(r, 1).value = `  استان : ${data.buyer.province}`;
  applyRangeStyle(ws, r, 1, r, 2, {
    font: { name: fontPreset.excelBodyFont, size: 10, bold: true },
    alignment: { horizontal: 'right', vertical: 'middle' },
  });
  applyBoxBorders(ws, r, 1, r, 2, borderArgb, 'thin');

  ws.mergeCells(r, 3, r, 4);
  ws.getCell(r, 3).value = `  شهرستان : ${data.buyer.city}`;
  applyRangeStyle(ws, r, 3, r, 4, {
    font: { name: fontPreset.excelBodyFont, size: 10, bold: true },
    alignment: { horizontal: 'right', vertical: 'middle' },
  });
  applyBoxBorders(ws, r, 3, r, 4, borderArgb, 'thin');

  ws.mergeCells(r, 5, r, 30);
  const buyerPostal = data.showOfficialIds && data.buyer.postalCode ? ` (کد پستی: ${data.buyer.postalCode})` : '';
  ws.getCell(r, 5).value = d(`  نشانی : ${data.buyer.address}${buyerPostal}`);
  applyRangeStyle(ws, r, 5, r, 30, {
    font: { name: fontPreset.excelBodyFont, size: 10, bold: true },
    alignment: { horizontal: 'right', vertical: 'middle', wrapText: true },
  });
  applyBoxBorders(ws, r, 5, r, 30, borderArgb, 'thin');

  // === Items Section Header ===
  r = 10;
  ws.getRow(r).height = 22;
  ws.mergeCells(r, 1, r, 30);
  ws.getCell(r, 1).value = labels.itemsSectionTitle;
  applyRangeStyle(ws, r, 1, r, 30, {
    font: { name: fontPreset.excelHeadingFont, size: 11.5, bold: true, color: { argb: theme.excelSectionText } },
    alignment: { horizontal: 'center', vertical: 'middle' },
    fillArgb: theme.excelSectionFill,
  });
  applyBoxBorders(ws, r, 1, r, 30, borderArgb, 'medium');

  // === Table Column Headers (Row 11) ===
  r = 11;
  ws.getRow(r).height = 40;
  const colSpecs: Array<{ c1: number; c2: number; title: string }> = [
    { c1: 1, c2: 1, title: 'ردیف' },
    { c1: 2, c2: 4, title: 'شرح کالا یا خدمات' },
    { c1: 5, c2: 6, title: data.showUnitColumn ? 'تعداد / واحد' : 'تعداد' },
    { c1: 7, c2: 8, title: `قیمت واحد (${data.currency})` },
    { c1: 9, c2: 12, title: `مبلغ کل (${data.currency})` },
    { c1: 13, c2: 16, title: `مبلغ تخفیف (${data.currency})` },
    { c1: 17, c2: 19, title: `مبلغ کل پس از تخفیف (${data.currency})` },
    { c1: 20, c2: 22, title: `جمع مالیات و عوارض (${data.currency})` },
    { c1: 23, c2: 30, title: `جمع مبلغ کل بعلاوه جمع مالیات و عوارض (${data.currency})` },
  ];

  for (const spec of colSpecs) {
    if (spec.c2 > spec.c1) ws.mergeCells(r, spec.c1, r, spec.c2);
    ws.getCell(r, spec.c1).value = spec.title;
    applyRangeStyle(ws, r, spec.c1, r, spec.c2, {
      font: { name: fontPreset.excelBodyFont, size: 10, bold: true, color: { argb: 'FF0F172A' } },
      alignment: { horizontal: 'center', vertical: 'middle', wrapText: true },
      fillArgb: theme.excelHeaderFill,
    });
    applyBoxBorders(ws, r, spec.c1, r, spec.c2, borderArgb, 'thin');
  }

  // === Item Rows ===
  const totalRows = Math.max(data.items.length, data.minVisibleRows);
  const startItemRow = 12;
  const endItemRow = startItemRow + totalRows - 1;

  for (let i = 0; i < totalRows; i++) {
    const rowIdx = startItemRow + i;
    const item = data.items[i];
    ws.getRow(rowIdx).height = 30;

    // Row #
    ws.getCell(rowIdx, 1).value = i + 1;
    applyRangeStyle(ws, rowIdx, 1, rowIdx, 1, {
      font: { name: fontPreset.excelBodyFont, size: 10.5 },
      alignment: { horizontal: 'center', vertical: 'middle' },
      numFmt: '#,##0',
    });
    applyBoxBorders(ws, rowIdx, 1, rowIdx, 1, borderArgb, 'thin');

    // Description
    ws.mergeCells(rowIdx, 2, rowIdx, 4);
    ws.getCell(rowIdx, 2).value = item ? item.description : '';
    applyRangeStyle(ws, rowIdx, 2, rowIdx, 4, {
      font: { name: fontPreset.excelBodyFont, size: 10.5 },
      alignment: { horizontal: 'center', vertical: 'middle', wrapText: true },
    });
    applyBoxBorders(ws, rowIdx, 2, rowIdx, 4, borderArgb, 'thin');

    // Quantity
    ws.mergeCells(rowIdx, 5, rowIdx, 6);
    if (item) {
      ws.getCell(rowIdx, 5).value = data.showUnitColumn && item.unit
        ? `${item.quantity} ${item.unit}`
        : item.quantity;
    }
    applyRangeStyle(ws, rowIdx, 5, rowIdx, 6, {
      font: { name: fontPreset.excelBodyFont, size: 10.5 },
      alignment: { horizontal: 'center', vertical: 'middle' },
      numFmt: data.showUnitColumn ? 'General' : '#,##0',
    });
    applyBoxBorders(ws, rowIdx, 5, rowIdx, 6, borderArgb, 'thin');

    // Unit Price
    ws.mergeCells(rowIdx, 7, rowIdx, 8);
    if (item) {
      ws.getCell(rowIdx, 7).value = item.unitPrice;
    }
    applyRangeStyle(ws, rowIdx, 7, rowIdx, 8, {
      font: { name: fontPreset.excelBodyFont, size: 10.5 },
      alignment: { horizontal: 'center', vertical: 'middle' },
      numFmt: '#,##0',
    });
    applyBoxBorders(ws, rowIdx, 7, rowIdx, 8, borderArgb, 'thin');

    // Gross (I:L)
    ws.mergeCells(rowIdx, 9, rowIdx, 12);
    if (item) {
      const grossVal = Math.round(item.quantity * item.unitPrice);
      ws.getCell(rowIdx, 9).value = data.showUnitColumn
        ? grossVal
        : { formula: `G${rowIdx}*E${rowIdx}`, result: grossVal };
    }
    applyRangeStyle(ws, rowIdx, 9, rowIdx, 12, {
      font: { name: fontPreset.excelBodyFont, size: 10.5 },
      alignment: { horizontal: 'center', vertical: 'middle' },
      numFmt: '#,##0',
    });
    applyBoxBorders(ws, rowIdx, 9, rowIdx, 12, borderArgb, 'thin');

    // Discount (M:P)
    ws.mergeCells(rowIdx, 13, rowIdx, 16);
    if (item) {
      ws.getCell(rowIdx, 13).value = item.discount;
    }
    applyRangeStyle(ws, rowIdx, 13, rowIdx, 16, {
      font: { name: fontPreset.excelBodyFont, size: 10.5 },
      alignment: { horizontal: 'center', vertical: 'middle' },
      numFmt: '#,##0',
    });
    applyBoxBorders(ws, rowIdx, 13, rowIdx, 16, borderArgb, 'thin');

    // After Discount (Q:S)
    ws.mergeCells(rowIdx, 17, rowIdx, 19);
    if (item) {
      const afterDisc = Math.max(0, Math.round(item.quantity * item.unitPrice - item.discount));
      ws.getCell(rowIdx, 17).value = {
        formula: `I${rowIdx}-M${rowIdx}`,
        result: afterDisc,
      };
    }
    applyRangeStyle(ws, rowIdx, 17, rowIdx, 19, {
      font: { name: fontPreset.excelBodyFont, size: 10.5 },
      alignment: { horizontal: 'center', vertical: 'middle' },
      numFmt: '#,##0',
    });
    applyBoxBorders(ws, rowIdx, 17, rowIdx, 19, borderArgb, 'thin');

    // Tax (T:V)
    ws.mergeCells(rowIdx, 20, rowIdx, 22);
    if (item) {
      ws.getCell(rowIdx, 20).value = item.tax;
    }
    applyRangeStyle(ws, rowIdx, 20, rowIdx, 22, {
      font: { name: fontPreset.excelBodyFont, size: 10.5 },
      alignment: { horizontal: 'center', vertical: 'middle' },
      numFmt: '#,##0',
    });
    applyBoxBorders(ws, rowIdx, 20, rowIdx, 22, borderArgb, 'thin');

    // Final Line Total (W:AD)
    ws.mergeCells(rowIdx, 23, rowIdx, 30);
    if (item) {
      const finalVal = Math.max(0, Math.round(item.quantity * item.unitPrice - item.discount + item.tax));
      ws.getCell(rowIdx, 23).value = {
        formula: `T${rowIdx}+Q${rowIdx}`,
        result: finalVal,
      };
    }
    applyRangeStyle(ws, rowIdx, 23, rowIdx, 30, {
      font: { name: fontPreset.excelBodyFont, size: 10.5, bold: true },
      alignment: { horizontal: 'center', vertical: 'middle' },
      numFmt: '#,##0',
    });
    applyBoxBorders(ws, rowIdx, 23, rowIdx, 30, borderArgb, 'thin');
  }

  // === Totals Row ===
  const totalRow = endItemRow + 1;
  ws.getRow(totalRow).height = 24;

  ws.mergeCells(totalRow, 1, totalRow, 8);
  ws.getCell(totalRow, 1).value = labels.grandTotalLabel;
  applyRangeStyle(ws, totalRow, 1, totalRow, 8, {
    font: { name: fontPreset.excelHeadingFont, size: 11, bold: true },
    alignment: { horizontal: 'center', vertical: 'middle' },
    fillArgb: theme.excelTotalFill,
  });
  applyBoxBorders(ws, totalRow, 1, totalRow, 8, borderArgb, 'medium');

  const sumRanges: Array<{ c1: number; c2: number; colL: string; result: number; bold?: boolean }> = [
    { c1: 9, c2: 12, colL: 'I', result: totals.gross },
    { c1: 13, c2: 16, colL: 'M', result: totals.discount },
    { c1: 17, c2: 19, colL: 'Q', result: totals.afterDiscount },
    { c1: 20, c2: 22, colL: 'T', result: totals.tax },
    { c1: 23, c2: 30, colL: 'W', result: totals.grandTotal, bold: true },
  ];

  for (const sr of sumRanges) {
    ws.mergeCells(totalRow, sr.c1, totalRow, sr.c2);
    ws.getCell(totalRow, sr.c1).value = {
      formula: `SUM(${sr.colL}${startItemRow}:${sr.colL}${endItemRow})`,
      result: sr.result,
    };
    applyRangeStyle(ws, totalRow, sr.c1, totalRow, sr.c2, {
      font: { name: fontPreset.excelBodyFont, size: sr.bold ? 11 : 10, bold: true },
      alignment: { horizontal: 'center', vertical: 'middle' },
      fillArgb: theme.excelTotalFill,
      numFmt: '#,##0',
    });
    applyBoxBorders(ws, totalRow, sr.c1, totalRow, sr.c2, borderArgb, 'medium');
  }

  let nextRow = totalRow + 1;

  // === Amount in Words Row ===
  if (data.showAmountInWords) {
    ws.getRow(nextRow).height = 22;
    ws.mergeCells(nextRow, 1, nextRow, 30);
    ws.getCell(nextRow, 1).value = `  ${labels.amountInWordsLabel} ${numberToPersianWords(totals.grandTotal)} ${data.currency}`;
    applyRangeStyle(ws, nextRow, 1, nextRow, 30, {
      font: { name: fontPreset.excelBodyFont, size: 10, bold: true, color: { argb: 'FF1E293B' } },
      alignment: { horizontal: 'right', vertical: 'middle' },
      fillArgb: 'FFFAFAFA',
    });
    applyBoxBorders(ws, nextRow, 1, nextRow, 30, borderArgb, 'thin');
    nextRow += 1;
  }

  // === Footer (Payment Method + Notes + Signatures) ===
  const footerStart = nextRow;
  ws.getRow(footerStart).height = 22;
  ws.getRow(footerStart + 1).height = 68;
  ws.getRow(footerStart + 2).height = 36;

  // Payment method (A..D, row footerStart)
  ws.mergeCells(footerStart, 1, footerStart, 4);
  const cashMark = data.paymentMethod === 'cash' ? '☑' : '☐';
  const nonCashMark = data.paymentMethod === 'noncash' ? '☑' : '☐';
  ws.getCell(footerStart, 1).value = `  ${labels.paymentLabel}     ${cashMark} ${labels.cashLabel}       ${nonCashMark} ${labels.nonCashLabel}`;
  applyRangeStyle(ws, footerStart, 1, footerStart, 4, {
    font: { name: fontPreset.excelBodyFont, size: 10, bold: true },
    alignment: { horizontal: 'right', vertical: 'middle' },
  });
  applyBoxBorders(ws, footerStart, 1, footerStart, 4, borderArgb, 'thin');

  // Notes (E..AD, rows footerStart..footerStart+1)
  ws.mergeCells(footerStart, 5, footerStart + 1, 30);
  ws.getCell(footerStart, 5).value = d(`${labels.notesLabel}\n${data.notes}`);
  applyRangeStyle(ws, footerStart, 5, footerStart + 1, 30, {
    font: { name: fontPreset.excelBodyFont, size: 9.5 },
    alignment: { horizontal: 'right', vertical: 'top', wrapText: true },
  });
  applyBoxBorders(ws, footerStart, 5, footerStart + 1, 30, borderArgb, 'thin');

  // Seller signature (A..D, rows footerStart+1..footerStart+2)
  ws.mergeCells(footerStart + 1, 1, footerStart + 2, 4);
  ws.getCell(footerStart + 1, 1).value = labels.sellerSignatureLabel;
  applyRangeStyle(ws, footerStart + 1, 1, footerStart + 2, 4, {
    font: { name: fontPreset.excelBodyFont, size: 10.5, bold: true },
    alignment: { horizontal: 'center', vertical: 'top' },
  });
  applyBoxBorders(ws, footerStart + 1, 1, footerStart + 2, 4, borderArgb, 'thin');

  const stampParsed = parseDataUrl(data.stampDataUrl);
  if (stampParsed) {
    const stampId = wb.addImage({
      base64: stampParsed.base64,
      extension: stampParsed.ext,
    });
    ws.addImage(stampId, {
      tl: { col: 0.7, row: footerStart + 0.3 },
      ext: { width: 105, height: 85 },
      editAs: 'oneCell',
    });
  }

  // Buyer signature (E..AD, row footerStart+2)
  ws.mergeCells(footerStart + 2, 5, footerStart + 2, 30);
  ws.getCell(footerStart + 2, 5).value = labels.buyerSignatureLabel;
  applyRangeStyle(ws, footerStart + 2, 5, footerStart + 2, 30, {
    font: { name: fontPreset.excelBodyFont, size: 10.5, bold: true },
    alignment: { horizontal: 'center', vertical: 'middle' },
  });
  applyBoxBorders(ws, footerStart + 2, 5, footerStart + 2, 30, borderArgb, 'thin');

  // Outer strong frame around whole invoice
  applyBoxBorders(ws, 1, 1, footerStart + 2, 30, borderArgb, 'medium');

  // Write and trigger browser download
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = (data.buyer.name || 'invoice').replace(/[\\/:*?"<>|]/g, '-');
  link.href = url;
  link.download = `${data.documentKind === 'proforma' ? 'پیش-فاکتور' : 'فاکتور'}-${safeName}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
