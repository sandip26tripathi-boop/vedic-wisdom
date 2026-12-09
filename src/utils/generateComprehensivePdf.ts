import {
  ComprehensiveReportResult,
  PROPERTY_CATEGORIES,
  sanitizeReportText
} from '../data/comprehensiveVastuEngine';
import { Language } from '../types';

const ADVISORY_EN =
  'Note on Remedies & Energized Materials: For authentic, direction-specific Vastu corrections and properly energized (Abhimantrit) Vastu Samagri, please obtain and use only verified materials directly through the Vastu Specialist Desk at Vedic Wisdom (WhatsApp: +91 9039757766).';

const ADVISORY_HI =
  'उपाय एवं सामग्री संबंधी महत्वपूर्ण नोट: इस रिपोर्ट से संबंधित सटीक वास्तु समाधान एवं शास्त्रोक्त विधि से अभिमंत्रित (Energized) वास्तु सामग्री के लिए कृपया सीधे वैदिक विज़डम के वास्तु विशेषज्ञ डेस्क (WhatsApp: +91 9039757766) से प्रमाणित सामग्री प्राप्त करके ही उपयोग करें।';

function sanitizeAsciiPdfText(text: string): string {
  return sanitizeReportText(text)
    .replace(/[\u0900-\u097F]/g, '') // Strip Devanagari bytes from English vector PDF
    .replace(/[^\x20-\x7E\u00A0-\u00FF]/g, ' ')
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stampPageDecorations(
  doc: any,
  reportId: string,
  includeRepeatingTopHeader: boolean
): void {
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;

  // Sandalwood Cream (#FAF6F0) full-page background
  doc.setFillColor(250, 246, 240);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Repeating top header bar on pages 2+
  if (includeRepeatingTopHeader) {
    doc.setFillColor(74, 14, 23);
    doc.rect(0, 0, pageWidth, 14, 'F');
    doc.setFillColor(212, 175, 55);
    doc.rect(0, 14, pageWidth, 1.2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(250, 246, 240);
    doc.text('VastuVeda AI  •  Vedic Wisdom', margin, 9.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(243, 229, 171);
    doc.text(`Report ID: ${reportId}  |  WhatsApp: +91 9039757766`, pageWidth - margin, 9.2, {
      align: 'right'
    });
  }

  // Diagonal Watermark (VASTUVEDA AI • VEDIC WISDOM)
  doc.saveGraphicsState();
  try {
    const GState = (doc as any).GState;
    if (GState) {
      doc.setGState(new GState({ opacity: 0.055 }));
    }
  } catch {
    // fallback if GState unavailable
  }
  doc.setTextColor(180, 130, 70);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);

  const cols = [20, 118];
  const rows = [60, 132, 204, 268];
  for (const r of rows) {
    for (const c of cols) {
      doc.text('VASTUVEDA AI • VEDIC WISDOM', c, r, { angle: 30 });
    }
  }
  doc.restoreGraphicsState();
}

function stampFooterAndPageNumbers(doc: any): void {
  const totalPages = doc.getNumberOfPages();
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;

  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.saveGraphicsState();
    const footerY = pageHeight - 17;
    doc.setFillColor(244, 237, 226);
    doc.rect(0, footerY, pageWidth, 17, 'F');
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(0.35);
    doc.line(0, footerY, pageWidth, footerY);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(74, 14, 23);
    doc.text(
      'VastuVeda AI — Vedic Wisdom  |  WhatsApp: +91 9039757766  |  https://vedic-wisdom-coral.vercel.app',
      margin,
      footerY + 5.2
    );

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(74, 14, 23);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, footerY + 5.2, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(5.6);
    doc.setTextColor(70, 58, 50);
    doc.text(
      'Traditional Knowledge Disclaimer: Vastu Shastra is a traditional cultural knowledge system; not a substitute for architectural, structural, medical, or legal advice.',
      margin,
      footerY + 10.2
    );
    doc.text(
      'Developed By: Vedic Wisdom  |  Office: 121, Maple Heights, Hoshangabad Road, Bhopal, MP, India',
      margin,
      footerY + 14
    );
    doc.restoreGraphicsState();
  }
}

async function generateHindiPdfWithDevanagari(
  report: ComprehensiveReportResult,
  qrDataUrl: string | null
): Promise<void> {
  const { default: jsPDF } = await import('jspdf');
  const { default: html2canvas } = await import('html2canvas');

  const catMeta = PROPERTY_CATEGORIES.find((c) => c.id === report.mode);
  const catTitleHi = catMeta ? catMeta.nameHi : 'वास्तु रिपोर्ट';
  const dateStr = new Date().toLocaleDateString('hi-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  const blocksHtml: string[] = [];

  // Block 1: Branded Header + Prepared For + Score Summary
  blocksHtml.push(`
    <div data-pdf-block="true" style="background:#FFFFFF;border:1.5px solid #DEC07C;border-radius:12px;overflow:hidden;">
      <div style="background:#4A0E17;color:#FAF6F0;padding:16px 20px;border-bottom:3px solid #D4AF37;display:flex;justify-content:space-between;align-items:center;gap:12px;">
        <div>
          <div style="font-size:19px;font-weight:800;letter-spacing:0.4px;">VastuVeda AI — Vedic Wisdom</div>
          <div style="font-size:11.5px;color:#F3E5AB;font-weight:700;margin-top:2px;">${escapeHtml(catTitleHi)} • 32-पद व पंचतत्व वास्तु विश्लेषण रिपोर्ट</div>
          <div style="font-size:10px;color:#F5EBE0;margin-top:2px;">Developed By: Vedic Wisdom • WhatsApp: +91 9039757766</div>
        </div>
        <div style="text-align:right;font-size:10.5px;">
          <div style="color:#FDE047;font-weight:800;">रिपोर्ट आईडी: ${escapeHtml(report.reportId)}</div>
          <div style="margin-top:2px;">दिनांक: ${escapeHtml(dateStr)}</div>
        </div>
      </div>

      ${
        report.clientName
          ? `<div style="background:#FAF0D7;border-bottom:1px solid #DEC07C;padding:9px 20px;font-size:12.5px;font-weight:800;color:#4A2E16;">
              रिपोर्ट तैयार की गई (Prepared For): <span style="color:#4A0E17;">${escapeHtml(report.clientName)}</span>
            </div>`
          : ''
      }

      <div style="padding:14px 18px;display:flex;align-items:center;justify-content:space-between;gap:14px;">
        <div style="background:#4A0E17;color:#FFFFFF;border-radius:10px;padding:10px 16px;text-align:center;min-width:90px;">
          <div style="font-size:22px;font-weight:800;color:#FDE047;">${report.overallScore}/100</div>
          <div style="font-size:9px;color:#F3E5AB;font-weight:700;">वास्तु स्कोर</div>
        </div>
        <div style="flex:1;">
          <div style="font-size:14.5px;font-weight:800;color:#4A0E17;">${escapeHtml(report.gradeHi)}</div>
          <div style="font-size:10.5px;color:#4B5563;margin-top:3px;line-height:1.45;">${escapeHtml(report.summaryHi)}</div>
          <div style="font-size:10px;color:#8B4513;font-weight:700;margin-top:5px;">
            कुल जांचे गए स्थान: ${report.totalTagged} | शुभ: ${report.balancedItems.length} | सामान्य: ${report.attentionItems.length} | अशुभ: ${report.defectItems.length}
          </div>
        </div>
        ${
          qrDataUrl
            ? `<div style="text-align:center;background:#FFF;padding:4px;border:1px solid #E5E7EB;border-radius:8px;">
                <img src="${qrDataUrl}" style="width:62px;height:62px;display:block;" />
                <div style="font-size:7.5px;font-weight:700;color:#4A0E17;margin-top:2px;">सत्यापन हेतु स्कैन</div>
               </div>`
            : ''
        }
      </div>
    </div>
  `);

  // Block 2: Annotated Floor Plan (if present)
  if (report.floorPlanImageUrl) {
    blocksHtml.push(`
      <div data-pdf-block="true" style="background:#FFFFFF;border:1.5px solid #DEC07C;border-radius:12px;padding:12px;text-align:center;">
        <div style="font-size:12px;font-weight:800;color:#4A0E17;margin-bottom:6px;">16-ज़ोन वास्तु चक्र एवं पिन किया गया फ्लोर प्लान</div>
        <img src="${report.floorPlanImageUrl}" style="max-width:100%;max-height:340px;object-fit:contain;border-radius:8px;border:1px solid #E5E7EB;" />
      </div>
    `);
  }

  // Block 3+: Dedicated Main Entrance 32-Pada Evaluation Cards (each Pada atomic so never sliced!)
  if (report.entranceEvaluations && report.entranceEvaluations.length > 0) {
    for (const ent of report.entranceEvaluations) {
      const padas = ent.touchedPadas || [];
      padas.forEach((p, idx) => {
        const headingPrefix =
          idx === 0
            ? `<div style="margin-bottom:8px;padding-bottom:6px;border-bottom:1.5px solid #DEC07C;">
                <div style="font-size:13.5px;font-weight:800;color:#4A0E17;">मुख्य द्वार 32-पद महावास्तु मूल्यांकन (Main Entrance 32-Pada Analysis)</div>
                <div style="font-size:10px;color:#4A2E16;margin-top:2px;">${escapeHtml(ent.nameHi)}: ${escapeHtml(ent.directionNameHi)} • ${Math.round(ent.degrees)}° (${padas.length} पद स्पर्शित)</div>
              </div>`
            : '';

        const cardBg = p.isBeneficial ? '#ECFDF5' : '#FEF2F2';
        const cardBorder = p.isBeneficial ? '#34D399' : '#FCA5A5';
        const badgeBg = p.isBeneficial ? '#059669' : '#DC2626';
        const badgeText = p.isBeneficial ? 'लाभदायक पद (Auspicious)' : 'हानिकारक पद (Imbalanced)';

        blocksHtml.push(`
          <div data-pdf-block="true" style="background:#FFFFFF;border:1.5px solid #B88628;border-radius:10px;padding:11px 13px;">
            ${headingPrefix}
            <div style="background:${cardBg};border:1.5px solid ${cardBorder};border-radius:8px;padding:10px 12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px;">
                <div>
                  <div style="font-size:13px;font-weight:800;color:#4A2E16;">${escapeHtml(p.code)} – ${escapeHtml(p.devtaName)} (${escapeHtml(p.devtaNameHi)})</div>
                  <div style="font-size:10px;font-weight:600;color:#57534E;">${escapeHtml(p.quadrant)} दिशा • ${escapeHtml(p.degreeRange)}</div>
                </div>
                <span style="background:${badgeBg};color:#FFFFFF;padding:3px 10px;border-radius:999px;font-size:10px;font-weight:800;">${badgeText}</span>
              </div>
              <div style="font-size:10.5px;color:#3B2410;line-height:1.45;margin-bottom:5px;">
                <strong>पद की विशेषता:</strong> ${escapeHtml(p.characteristicsHi)}
              </div>
              <div style="font-size:10.5px;color:#1F2937;background:#FFFFFF;border:1px solid ${cardBorder};border-radius:6px;padding:6px 8px;line-height:1.45;">
                ${escapeHtml(p.effectHi)}
              </div>
            </div>
          </div>
        `);
      });
    }
  }

  // Zone Cards (Defect + Neutral + Balanced — atomic per card, no DIY remedies list)
  const allItems = [...report.defectItems, ...report.attentionItems, ...report.balancedItems];
  allItems.forEach((item, idx) => {
    const isBalanced = item.status === 'balanced';
    const isNeutral = item.status === 'needs_attention';
    const borderColor = isBalanced ? '#A7F3D0' : isNeutral ? '#FCD34D' : '#FECACA';
    const statusColor = isBalanced ? '#065F46' : isNeutral ? '#B45309' : '#B91C1C';
    const statusBg = isBalanced ? '#D1FAE5' : isNeutral ? '#FEF3C7' : '#FEE2E2';
    const statusLabel = isBalanced ? 'शुभ (अनुकूल)' : isNeutral ? 'सामान्य' : 'अशुभ (दोषपूर्ण)';

    const touchedPadaLabel =
      item.touchedPadas && item.touchedPadas.length > 0
        ? item.touchedPadas.map((p) => `${p.code} (${p.devtaNameHi})`).join(', ')
        : item.padaInfo
        ? `${item.padaInfo.code} (${item.padaInfo.devtaNameHi})`
        : '';

    const sectionTitle =
      idx === 0
        ? `<div style="font-size:12.5px;font-weight:800;color:#4A0E17;margin-bottom:8px;padding-bottom:4px;border-bottom:1px solid #DEC07C;">स्थानिक ज़ोन एवं पंचतत्व मूल्यांकन (Zone-by-Zone Diagnostics)</div>`
        : '';

    const energyHtml = item.energyReading
      ? `<div style="margin-top:6px;padding:6px 8px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:6px;font-size:10px;color:#78350F;">
          <strong>लाइव ऊर्जा एवं आभा स्कैन:</strong> ${item.energyReading.energyPercent}% |
          <strong>तनाव:</strong> ${item.energyReading.stressLevel === 'low' ? 'निम्न' : item.energyReading.stressLevel === 'moderate' ? 'मध्यम' : 'उच्च'} |
          <strong>रोशनी:</strong> ${item.energyReading.luminancePercent}%
        </div>`
      : '';

    blocksHtml.push(`
      <div data-pdf-block="true" style="background:#FFFFFF;border:1.5px solid ${borderColor};border-radius:10px;padding:11px 13px;">
        ${sectionTitle}
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px;">
          <div>
            <div style="font-size:12.5px;font-weight:700;color:#1E1B18;">${escapeHtml(item.nameHi)}</div>
            <div style="font-size:10.5px;font-weight:600;color:#8B4513;">${escapeHtml(item.directionNameHi)} • ${Math.round(item.degrees)}°${touchedPadaLabel ? ` • पद: ${escapeHtml(touchedPadaLabel)}` : ''}</div>
          </div>
          <span style="background:${statusBg};color:${statusColor};padding:3px 10px;border-radius:999px;font-size:10px;font-weight:700;">${statusLabel}</span>
        </div>
        <div style="font-size:10.5px;color:#374151;line-height:1.45;margin-bottom:6px;">${escapeHtml(item.diagnosticHi)}</div>
        <div style="font-size:10px;color:#4A0E17;font-weight:600;background:#FAF6F0;padding:6px 8px;border-radius:6px;">
          पंचतत्व स्थिति: ${escapeHtml(item.panchtatvaConflictHi)} | दिशात्मक रंग: ${escapeHtml(item.colorBalancingHi)}
        </div>
        ${energyHtml}
      </div>
    `);
  });

  // Summary Block (Balanced & Areas Requiring Balancing)
  const ea = report.expertAdvice;
  const renderList = (arr: string[], emptyMsg: string) =>
    arr.length > 0
      ? arr.map((l) => `<li style="margin-bottom:3px;">• ${escapeHtml(sanitizeReportText(l))}</li>`).join('')
      : `<li>${escapeHtml(emptyMsg)}</li>`;

  blocksHtml.push(`
    <div data-pdf-block="true" style="background:#FFFFFF;border:1.5px solid #4A0E17;border-radius:12px;padding:13px;">
      <div style="font-size:13.5px;font-weight:800;color:#4A0E17;border-bottom:1px solid #DEC07C;padding-bottom:6px;margin-bottom:8px;">
        वास्तु विश्लेषण सारांश — VastuVeda AI (Vedic Wisdom)
      </div>
      <div style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:8px;padding:9px;margin-bottom:8px;">
        <div style="font-size:11px;font-weight:800;color:#065F46;margin-bottom:4px;">1. आपके घर/प्रॉपर्टी में क्या-क्या संतुलित है:</div>
        <ul style="margin:0;padding-left:10px;list-style:none;font-size:10px;color:#1F2937;">
          ${renderList(ea.wellBalancedHi, 'अधिक शुभ स्थान देखने के लिए अन्य कमरे भी जोड़ें।')}
        </ul>
      </div>
      <div style="background:#FEF2F2;border:1px solid #FECACA;border-radius:8px;padding:9px;">
        <div style="font-size:11px;font-weight:800;color:#991B1B;margin-bottom:4px;">2. कहाँ-कहाँ पर विशेषज्ञ सुधार की ज़रूरत है:</div>
        <ul style="margin:0;padding-left:10px;list-style:none;font-size:10px;color:#1F2937;">
          ${renderList(ea.treatmentNeededHi, 'उत्तम! किसी बड़े सुधार की आवश्यकता नहीं है।')}
        </ul>
      </div>
    </div>
  `);

  // Highlighted Important Advisory Note Block (Replaces DIY Remedies List)
  blocksHtml.push(`
    <div data-pdf-block="true" style="background:linear-gradient(135deg,#FAF0D7,#F3E3C3);border:2px solid #B88628;border-radius:12px;padding:14px 16px;">
      <div style="font-size:13px;font-weight:800;color:#4A0E17;margin-bottom:6px;">
        महत्वपूर्ण निर्देश (Important Advisory Note)
      </div>
      <div style="font-size:10.5px;color:#3B2410;line-height:1.5;font-weight:600;margin-bottom:6px;">
        ${escapeHtml(ADVISORY_HI)}
      </div>
      <div style="font-size:10px;color:#4A2E16;line-height:1.45;font-weight:600;padding-top:6px;border-top:1px solid #DEC07C;">
        ${escapeHtml(ADVISORY_EN)}
      </div>
    </div>
  `);

  const stage = document.createElement('div');
  stage.style.position = 'fixed';
  stage.style.left = '-9999px';
  stage.style.top = '0';
  stage.style.width = '680px'; // maps cleanly to 180mm (210mm A4 - 30mm margins)
  stage.style.background = '#FAF6F0';
  stage.style.color = '#1E1B18';
  stage.style.fontFamily = "'Noto Sans Devanagari', 'Plus Jakarta Sans', sans-serif";
  stage.style.padding = '0';
  stage.style.boxSizing = 'border-box';
  stage.innerHTML = blocksHtml.join('\n');

  document.body.appendChild(stage);

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const margin = 15;
    const contentWidthMm = 210 - margin * 2; // 180mm
    const firstPageTopY = 15;
    const nextPageTopY = 20;
    const maxBottomY = 276;

    stampPageDecorations(pdf, report.reportId, false);
    let currentY = firstPageTopY;

    const blockEls = Array.from(stage.querySelectorAll('[data-pdf-block="true"]')) as HTMLElement[];
    for (let i = 0; i < blockEls.length; i++) {
      const el = blockEls[i];
      const canvas = await html2canvas(el, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#FAF6F0'
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.94);
      const blockHeightMm = (canvas.height * contentWidthMm) / canvas.width;

      // Never slice a block across pages: move entire block to next page if it won't fit
      if (currentY + blockHeightMm > maxBottomY && currentY > nextPageTopY + 2) {
        pdf.addPage();
        stampPageDecorations(pdf, report.reportId, true);
        currentY = nextPageTopY;
      }

      // Guard if a single block is taller than full printable height
      if (blockHeightMm > maxBottomY - nextPageTopY) {
        const scaleFit = (maxBottomY - currentY) / blockHeightMm;
        const scaledW = contentWidthMm * scaleFit;
        const scaledH = maxBottomY - currentY;
        const offsetX = margin + (contentWidthMm - scaledW) / 2;
        pdf.addImage(imgData, 'JPEG', offsetX, currentY, scaledW, scaledH);
        currentY += scaledH + 3.5;
      } else {
        pdf.addImage(imgData, 'JPEG', margin, currentY, contentWidthMm, blockHeightMm);
        currentY += blockHeightMm + 3.5;
      }
    }

    stampFooterAndPageNumbers(pdf);
    pdf.save(`VastuVeda-AI-${catMeta ? catMeta.id : report.mode}-HI-${report.reportId}.pdf`);
  } finally {
    document.body.removeChild(stage);
  }
}

export async function downloadComprehensiveVastuPdf(
  report: ComprehensiveReportResult,
  lang: Language = 'en'
): Promise<void> {
  const QRCode = await import('qrcode');

  let qrDataUrl: string | null = null;
  try {
    qrDataUrl = await QRCode.toDataURL(
      `https://vedic-wisdom-coral.vercel.app/?report=${report.reportId}&score=${report.overallScore}&mode=${report.mode}`,
      { width: 140, margin: 1, color: { dark: '#4A0E17', light: '#FAF6F0' } }
    );
  } catch {
    qrDataUrl = null;
  }

  if (lang === 'hi') {
    await generateHindiPdfWithDevanagari(report, qrDataUrl);
    return;
  }

  // English Vector PDF with 15mm A4 margins, repeating headers, page numbers & zero mid-card splits
  const { default: jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2; // 180mm
  const maxBodyY = 274;

  const startNewPage = () => {
    doc.addPage();
    stampPageDecorations(doc, report.reportId, true);
    return 21;
  };

  // Page 1 decoration
  stampPageDecorations(doc, report.reportId, false);

  // Page 1 Header Banner
  doc.setFillColor(74, 14, 23);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(212, 175, 55);
  doc.rect(0, 34, pageWidth, 2, 'F');

  const catMeta = PROPERTY_CATEGORIES.find((c) => c.id === report.mode);
  const catTitle = catMeta ? catMeta.nameEn.toUpperCase() : report.mode.toUpperCase();

  doc.setTextColor(250, 246, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14.5);
  doc.text('VASTUVEDA AI — VEDIC WISDOM', margin, 12.5);

  doc.setFontSize(8.2);
  doc.setTextColor(243, 229, 171);
  doc.text(`${catTitle} VASTU & 32-PADA DIAGNOSTIC REPORT`, margin, 19.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(240, 230, 215);
  doc.text('Developed By: Vedic Wisdom  |  Official Vastu Specialist Desk', margin, 26);

  const dateStr = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(253, 224, 71);
  doc.text(`Report ID: ${report.reportId}`, pageWidth - margin, 12.5, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(250, 246, 240);
  doc.text(`Date: ${dateStr}`, pageWidth - margin, 19.5, { align: 'right' });
  doc.text('WhatsApp: +91 9039757766', pageWidth - margin, 26, { align: 'right' });

  let y = 41;

  // Prepared For Client Name Banner (if present)
  if (report.clientName) {
    doc.setFillColor(250, 240, 215);
    doc.setDrawColor(184, 134, 40);
    doc.setLineWidth(0.4);
    doc.roundedRect(margin, y, contentWidth, 10, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(74, 14, 23);
    doc.text(sanitizeAsciiPdfText(`Prepared For: ${report.clientName}`), margin + 4, y + 6.5);
    y += 13.5;
  }

  // Score Summary Box + QR Code
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(220, 210, 195);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, y, contentWidth, 35, 3, 3, 'FD');

  doc.setFillColor(74, 14, 23);
  doc.roundedRect(margin + 4, y + 4.5, 34, 26, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16.5);
  doc.text(`${report.overallScore}/100`, margin + 21, y + 17.5, { align: 'center' });
  doc.setFontSize(6.3);
  doc.setTextColor(243, 229, 171);
  doc.text('VASTU SCORE', margin + 21, y + 24, { align: 'center' });

  const textMaxWidth = qrDataUrl ? contentWidth - 78 : contentWidth - 48;
  if (qrDataUrl) {
    doc.addImage(qrDataUrl, 'PNG', pageWidth - margin - 28, y + 3.5, 24, 24);
    doc.setFontSize(5.3);
    doc.setTextColor(110, 100, 90);
    doc.text('SCAN TO VERIFY', pageWidth - margin - 16, y + 31.5, { align: 'center' });
  }

  doc.setTextColor(74, 14, 23);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(sanitizeAsciiPdfText(report.gradeEn), margin + 43, y + 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(70, 70, 70);
  const summaryLines = doc.splitTextToSize(sanitizeAsciiPdfText(report.summaryEn), textMaxWidth);
  doc.text(summaryLines, margin + 43, y + 17);

  doc.setFontSize(7);
  doc.setTextColor(120, 100, 70);
  doc.text(
    `Evaluated: ${report.totalTagged}  |  Auspicious: ${report.balancedItems.length}  |  Neutral: ${report.attentionItems.length}  |  Imbalanced: ${report.defectItems.length}`,
    margin + 43,
    y + 31
  );

  y += 40;

  // Annotated Floor Plan (with clean page-break guard)
  if (report.floorPlanImageUrl) {
    try {
      const imgProps = doc.getImageProperties(report.floorPlanImageUrl);
      const maxImgW = contentWidth - 8;
      const maxImgH = 88;
      const ratio = Math.min(maxImgW / imgProps.width, maxImgH / imgProps.height);
      const drawW = imgProps.width * ratio;
      const drawH = imgProps.height * ratio;
      const boxH = drawH + 11;

      if (y + boxH > maxBodyY) {
        y = startNewPage();
      }

      const drawX = margin + (contentWidth - drawW) / 2;
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(220, 210, 195);
      doc.roundedRect(margin, y, contentWidth, boxH, 3, 3, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(74, 14, 23);
      doc.text('ANNOTATED 16-ZONE VASTU FLOOR PLAN', margin + 4, y + 6);

      doc.addImage(report.floorPlanImageUrl, 'JPEG', drawX, y + 8.5, drawW, drawH);
      y += boxH + 4;
    } catch {
      // skip if invalid image
    }
  }

  // Dedicated Main Entrance 32-Pada Evaluation Cards
  if (report.entranceEvaluations && report.entranceEvaluations.length > 0) {
    for (const ent of report.entranceEvaluations) {
      const padas = ent.touchedPadas || [];
      if (padas.length === 0) continue;

      const firstPadaChar = doc.splitTextToSize(
        `Characteristics: ${sanitizeAsciiPdfText(padas[0].characteristicsEn)}`,
        contentWidth - 12
      );
      const firstPadaEff = doc.splitTextToSize(
        sanitizeAsciiPdfText(padas[0].effectEn),
        contentWidth - 12
      );
      const minHeadingPlusFirstHeight = 14 + 14 + firstPadaChar.length * 3.6 + firstPadaEff.length * 3.6;

      // break-after: avoid on heading
      if (y + minHeadingPlusFirstHeight > maxBodyY) {
        y = startNewPage();
      }

      doc.setFillColor(74, 14, 23);
      doc.roundedRect(margin, y, contentWidth, 9.5, 2, 2, 'F');
      doc.setTextColor(250, 246, 240);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(
        sanitizeAsciiPdfText(
          `MAIN ENTRANCE 32-PADA ANALYSIS — ${ent.nameEn} (${Math.round(ent.degrees)}° • ${padas.length} Pada${padas.length > 1 ? 's' : ''})`
        ),
        margin + 4,
        y + 6.3
      );
      y += 12;

      for (const p of padas) {
        const charLines = doc.splitTextToSize(
          `Characteristics: ${sanitizeAsciiPdfText(p.characteristicsEn)}`,
          contentWidth - 10
        );
        const effLines = doc.splitTextToSize(sanitizeAsciiPdfText(p.effectEn), contentWidth - 10);
        const cardH = 15 + charLines.length * 3.6 + effLines.length * 3.6;

        if (y + cardH > maxBodyY) {
          y = startNewPage();
        }

        doc.setFillColor(p.isBeneficial ? 236 : 254, p.isBeneficial ? 253 : 242, p.isBeneficial ? 245 : 242);
        doc.setDrawColor(p.isBeneficial ? 52 : 248, p.isBeneficial ? 211 : 113, p.isBeneficial ? 153 : 113);
        doc.setLineWidth(0.45);
        doc.roundedRect(margin, y, contentWidth, cardH, 2.5, 2.5, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(74, 46, 22);
        doc.text(
          sanitizeAsciiPdfText(`${p.code} - ${p.devtaName} (${p.quadrant} • ${p.degreeRange})`),
          margin + 4,
          y + 6
        );

        doc.setFontSize(7.5);
        doc.setTextColor(p.isBeneficial ? 6 : 185, p.isBeneficial ? 95 : 28, p.isBeneficial ? 70 : 28);
        doc.text(
          p.isBeneficial ? 'AUSPICIOUS / BENEFICIAL' : 'INAUSPICIOUS / IMBALANCED',
          pageWidth - margin - 4,
          y + 6,
          { align: 'right' }
        );

        let curY = y + 10.8;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.4);
        doc.setTextColor(55, 45, 38);
        doc.text(charLines, margin + 4, curY);
        curY += charLines.length * 3.6 + 1.5;

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(p.isBeneficial ? 6 : 153, p.isBeneficial ? 95 : 27, p.isBeneficial ? 70 : 27);
        doc.text(effLines, margin + 4, curY);

        y += cardH + 3.5;
      }
    }
  }

  // Zone-by-Zone Diagnostic Cards (No DIY Remedies List, Zero Mid-Card Splitting)
  const allItems = [...report.defectItems, ...report.attentionItems, ...report.balancedItems];
  if (allItems.length > 0) {
    if (y + 38 > maxBodyY) {
      y = startNewPage();
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(74, 14, 23);
    doc.text('ZONE-BY-ZONE PANCHTATVA DIAGNOSTICS', margin, y + 4);
    y += 7;
  }

  for (const item of allItems) {
    const isBalanced = item.status === 'balanced';
    const isNeutral = item.status === 'needs_attention';
    const statusLabel = isBalanced ? 'AUSPICIOUS' : isNeutral ? 'NEUTRAL / AVERAGE' : 'INAUSPICIOUS';

    const diagLines = doc.splitTextToSize(sanitizeAsciiPdfText(item.diagnosticEn), contentWidth - 10);
    const energyExtraHeight = item.energyReading ? 6 : 0;
    const cardHeight = 19 + energyExtraHeight + diagLines.length * 3.7;

    if (y + cardHeight > maxBodyY) {
      y = startNewPage();
    }

    doc.setFillColor(255, 255, 255);
    if (isBalanced) doc.setDrawColor(167, 243, 208);
    else if (isNeutral) doc.setDrawColor(252, 211, 77);
    else doc.setDrawColor(254, 202, 202);
    doc.roundedRect(margin, y, contentWidth, cardHeight, 2.5, 2.5, 'FD');

    if (isBalanced) doc.setTextColor(6, 95, 70);
    else if (isNeutral) doc.setTextColor(180, 83, 9);
    else doc.setTextColor(185, 28, 28);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);

    const touchedPadaNote =
      item.touchedPadas && item.touchedPadas.length > 0
        ? ` [Padas: ${item.touchedPadas.map((p) => `${p.code} ${p.devtaName}`).join(', ')}]`
        : item.padaInfo
        ? ` [Pada: ${item.padaInfo.code} - ${item.padaInfo.devtaName}]`
        : '';

    doc.text(
      sanitizeAsciiPdfText(`${item.nameEn} - ${item.directionNameEn} (${Math.round(item.degrees)}°)${touchedPadaNote}`),
      margin + 4,
      y + 5.8
    );

    doc.setFontSize(7.2);
    doc.text(statusLabel, pageWidth - margin - 4, y + 5.8, { align: 'right' });

    let curY = y + 10.8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(74, 14, 23);
    doc.text(
      sanitizeAsciiPdfText(`Panchtatva: ${item.panchtatvaConflictEn}  |  Color Harmony: ${item.colorBalancingEn}`),
      margin + 4,
      curY
    );

    if (item.energyReading) {
      const er = item.energyReading;
      curY += 4.3;
      doc.setTextColor(146, 64, 14);
      doc.text(
        sanitizeAsciiPdfText(
          `Energy Aura Scan: ${er.energyPercent}% (${er.energyState.toUpperCase()})  |  Stress: ${er.stressLevel.toUpperCase()}  |  Light: ${er.luminancePercent}%`
        ),
        margin + 4,
        curY
      );
    }

    curY += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(60, 60, 60);
    doc.text(diagLines, margin + 4, curY);

    y += cardHeight + 3.2;
  }

  // Summary Section (Balanced & Requiring Balancing — No DIY Checklist)
  const ea = report.expertAdvice;
  const balancedList = ea.wellBalancedEn.length > 0 ? ea.wellBalancedEn : ['Tag additional zones to view balanced highlights.'];
  const treatmentList = ea.treatmentNeededEn.length > 0 ? ea.treatmentNeededEn : ['Excellent! Zero priority defects detected in the tagged zones.'];

  const estSummaryH = 26 + balancedList.length * 4.5 + treatmentList.length * 4.5;
  if (y + Math.min(estSummaryH, 75) > maxBodyY) {
    y = startNewPage();
  }

  doc.setFillColor(74, 14, 23);
  doc.roundedRect(margin, y, contentWidth, 9, 2, 2, 'F');
  doc.setTextColor(250, 246, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('VASTU DIAGNOSTIC SUMMARY — VASTUVEDA AI (VEDIC WISDOM)', margin + 4, y + 6);
  y += 12;

  const renderSummarySubsection = (title: string, lines: string[], rgb: [number, number, number]) => {
    const firstWrapped = doc.splitTextToSize(`- ${sanitizeAsciiPdfText(lines[0])}`, contentWidth - 6);
    if (y + 6 + firstWrapped.length * 3.8 > maxBodyY) {
      y = startNewPage();
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(rgb[0], rgb[1], rgb[2]);
    doc.text(title, margin + 2, y);
    y += 4.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(50, 50, 50);

    for (const line of lines) {
      const wrapped = doc.splitTextToSize(`- ${sanitizeAsciiPdfText(line)}`, contentWidth - 6);
      if (y + wrapped.length * 3.8 > maxBodyY) {
        y = startNewPage();
      }
      doc.text(wrapped, margin + 4, y);
      y += wrapped.length * 3.8 + 0.8;
    }
    y += 2.5;
  };

  renderSummarySubsection('1. What is Already Well-Balanced (No Changes Needed):', balancedList, [6, 95, 70]);
  renderSummarySubsection('2. Zones & Areas Requiring Expert Balancing:', treatmentList, [185, 28, 28]);

  // Highlighted Important Advisory Note (Replaces DIY Remedies List)
  const advisoryLines = doc.splitTextToSize(ADVISORY_EN, contentWidth - 10);
  const advisoryBoxH = 14 + advisoryLines.length * 4;
  if (y + advisoryBoxH > maxBodyY) {
    y = startNewPage();
  }

  doc.setFillColor(250, 240, 215);
  doc.setDrawColor(184, 134, 40);
  doc.setLineWidth(0.6);
  doc.roundedRect(margin, y, contentWidth, advisoryBoxH, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(74, 14, 23);
  doc.text('IMPORTANT ADVISORY NOTE (ENERGIZED SAMAGRI & CONSULTATION)', margin + 4, y + 6.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(59, 36, 16);
  doc.text(advisoryLines, margin + 4, y + 12);

  stampFooterAndPageNumbers(doc);
  doc.save(`VastuVeda-AI-${catMeta ? catMeta.id : report.mode}-EN-${report.reportId}.pdf`);
}
