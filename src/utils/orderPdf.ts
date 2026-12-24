import { SITE_CONFIG } from "../config/siteConfig";
import type { CartItem } from "../context/CartContext";

export interface OrderBuyer {
  name: string;
  company: string;
  phone: string;
  city: string;
  note: string;
}

/**
 * Normalize text to safe ASCII/WinAnsi characters for built-in PDF Helvetica fonts.
 */
function pdfSafe(raw: string): string {
  return raw
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u00D7/g, "x")
    .replace(/\u00B7/g, "|")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .trim();
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ` ${w}`;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function buildPdfBlobFromStreams(pageStreams: string[]): Blob {
  // Object map:
  // 1 = Catalog, 2 = Pages, 3 = Helvetica, 4 = Helvetica-Bold
  // For each page i: content stream obj + page obj
  const objects: string[] = [];
  const addObj = (body: string) => {
    objects.push(body);
    return objects.length; // 1-indexed
  };

  addObj("<< /Type /Catalog /Pages 2 0 R >>"); // obj 1
  addObj(""); // placeholder obj 2 (/Pages)
  const fontRegular = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"); // obj 3
  const fontBold = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"); // obj 4

  const pageIds: number[] = [];
  for (const stream of pageStreams) {
    const streamLen = new TextEncoder().encode(stream).length;
    const contentId = addObj(`<< /Length ${streamLen} >>\nstream\n${stream}\nendstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 ${fontRegular} 0 R /F2 ${fontBold} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;

  const encoder = new TextEncoder();
  const chunks: string[] = ["%PDF-1.4\n"];
  let offset = encoder.encode(chunks[0]).length;
  const offsets: number[] = [0];

  for (let i = 0; i < objects.length; i++) {
    offsets.push(offset);
    const block = `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
    chunks.push(block);
    offset += encoder.encode(block).length;
  }

  const xrefOffset = offset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  chunks.push(xref, trailer);

  return new Blob(chunks, { type: "application/pdf" });
}

export interface GeneratedOrderPdf {
  blob: Blob;
  file: File;
  filename: string;
  refId: string;
  dateLabel: string;
}

/**
 * Generate a branded, valid A4 PDF purchase order request for Devaa Industries (M Wire).
 */
export function generateOrderPdf(items: CartItem[], buyer: OrderBuyer, totalUnits: number): GeneratedOrderPdf {
  const now = new Date();
  const isoDate = now.toISOString().slice(0, 10);
  const dateLabel = now.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
  const refSuffix = String(now.getTime()).slice(-6);
  const refId = `MW-${refSuffix}`;
  const filename = `Devaa-Industries-Order-${refId}.pdf`;

  const W = 595.28;
  const MARGIN = 42;
  const CONTENT_W = W - MARGIN * 2;

  const drawText = (x: number, y: number, text: string, size = 10, bold = false, rgb = "0.09 0.1 0.11") =>
    `${rgb} rg BT /${bold ? "F2" : "F1"} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${pdfSafe(text)}) Tj ET\n`;

  const drawRect = (x: number, y: number, w: number, h: number, rgb: string) =>
    `${rgb} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f\n`;

  const drawLine = (x1: number, y1: number, x2: number, y2: number, width = 0.6, rgb = "0.82 0.85 0.88") =>
    `${rgb} RG ${width} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S\n`;

  const streams: string[] = [];
  let s = "";
  let y = 841.89;

  const startNewPage = (isFirst: boolean) => {
    if (!isFirst) streams.push(s);
    s = "";
    // Top dark architectural header banner
    s += drawRect(0, 756, W, 86, "0.06 0.07 0.08");
    // Electric-blue accent strip directly below header
    s += drawRect(0, 751, W, 5, "0 0.55 0.76");
    s += drawText(MARGIN, 804, "DEVAA INDUSTRIES  |  M WIRE", 16, true, "1 1 1");
    s += drawText(MARGIN, 786, "ESTABLISHED 1989  |  MIDC AHMEDNAGAR, MAHARASHTRA", 8.5, false, "0.75 0.79 0.83");
    s += drawText(MARGIN, 770, `${SITE_CONFIG.primaryPhone}  /  ${SITE_CONFIG.secondaryPhone}  |  ${SITE_CONFIG.email}`, 8.5, false, "0.75 0.79 0.83");

    s += drawText(W - MARGIN - 148, 804, "PURCHASE REQUEST", 11, true, "0.3 0.73 0.9");
    s += drawText(W - MARGIN - 148, 786, `Ref: ${refId}`, 9, true, "1 1 1");
    s += drawText(W - MARGIN - 148, 770, `Date: ${dateLabel}`, 8.5, false, "0.75 0.79 0.83");

    y = 724;
  };

  const drawTableHeader = () => {
    s += drawRect(MARGIN, y - 20, CONTENT_W, 22, "0.09 0.1 0.11");
    s += drawText(MARGIN + 8, y - 13, "#", 8.5, true, "1 1 1");
    s += drawText(MARGIN + 32, y - 13, "PRODUCT", 8.5, true, "1 1 1");
    s += drawText(MARGIN + 278, y - 13, "CODE", 8.5, true, "1 1 1");
    s += drawText(MARGIN + 344, y - 13, "PACK SIZE", 8.5, true, "1 1 1");
    s += drawText(MARGIN + 422, y - 13, "QTY", 8.5, true, "1 1 1");
    s += drawText(MARGIN + 458, y - 13, "RATE", 8.5, true, "1 1 1");
    y -= 22;
  };

  const drawFooter = (pageNum: number) => {
    s += drawLine(MARGIN, 58, W - MARGIN, 58, 0.8, "0.09 0.1 0.11");
    s += drawText(MARGIN, 44, "Packing: 100 gsm poly bag + poly coated paper + 3-layer poly bag or corrugated box. Electronic net weight.", 7.5, false, "0.41 0.44 0.47");
    s += drawText(MARGIN, 32, "Wholesale rates, GST & dispatch schedule are confirmed by Devaa Industries upon receipt of this request.", 7.5, false, "0.41 0.44 0.47");
    s += drawText(W - MARGIN - 42, 32, `Page ${pageNum}`, 7.5, true, "0.09 0.1 0.11");
  };

  startNewPage(true);

  // Buyer details block
  s += drawRect(MARGIN, y - 66, CONTENT_W, 66, "0.96 0.965 0.97");
  s += drawRect(MARGIN, y - 66, 3, 66, "0 0.55 0.76");
  s += drawText(MARGIN + 14, y - 16, "BUYER / DISPATCH DETAILS", 8, true, "0 0.55 0.76");
  s += drawText(MARGIN + 14, y - 34, `Name: ${buyer.name}`, 9.5, true);
  s += drawText(MARGIN + 14, y - 50, `Phone / WhatsApp: ${buyer.phone}`, 9, false, "0.25 0.28 0.31");
  s += drawText(MARGIN + 275, y - 34, `Company: ${buyer.company || "-"}`, 9.5, false);
  s += drawText(MARGIN + 275, y - 50, `Delivery City: ${buyer.city || "-"}`, 9, false, "0.25 0.28 0.31");
  y -= 86;

  // Section heading
  s += drawText(MARGIN, y, "ORDER ITEMS", 10, true);
  y -= 10;
  drawTableHeader();

  items.forEach((item, idx) => {
    const nameLines = wrapText(item.name, 38);
    const rowH = Math.max(26, nameLines.length * 12 + 12);

    if (y - rowH < 130) {
      drawFooter(streams.length + 1);
      startNewPage(false);
      drawTableHeader();
    }

    if (idx % 2 === 1) {
      s += drawRect(MARGIN, y - rowH, CONTENT_W, rowH, "0.97 0.975 0.98");
    }

    s += drawText(MARGIN + 8, y - 16, String(idx + 1), 9, false, "0.41 0.44 0.47");
    nameLines.forEach((line, lineIdx) => {
      s += drawText(MARGIN + 32, y - 15 - lineIdx * 12, line, 9, lineIdx === 0);
    });
    s += drawText(MARGIN + 278, y - 16, item.shortCode, 8.5, true, "0 0.55 0.76");
    s += drawText(MARGIN + 344, y - 16, item.packSize, 8.5, false);
    s += drawText(MARGIN + 422, y - 16, String(item.quantity), 9.5, true);
    s += drawText(MARGIN + 458, y - 16, "On Confirm", 7.8, false, "0.41 0.44 0.47");

    y -= rowH;
    s += drawLine(MARGIN, y, W - MARGIN, y, 0.5, "0.86 0.88 0.9");
  });

  // Total summary row
  y -= 8;
  if (y < 140) {
    drawFooter(streams.length + 1);
    startNewPage(false);
  }
  s += drawRect(MARGIN, y - 28, CONTENT_W, 28, "0.94 0.95 0.96");
  s += drawRect(MARGIN, y - 28, 3, 28, "0.83 0.14 0.15");
  s += drawText(MARGIN + 14, y - 18, `TOTAL PRODUCTS: ${items.length}`, 9, true);
  s += drawText(MARGIN + 360, y - 18, `TOTAL PACKS: ${totalUnits}`, 10, true, "0 0.55 0.76");
  y -= 48;

  // Optional buyer note
  if (buyer.note.trim()) {
    const noteLines = wrapText(buyer.note.trim(), 78);
    const noteH = noteLines.length * 13 + 28;
    if (y - noteH < 85) {
      drawFooter(streams.length + 1);
      startNewPage(false);
    }
    s += drawText(MARGIN, y, "BUYER NOTES", 8.5, true, "0.83 0.14 0.15");
    y -= 14;
    noteLines.forEach((line) => {
      s += drawText(MARGIN, y, line, 9, false, "0.25 0.28 0.31");
      y -= 13;
    });
    y -= 8;
  }

  // Factory address note
  if (y > 95) {
    s += drawText(MARGIN, y - 4, `Supplier: ${SITE_CONFIG.companyName} (${SITE_CONFIG.brandName}) - ${SITE_CONFIG.address}`, 8, false, "0.41 0.44 0.47");
    s += drawText(MARGIN, y - 16, `Business Hours: ${SITE_CONFIG.businessHours}  |  Generated: ${isoDate}`, 8, false, "0.41 0.44 0.47");
  }

  drawFooter(streams.length + 1);
  streams.push(s);

  const blob = buildPdfBlobFromStreams(streams);
  const file = new File([blob], filename, { type: "application/pdf" });
  return { blob, file, filename, refId, dateLabel };
}

export function triggerPdfDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export interface EnquiryPdfInput {
  name: string;
  company: string;
  phone: string;
  email?: string;
  product: string;
  quantity?: string;
  message: string;
}

/**
 * Generate a branded, valid A4 PDF wire enquiry sheet for Devaa Industries (M Wire).
 */
export function generateEnquiryPdf(data: EnquiryPdfInput): GeneratedOrderPdf {
  const now = new Date();
  const isoDate = now.toISOString().slice(0, 10);
  const dateLabel = now.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
  const refSuffix = String(now.getTime()).slice(-6);
  const refId = `ENQ-${refSuffix}`;
  const filename = `Devaa-Industries-Enquiry-${refId}.pdf`;

  const W = 595.28;
  const MARGIN = 42;
  const CONTENT_W = W - MARGIN * 2;

  const drawText = (x: number, y: number, text: string, size = 10, bold = false, rgb = "0.09 0.1 0.11") =>
    `${rgb} rg BT /${bold ? "F2" : "F1"} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${pdfSafe(text)}) Tj ET\n`;

  const drawRect = (x: number, y: number, w: number, h: number, rgb: string) =>
    `${rgb} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f\n`;

  const drawLine = (x1: number, y1: number, x2: number, y2: number, width = 0.6, rgb = "0.82 0.85 0.88") =>
    `${rgb} RG ${width} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S\n`;

  let s = "";
  let y = 724;

  // Header banner
  s += drawRect(0, 756, W, 86, "0.06 0.07 0.08");
  s += drawRect(0, 751, W, 5, "0 0.55 0.76");
  s += drawText(MARGIN, 804, "DEVAA INDUSTRIES  |  M WIRE", 16, true, "1 1 1");
  s += drawText(MARGIN, 786, "ESTABLISHED 1989  |  MIDC AHMEDNAGAR, MAHARASHTRA", 8.5, false, "0.75 0.79 0.83");
  s += drawText(MARGIN, 770, `${SITE_CONFIG.primaryPhone}  /  ${SITE_CONFIG.secondaryPhone}  |  ${SITE_CONFIG.email}`, 8.5, false, "0.75 0.79 0.83");

  s += drawText(W - MARGIN - 148, 804, "PRODUCT ENQUIRY", 11, true, "0.3 0.73 0.9");
  s += drawText(W - MARGIN - 148, 786, `Ref: ${refId}`, 9, true, "1 1 1");
  s += drawText(W - MARGIN - 148, 770, `Date: ${dateLabel}`, 8.5, false, "0.75 0.79 0.83");

  // Contact details card
  s += drawRect(MARGIN, y - 82, CONTENT_W, 82, "0.96 0.965 0.97");
  s += drawRect(MARGIN, y - 82, 3, 82, "0 0.55 0.76");
  s += drawText(MARGIN + 14, y - 18, "CONTACT DETAILS", 8, true, "0 0.55 0.76");
  s += drawText(MARGIN + 14, y - 38, `Name: ${data.name}`, 10, true);
  s += drawText(MARGIN + 14, y - 56, `Phone / WhatsApp: ${data.phone}`, 9.5, false, "0.25 0.28 0.31");
  s += drawText(MARGIN + 14, y - 72, `Email: ${data.email?.trim() || "-"}`, 9, false, "0.25 0.28 0.31");
  s += drawText(MARGIN + 280, y - 38, `Company: ${data.company.trim() || "-"}`, 9.5, false);
  s += drawText(MARGIN + 280, y - 56, `Quantity / Gauge: ${data.quantity?.trim() || "-"}`, 9, false, "0.25 0.28 0.31");
  y -= 110;

  // Product requirement bar
  s += drawRect(MARGIN, y - 22, CONTENT_W, 24, "0.09 0.1 0.11");
  s += drawText(MARGIN + 12, y - 14, "PRODUCT REQUIREMENT", 8.5, true, "1 1 1");
  y -= 24;
  const prodLines = wrapText(data.product, 68);
  const prodH = Math.max(34, prodLines.length * 14 + 18);
  s += drawRect(MARGIN, y - prodH, CONTENT_W, prodH, "0.96 0.965 0.97");
  s += drawRect(MARGIN, y - prodH, 3, prodH, "0.83 0.14 0.15");
  prodLines.forEach((line, i) => {
    s += drawText(MARGIN + 14, y - 20 - i * 14, line, 10.5, true);
  });
  y -= prodH + 28;

  // Message block
  s += drawText(MARGIN, y, "MESSAGE / SPECIFICATIONS", 8.5, true, "0.83 0.14 0.15");
  y -= 16;
  const msgText = data.message.trim() || "Please share current unit rates, available gauges, MOQ, and dispatch schedule.";
  const msgLines = wrapText(msgText, 78);
  const msgBoxH = Math.max(70, msgLines.length * 15 + 24);
  s += drawRect(MARGIN, y - msgBoxH, CONTENT_W, msgBoxH, "0.97 0.975 0.98");
  s += drawLine(MARGIN, y, W - MARGIN, y, 0.8, "0.82 0.85 0.88");
  s += drawLine(MARGIN, y - msgBoxH, W - MARGIN, y - msgBoxH, 0.8, "0.82 0.85 0.88");
  msgLines.forEach((line, i) => {
    s += drawText(MARGIN + 14, y - 22 - i * 15, line, 9.5, false, "0.2 0.23 0.26");
  });
  y -= msgBoxH + 34;

  // Supplier metadata
  s += drawText(MARGIN, y, `Supplier: ${SITE_CONFIG.companyName} (${SITE_CONFIG.brandName}) - ${SITE_CONFIG.address}`, 8.5, false, "0.41 0.44 0.47");
  s += drawText(MARGIN, y - 14, `Business Hours: ${SITE_CONFIG.businessHours}  |  Generated: ${isoDate}`, 8.5, false, "0.41 0.44 0.47");

  // Footer
  s += drawLine(MARGIN, 58, W - MARGIN, 58, 0.8, "0.09 0.1 0.11");
  s += drawText(MARGIN, 44, "Packing: 100 gsm poly bag + poly coated paper + 3-layer poly bag or corrugated box. Electronic net weight.", 7.5, false, "0.41 0.44 0.47");
  s += drawText(MARGIN, 32, "Wholesale rates, GST & dispatch schedule are confirmed by Devaa Industries upon receipt of this enquiry.", 7.5, false, "0.41 0.44 0.47");
  s += drawText(W - MARGIN - 42, 32, "Page 1", 7.5, true, "0.09 0.1 0.11");

  const blob = buildPdfBlobFromStreams([s]);
  const file = new File([blob], filename, { type: "application/pdf" });
  return { blob, file, filename, refId, dateLabel };
}
