import { toPng } from 'html-to-image';
import { PDFDocument } from 'pdf-lib';
import { InvoiceData } from './invoice-types';

export async function exportInvoiceToPdf(
  element: HTMLElement,
  data: InvoiceData
): Promise<void> {
  // Ensure fonts are fully loaded before rasterizing
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  // Capture at 3x resolution for razor-sharp print quality with native HarfBuzz RTL shaping
  const dataUrl = await toPng(element, {
    quality: 1.0,
    pixelRatio: 3,
    backgroundColor: '#ffffff',
    cacheBust: false,
  });

  const pdfDoc = await PDFDocument.create();
  // A4 Landscape in PDF points (297mm x 210mm)
  const pageWidth = 841.89;
  const pageHeight = 595.28;
  const margin = 16;

  const page = pdfDoc.addPage([pageWidth, pageHeight]);
  const pngImage = await pdfDoc.embedPng(dataUrl);

  const maxW = pageWidth - margin * 2;
  const maxH = pageHeight - margin * 2;
  const imgRatio = pngImage.width / pngImage.height;
  const boxRatio = maxW / maxH;

  let drawW = maxW;
  let drawH = maxW / imgRatio;
  if (imgRatio < boxRatio) {
    drawH = maxH;
    drawW = maxH * imgRatio;
  }

  const x = (pageWidth - drawW) / 2;
  const y = (pageHeight - drawH) / 2;

  page.drawImage(pngImage, {
    x,
    y,
    width: drawW,
    height: drawH,
  });

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = (data.buyer.name || 'invoice').replace(/[\\/:*?"<>|]/g, '-');
  link.href = url;
  link.download = `${data.documentKind === 'proforma' ? 'پیش-فاکتور' : 'فاکتور'}-${safeName}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
