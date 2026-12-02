import {
  ComprehensiveReportResult,
  PROPERTY_CATEGORIES,
  sanitizeReportText
} from '../data/comprehensiveVastuEngine';
import { Language } from '../types';

function sanitizeAsciiPdfText(text: string): string {
  return sanitizeReportText(text)
    .replace(/[\u0900-\u097F]/g, '') // Strip any stray Devanagari bytes from English vector PDF
    .replace(/[^\x20-\x7E\u00A0-\u00FF]/g, ' ') // Keep only safe printable ASCII + Latin-1 (°)
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function stampDiagonalWatermarkOnPdfPage(doc: any): void {
  doc.saveGraphicsState();
  try {
    const GState = (doc as any).GState;
    if (GState) {
      doc.setGState(new GState({ opacity: 0.06 }));
    }
  } catch {
    // fallback if GState unavailable
  }
  doc.setTextColor(180, 130, 70);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);

  // Generous non-overlapping grid at 30deg inside 210x297mm A4
  const cols = [16, 120];
  const rows = [55, 130, 205, 275];
  for (const r of rows) {
    for (const c of cols) {
      doc.text('VEDIC WISDOM - www.vedicwisdom.world', c, r, { angle: 30 });
    }
  }
  doc.restoreGraphicsState();

  // Stamp per-page Legal & Compliance Footer (Cookie Policy, Privacy, Terms & Traditional Knowledge Disclaimer)
  doc.saveGraphicsState();
  doc.setFillColor(244, 237, 226);
  doc.rect(0, 281, 210, 16, 'F');
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.3);
  doc.line(0, 281, 210, 281);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.2);
  doc.setTextColor(74, 14, 23);
  doc.text(
    'Vedic Wisdom (www.vedicwisdom.world)  |  Cookie Policy • Privacy Policy (DPDP/GDPR) • Terms of Service  |  +91 9039757766  |  ask.sandeepktripathi@gmail.com',
    105,
    285.5,
    { align: 'center' }
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5.7);
  doc.setTextColor(60, 50, 45);
  doc.text(
    'Traditional Knowledge Disclaimer: Vastu Shastra is a traditional cultural knowledge system; not scientifically proven or a substitute for architectural, structural, medical, or legal advice.',
    105,
    289.5,
    { align: 'center' }
  );
  doc.text(
    'Office: 121, Maple Heights, Hoshangabad Road, Bhopal, Madhya Pradesh, India',
    105,
    293.5,
    { align: 'center' }
  );
  doc.restoreGraphicsState();
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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

  const allItems = [...report.balancedItems, ...report.attentionItems, ...report.defectItems];

  const itemsHtml = allItems
    .map((item) => {
      const isBalanced = item.status === 'balanced';
      const isNeutral = item.status === 'needs_attention';
      const borderColor = isBalanced ? '#A7F3D0' : isNeutral ? '#FCD34D' : '#FECACA';
      const statusColor = isBalanced ? '#065F46' : isNeutral ? '#B45309' : '#B91C1C';
      const statusBg = isBalanced ? '#D1FAE5' : isNeutral ? '#FEF3C7' : '#FEE2E2';
      const statusLabel = isBalanced ? 'शुभ (अनुकूल)' : isNeutral ? 'सामान्य' : 'अशुभ (दोषपूर्ण)';
      const padaNote = item.padaInfo ? ` • पद ${item.padaInfo.code} (${item.padaInfo.devtaName})` : '';

      const energyHtml = item.energyReading
        ? `<div style="margin-top:6px;padding:6px 8px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:6px;font-size:10.5px;color:#78350F;">
            <strong>लाइव ऊर्जा एवं आभा स्कैन:</strong> ${item.energyReading.energyPercent}% |
            <strong>तनाव:</strong> ${item.energyReading.stressLevel === 'low' ? 'निम्न' : item.energyReading.stressLevel === 'moderate' ? 'मध्यम' : 'उच्च'} |
            <strong>रोशनी:</strong> ${item.energyReading.luminancePercent}% |
            <strong>आभा:</strong> ${escapeHtml(item.energyReading.dominantColorHi)}
            ${item.energyReading.auraRemedyHi ? `<div style="margin-top:2px;"><strong>उपाय:</strong> ${escapeHtml(item.energyReading.auraRemedyHi)}</div>` : ''}
          </div>`
        : '';

      const articleHtml = item.curatedArticleNameHi
        ? `<div style="margin-top:6px;padding:6px 8px;background:#FAF6F0;border:1px solid #D4AF37;border-radius:6px;font-size:10.5px;color:#4A0E17;">
            <strong>अनुशंसित सिद्ध वास्तु सामग्री / मूर्ति / पेंटिंग:</strong> ${escapeHtml(item.curatedArticleNameHi)}
            <div style="margin-top:2px;color:#374151;">${escapeHtml(item.curatedArticleTipHi || '')}</div>
            <div style="margin-top:2px;font-weight:700;color:#065F46;">विशेषज्ञ से मँगवाएं (WhatsApp): +91 9039757766</div>
          </div>`
        : '';

      const remediesHtml = item.remediesHi
        .map((r) => `<li style="margin-bottom:2px;">✓ ${escapeHtml(sanitizeReportText(r))}</li>`)
        .join('');

      return `
        <div style="background:#FFFFFF;border:1.5px solid ${borderColor};border-radius:10px;padding:12px 14px;margin-bottom:10px;page-break-inside:avoid;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
            <div>
              <div style="font-size:13px;font-weight:700;color:#1E1B18;">${escapeHtml(item.nameHi)}</div>
              <div style="font-size:11px;font-weight:600;color:#8B4513;">${escapeHtml(item.directionNameHi)} • ${Math.round(item.degrees)}°${escapeHtml(padaNote)}</div>
            </div>
            <span style="background:${statusBg};color:${statusColor};padding:3px 10px;border-radius:999px;font-size:10.5px;font-weight:700;">${statusLabel}</span>
          </div>
          <div style="font-size:11px;color:#374151;line-height:1.45;margin-bottom:6px;">${escapeHtml(item.diagnosticHi)}</div>
          <div style="font-size:10.5px;color:#4A0E17;font-weight:600;background:#FAF6F0;padding:6px 8px;border-radius:6px;margin-bottom:6px;">
            <div>पंचतत्व: ${escapeHtml(item.panchtatvaConflictHi)} | रंग संतुलन: ${escapeHtml(item.colorBalancingHi)}</div>
            <div style="margin-top:2px;">धातु पट्टी उपाय: ${escapeHtml(item.metalStripHi)}</div>
          </div>
          ${energyHtml}
          ${articleHtml}
          <div style="font-size:10.5px;font-weight:700;color:#4A0E17;margin-top:6px;margin-bottom:3px;">${isBalanced ? 'शुभता बनाए रखने के सुझाव:' : 'सरल बिना-तोड़फोड़ उपाय:'}</div>
          <ul style="margin:0;padding-left:12px;list-style:none;font-size:10.5px;color:#374151;">${remediesHtml}</ul>
        </div>
      `;
    })
    .join('');

  const ea = report.expertAdvice;
  const renderList = (arr: string[], emptyMsg: string) =>
    arr.length > 0
      ? arr.map((l) => `<li style="margin-bottom:3px;">• ${escapeHtml(sanitizeReportText(l))}</li>`).join('')
      : `<li>${escapeHtml(emptyMsg)}</li>`;

  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = '-9999px';
  container.style.top = '0';
  container.style.width = '794px';
  container.style.background = '#FAF6F0';
  container.style.color = '#1E1B18';
  container.style.fontFamily = "'Noto Sans Devanagari', 'Plus Jakarta Sans', sans-serif";
  container.style.padding = '0';
  container.style.boxSizing = 'border-box';

  container.innerHTML = `
    <div style="background:#4A0E17;color:#FAF6F0;padding:20px 26px;border-bottom:4px solid #D4AF37;display:flex;justify-content:space-between;align-items:center;">
      <div>
        <div style="font-size:20px;font-weight:800;letter-spacing:0.5px;">वैदिक विजडम — AI वास्तु प्रो</div>
        <div style="font-size:12px;color:#F3E5AB;font-weight:700;margin-top:3px;">${escapeHtml(catTitleHi)} • पंचतत्व निदान एवं बिना-तोड़फोड़ उपाय रिपोर्ट</div>
        <div style="font-size:10.5px;color:#F5EBE0;margin-top:2px;">विकासकर्ता: संदीप के. त्रिपाठी — वास्तु एवं ज्योतिष शोधकर्ता तथा ऐप डेवलपर</div>
      </div>
      <div style="text-align:right;font-size:11px;">
        <div style="color:#D4AF37;font-weight:700;">रिपोर्ट आईडी: ${escapeHtml(report.reportId)}</div>
        <div style="margin-top:2px;">दिनांक: ${escapeHtml(dateStr)}</div>
        <div style="margin-top:2px;">WhatsApp: +91 9039757766</div>
      </div>
    </div>

    <div style="padding:18px 26px;">
      <div style="background:#FFFFFF;border:1.5px solid #DED2C3;border-radius:12px;padding:14px;display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:16px;">
        <div style="background:#4A0E17;color:#FFFFFF;border-radius:10px;padding:12px 18px;text-align:center;min-width:96px;">
          <div style="font-size:24px;font-weight:800;color:#FDE047;">${report.overallScore}/100</div>
          <div style="font-size:9.5px;color:#F3E5AB;font-weight:700;">वास्तु स्कोर</div>
        </div>
        <div style="flex:1;">
          <div style="font-size:15px;font-weight:800;color:#4A0E17;">${escapeHtml(report.gradeHi)}</div>
          <div style="font-size:11px;color:#4B5563;margin-top:4px;line-height:1.45;">${escapeHtml(report.summaryHi)}</div>
          <div style="font-size:10.5px;color:#8B4513;font-weight:700;margin-top:6px;">
            कुल जांचे गए स्थान: ${report.totalTagged} | शुभ: ${report.balancedItems.length} | सामान्य: ${report.attentionItems.length} | अशुभ: ${report.defectItems.length}
          </div>
        </div>
        ${
          qrDataUrl
            ? `<div style="text-align:center;background:#FFF;padding:4px;border:1px solid #E5E7EB;border-radius:8px;">
                <img src="${qrDataUrl}" style="width:68px;height:68px;display:block;" />
                <div style="font-size:8px;font-weight:700;color:#4A0E17;margin-top:2px;">सत्यापन हेतु स्कैन करें</div>
               </div>`
            : ''
        }
      </div>

      ${
        report.floorPlanImageUrl
          ? `<div style="background:#FFFFFF;border:1.5px solid #DED2C3;border-radius:12px;padding:10px;margin-bottom:14px;text-align:center;">
              <div style="font-size:12px;font-weight:800;color:#4A0E17;margin-bottom:6px;">16-ज़ोन वास्तु चक्र एवं पिन किया गया फ्लोर प्लान</div>
              <img src="${report.floorPlanImageUrl}" style="max-width:100%;max-height:360px;object-fit:contain;border-radius:8px;border:1px solid #E5E7EB;" />
            </div>`
          : ''
      }

      ${itemsHtml}

      <div style="background:#FFFFFF;border:2px solid #4A0E17;border-radius:12px;padding:16px;margin-top:14px;">
        <div style="font-size:15px;font-weight:800;color:#4A0E17;border-bottom:1px solid #E5E7EB;padding-bottom:8px;margin-bottom:10px;">
          विशेषज्ञ सलाह एवं उपचार सारांश — संदीप के. त्रिपाठी
        </div>

        <div style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:8px;padding:10px;margin-bottom:8px;">
          <div style="font-size:11.5px;font-weight:800;color:#065F46;margin-bottom:4px;">1. आपके घर/प्रॉपर्टी में क्या-क्या संतुलित है (कोई बदलाव आवश्यक नहीं):</div>
          <ul style="margin:0;padding-left:10px;list-style:none;font-size:10.5px;color:#1F2937;">
            ${renderList(ea.wellBalancedHi, 'अधिक शुभ स्थान देखने के लिए अन्य कमरे भी जोड़ें।')}
          </ul>
        </div>

        <div style="background:#FEF2F2;border:1px solid #FECACA;border-radius:8px;padding:10px;margin-bottom:8px;">
          <div style="font-size:11.5px;font-weight:800;color:#991B1B;margin-bottom:4px;">2. कहाँ-कहाँ पर ट्रीटमेंट की ज़रूरत है:</div>
          <ul style="margin:0;padding-left:10px;list-style:none;font-size:10.5px;color:#1F2937;">
            ${renderList(ea.treatmentNeededHi, 'उत्तम! किसी बड़े उपचार की आवश्यकता नहीं है।')}
          </ul>
        </div>

        <div style="background:#FAF6F0;border:1px solid #D4AF37;border-radius:8px;padding:10px;">
          <div style="font-size:11.5px;font-weight:800;color:#4A0E17;margin-bottom:4px;">3. ट्रीटमेंट के लिए किन-किन चीज़ों की ज़रूरत है (चेकलिस्ट):</div>
          <ul style="margin:0;padding-left:10px;list-style:none;font-size:10.5px;color:#1F2937;">
            ${renderList(ea.materialsChecklistHi, 'कोई अतिरिक्त सामग्री आवश्यक नहीं है।')}
          </ul>
        </div>
      </div>

      <div style="background:#4A0E17;color:#FAF6F0;border-radius:10px;padding:12px;text-align:center;margin-top:14px;font-size:9.5px;">
        <div style="font-weight:700;font-size:10.5px;">हस्ताक्षर: संदीप के. त्रिपाठी — वास्तु एवं ज्योतिष शोधकर्ता तथा ऐप डेवलपर</div>
        <div style="color:#F3E5AB;margin-top:3px;">कार्यालय: 121, मेपल हाइट्स, होशंगाबाद रोड, भोपाल (म.प्र.) | WhatsApp: +91 9039757766 | ईमेल: ask.sandeepktripathi@gmail.com</div>
        <div style="color:#E5E7EB;margin-top:3px;">अस्वीकरण: वास्तु शास्त्र एक पारंपरिक भारतीय ज्ञान प्रणाली है, यह वैज्ञानिक रूप से सिद्ध नहीं है और न ही चिकित्सा, कानूनी या सिविल इंजीनियरिंग सलाह का विकल्प है।</div>
      </div>
    </div>
  `;

  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#FAF6F0'
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.94);
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = 210;
    const pageHeight = 297;
    const imgWidth = pageWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
    stampDiagonalWatermarkOnPdfPage(pdf);
    heightLeft -= pageHeight;

    while (heightLeft > 2) {
      position -= pageHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
      stampDiagonalWatermarkOnPdfPage(pdf);
      heightLeft -= pageHeight;
    }

    pdf.save(`Vedic-Wisdom-${catMeta ? catMeta.id : report.mode}-Vastu-HI-${report.reportId}.pdf`);
  } finally {
    document.body.removeChild(container);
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
      `https://www.vedicwisdom.world/?report=${report.reportId}&score=${report.overallScore}&mode=${report.mode}`,
      { width: 140, margin: 1, color: { dark: '#4A0E17', light: '#FAF6F0' } }
    );
  } catch {
    qrDataUrl = null;
  }

  // Strict 100% Hindi Devanagari PDF via Noto Sans Devanagari + per-page diagonal watermark
  if (lang === 'hi') {
    await generateHindiPdfWithDevanagari(report, qrDataUrl);
    return;
  }

  // Strict 100% English Vector PDF + per-page diagonal watermark
  const { default: jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  const startNewPage = () => {
    doc.addPage();
    doc.setFillColor(250, 246, 240);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    stampDiagonalWatermarkOnPdfPage(doc);
  };

  // First page background + watermark
  doc.setFillColor(250, 246, 240);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');
  stampDiagonalWatermarkOnPdfPage(doc);

  // Header Banner: Deep Maroon (#4A0E17)
  doc.setFillColor(74, 14, 23);
  doc.rect(0, 0, pageWidth, 35, 'F');

  // Sacred Gold Accent Bar
  doc.setFillColor(212, 175, 55);
  doc.rect(0, 35, pageWidth, 2, 'F');

  const catMeta = PROPERTY_CATEGORIES.find((c) => c.id === report.mode);
  const catTitle = catMeta ? catMeta.nameEn.toUpperCase() : report.mode.toUpperCase();

  doc.setTextColor(250, 246, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('VEDIC WISDOM — AI VASTU PRO', margin, 13);

  doc.setFontSize(8.5);
  doc.setTextColor(243, 229, 171);
  doc.text(`${catTitle} VASTU DIAGNOSTIC & ELEMENT BALANCING REPORT`, margin, 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(240, 230, 215);
  doc.text('Founder & Researcher: Sandeep K. Tripathi — Vastu & Astrology Researcher & App Developer', margin, 26);

  const dateStr = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  doc.setFontSize(8);
  doc.setTextColor(212, 175, 55);
  doc.text(`Report ID: ${report.reportId}`, pageWidth - margin, 13, { align: 'right' });
  doc.setTextColor(250, 246, 240);
  doc.text(`Date: ${dateStr}`, pageWidth - margin, 20, { align: 'right' });
  doc.text('WhatsApp: +91 9039757766', pageWidth - margin, 26, { align: 'right' });

  let y = 43;

  // Top Score Summary Box + QR Code
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(220, 210, 195);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, y, contentWidth, 36, 3, 3, 'FD');

  doc.setFillColor(74, 14, 23);
  doc.roundedRect(margin + 4, y + 5, 36, 26, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(`${report.overallScore}/100`, margin + 22, y + 18, { align: 'center' });
  doc.setFontSize(6.5);
  doc.setTextColor(243, 229, 171);
  doc.text('VASTU SCORE', margin + 22, y + 25, { align: 'center' });

  const textMaxWidth = qrDataUrl ? contentWidth - 82 : contentWidth - 52;
  if (qrDataUrl) {
    doc.addImage(qrDataUrl, 'PNG', pageWidth - margin - 29, y + 4, 25, 25);
    doc.setFontSize(5.5);
    doc.setTextColor(110, 100, 90);
    doc.text('SCAN TO VERIFY', pageWidth - margin - 16.5, y + 32.5, { align: 'center' });
  }

  doc.setTextColor(74, 14, 23);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text(report.gradeEn, margin + 45, y + 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(70, 70, 70);
  const summaryLines = doc.splitTextToSize(report.summaryEn, textMaxWidth);
  doc.text(summaryLines, margin + 45, y + 18);

  doc.setFontSize(7.2);
  doc.setTextColor(120, 100, 70);
  doc.text(
    `Evaluated: ${report.totalTagged}  |  Auspicious: ${report.balancedItems.length}  |  Neutral: ${report.attentionItems.length}  |  Inauspicious: ${report.defectItems.length}`,
    margin + 45,
    y + 32
  );

  y += 43;

  if (report.floorPlanImageUrl) {
    try {
      const imgProps = doc.getImageProperties(report.floorPlanImageUrl);
      const maxImgW = contentWidth;
      const maxImgH = 92;
      const ratio = Math.min(maxImgW / imgProps.width, maxImgH / imgProps.height);
      const drawW = imgProps.width * ratio;
      const drawH = imgProps.height * ratio;
      const drawX = margin + (contentWidth - drawW) / 2;

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(220, 210, 195);
      doc.roundedRect(margin, y, contentWidth, drawH + 10, 3, 3, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(74, 14, 23);
      doc.text('ANNOTATED 16-ZONE VASTU FLOOR PLAN', margin + 4, y + 5.5);

      doc.addImage(report.floorPlanImageUrl, 'JPEG', drawX, y + 7.5, drawW, drawH);
      y += drawH + 14;
    } catch {
      // skip if invalid image
    }
  }

  const allItems = [...report.balancedItems, ...report.attentionItems, ...report.defectItems];

  for (const item of allItems) {
    const isBalanced = item.status === 'balanced';
    const isNeutral = item.status === 'needs_attention';
    const statusLabel = isBalanced ? 'AUSPICIOUS' : isNeutral ? 'NEUTRAL / AVERAGE' : 'INAUSPICIOUS';

    const remedies = item.remediesEn.map(sanitizeReportText);
    const diagLines = doc.splitTextToSize(item.diagnosticEn, contentWidth - 10);
    const energyExtraHeight = item.energyReading ? 10 : 0;
    const articleExtraHeight = item.curatedArticleNameEn ? 9 : 0;
    const cardHeight = 25 + energyExtraHeight + articleExtraHeight + diagLines.length * 3.8 + remedies.length * 4.2;

    if (y + cardHeight > 270) {
      startNewPage();
      y = 16;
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
    doc.setFontSize(9);

    const padaNote = item.padaInfo ? ` [Pada: ${item.padaInfo.code} - ${item.padaInfo.devtaName}]` : '';
    doc.text(
      sanitizeAsciiPdfText(`${item.nameEn} - ${item.directionNameEn} (${Math.round(item.degrees)}°)${padaNote}`),
      margin + 4,
      y + 6
    );

    doc.setFontSize(7.5);
    doc.text(statusLabel, pageWidth - margin - 4, y + 6, { align: 'right' });

    let curY = y + 11.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(74, 14, 23);
    doc.text(
      sanitizeAsciiPdfText(`Panchtatva: ${item.panchtatvaConflictEn}  |  Color: ${item.colorBalancingEn}`),
      margin + 4,
      curY
    );
    curY += 4.2;
    doc.text(sanitizeAsciiPdfText(`Metal Strip Remedy: ${item.metalStripEn}`), margin + 4, curY);

    if (item.curatedArticleNameEn) {
      curY += 4.4;
      doc.setTextColor(6, 95, 70);
      doc.text(
        sanitizeAsciiPdfText(`Recommended Vastu Article: ${item.curatedArticleNameEn} (Order WhatsApp: +91 9039757766)`),
        margin + 4,
        curY
      );
      curY += 3.8;
    }

    if (item.energyReading) {
      const er = item.energyReading;
      curY += 4.4;
      doc.setTextColor(146, 64, 14);
      doc.text(
        sanitizeAsciiPdfText(
          `Energy Aura Scan: ${er.energyPercent}% (${er.energyState.toUpperCase()})  |  Stress: ${er.stressLevel.toUpperCase()}  |  Light: ${er.luminancePercent}%  |  Aura: ${er.dominantColorEn}`
        ),
        margin + 4,
        curY
      );
      if (er.auraRemedyEn) {
        curY += 4;
        doc.setFont('helvetica', 'normal');
        doc.text(sanitizeAsciiPdfText(`Aura Tip: ${er.auraRemedyEn}`), margin + 4, curY);
      }
    }

    curY += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(65, 65, 65);
    doc.text(diagLines, margin + 4, curY);
    curY += diagLines.length * 3.8 + 1.5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(74, 14, 23);
    doc.text(isBalanced ? 'Best Practices:' : 'Zero-Demolition Steps:', margin + 4, curY);
    curY += 3.8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(50, 50, 50);
    for (const rem of remedies) {
      const remLines = doc.splitTextToSize(`• ${rem}`, contentWidth - 10);
      doc.text(remLines, margin + 6, curY);
      curY += remLines.length * 3.8;
    }

    y += cardHeight + 3.5;
  }

  // FINAL MANDATORY SECTION: EXPERT ADVICE & TREATMENT SUMMARY
  const ea = report.expertAdvice;
  const estHeight =
    28 +
    Math.max(1, ea.wellBalancedEn.length) * 4.5 +
    Math.max(1, ea.treatmentNeededEn.length) * 4.5 +
    Math.max(1, ea.materialsChecklistEn.length) * 4.5;

  if (y + Math.min(estHeight, 95) > 268) {
    startNewPage();
    y = 16;
  }

  doc.setFillColor(74, 14, 23);
  doc.roundedRect(margin, y, contentWidth, 9, 2, 2, 'F');
  doc.setTextColor(250, 246, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('EXPERT ADVICE & TREATMENT SUMMARY — SANDEEP K. TRIPATHI', margin + 4, y + 6);
  y += 12;

  const renderExpertSubsection = (title: string, lines: string[], emptyMsg: string, rgb: [number, number, number]) => {
    if (y > 260) {
      startNewPage();
      y = 16;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(rgb[0], rgb[1], rgb[2]);
    doc.text(title, margin + 2, y);
    y += 4.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(50, 50, 50);

    const listToPrint = lines.length > 0 ? lines.map(sanitizeAsciiPdfText) : [emptyMsg];
    for (const line of listToPrint) {
      const wrapped = doc.splitTextToSize(`- ${line}`, contentWidth - 6);
      if (y + wrapped.length * 3.8 > 272) {
        startNewPage();
        y = 16;
      }
      doc.text(wrapped, margin + 4, y);
      y += wrapped.length * 3.8 + 0.8;
    }
    y += 2.5;
  };

  renderExpertSubsection(
    '1. What is Already Well-Balanced (No Changes Needed):',
    ea.wellBalancedEn,
    'Tag additional positive zones to view balanced highlights.',
    [6, 95, 70]
  );

  renderExpertSubsection(
    '2. Exact Zones & Items Requiring Treatment:',
    ea.treatmentNeededEn,
    'Excellent! Zero priority defects detected in the tagged zones.',
    [185, 28, 28]
  );

  renderExpertSubsection(
    '3. Required Materials & Action Checklist (Zero-Demolition Kit):',
    ea.materialsChecklistEn,
    'No special remedial materials required.',
    [74, 14, 23]
  );

  // Re-stamp watermark lightly on final page to ensure full coverage
  const footerY = 278;
  doc.setFillColor(74, 14, 23);
  doc.rect(0, footerY, pageWidth, 19, 'F');
  doc.setTextColor(250, 246, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(
    'Founder & Researcher: Sandeep K. Tripathi — Vastu & Astrology Researcher & App Developer',
    pageWidth / 2,
    footerY + 5.5,
    { align: 'center' }
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(243, 229, 171);
  doc.text(
    'Office: 121, Maple Heights, Hoshangabad Road, Bhopal, MP, India  |  WhatsApp: +91 9039757766  |  Email: ask.sandeepktripathi@gmail.com',
    pageWidth / 2,
    footerY + 10.5,
    { align: 'center' }
  );
  doc.text(
    'Statutory Disclaimer: Traditional cultural knowledge system; not scientifically proven. Does not substitute for licensed civil engineering or architectural advice.',
    pageWidth / 2,
    footerY + 14.5,
    { align: 'center' }
  );

  doc.save(`Vedic-Wisdom-${catMeta ? catMeta.id : report.mode}-Vastu-EN-${report.reportId}.pdf`);
}
