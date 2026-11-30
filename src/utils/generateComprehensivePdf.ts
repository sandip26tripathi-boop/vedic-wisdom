import { ComprehensiveReportResult, PROPERTY_CATEGORIES } from '../data/comprehensiveVastuEngine';
import { Language } from '../types';

export async function downloadComprehensiveVastuPdf(
  report: ComprehensiveReportResult,
  lang: Language = 'en'
): Promise<void> {
  const isHi = lang === 'hi';
  const { default: jsPDF } = await import('jspdf');
  const QRCode = await import('qrcode');

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  const paintPageBg = () => {
    doc.setFillColor(250, 246, 240);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
  };

  paintPageBg();

  // Generate Verification QR Code
  let qrDataUrl: string | null = null;
  try {
    qrDataUrl = await QRCode.toDataURL(
      `https://www.vedicwisdom.world/?report=${report.reportId}&score=${report.overallScore}&mode=${report.mode}`,
      { width: 120, margin: 1, color: { dark: '#4A0E17', light: '#FAF6F0' } }
    );
  } catch {
    qrDataUrl = null;
  }

  // Header Banner: Deep Maroon (#4A0E17)
  doc.setFillColor(74, 14, 23);
  doc.rect(0, 0, pageWidth, 35, 'F');

  // Sacred Gold Accent Bar
  doc.setFillColor(212, 175, 55);
  doc.rect(0, 35, pageWidth, 2, 'F');

  const catMeta = PROPERTY_CATEGORIES.find((c) => c.id === report.mode);
  const catTitle = catMeta ? catMeta.nameEn.toUpperCase() : report.mode.toUpperCase();

  // Brand Name
  doc.setTextColor(250, 246, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('VEDIC WISDOM — AI VASTU PRO', margin, 13);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(243, 229, 171);
  doc.text(`${catTitle} VASTU DIAGNOSTIC & ELEMENT BALANCING REPORT`, margin, 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(240, 230, 215);
  doc.text('Developed by Sandeep K. Tripathi — Astro-Vastu Researcher & Business Consultant', margin, 26);

  // Top Right Meta Info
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

  // Score Badge
  doc.setFillColor(74, 14, 23);
  doc.roundedRect(margin + 4, y + 5, 36, 26, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(`${report.overallScore}/100`, margin + 22, y + 18, { align: 'center' });
  doc.setFontSize(6.5);
  doc.setTextColor(243, 229, 171);
  doc.text('VASTU SCORE', margin + 22, y + 25, { align: 'center' });

  // QR Code on right side of summary box
  const textMaxWidth = qrDataUrl ? contentWidth - 82 : contentWidth - 52;
  if (qrDataUrl) {
    doc.addImage(qrDataUrl, 'PNG', pageWidth - margin - 29, y + 4, 25, 25);
    doc.setFontSize(5.5);
    doc.setTextColor(110, 100, 90);
    doc.text('SCAN TO VERIFY', pageWidth - margin - 16.5, y + 32.5, { align: 'center' });
  }

  // Summary Text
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

  // Render All Evaluated Items
  const allItems = [...report.balancedItems, ...report.attentionItems, ...report.defectItems];

  for (const item of allItems) {
    const isBalanced = item.status === 'balanced';
    const isNeutral = item.status === 'needs_attention';
    const statusLabel = isBalanced
      ? 'AUSPICIOUS (Shubh)'
      : isNeutral
      ? 'NEUTRAL (Samanya)'
      : 'INAUSPICIOUS (Ashubh)';

    const remedies = item.remediesEn;
    const diagLines = doc.splitTextToSize(item.diagnosticEn, contentWidth - 10);
    const energyExtraHeight = item.energyReading ? 10 : 0;
    const cardHeight = 25 + energyExtraHeight + diagLines.length * 3.8 + remedies.length * 4.2;

    if (y + cardHeight > 270) {
      doc.addPage();
      paintPageBg();
      y = 16;
    }

    doc.setFillColor(255, 255, 255);
    if (isBalanced) {
      doc.setDrawColor(167, 243, 208);
    } else if (isNeutral) {
      doc.setDrawColor(252, 211, 77);
    } else {
      doc.setDrawColor(254, 202, 202);
    }
    doc.roundedRect(margin, y, contentWidth, cardHeight, 2.5, 2.5, 'FD');

    if (isBalanced) {
      doc.setTextColor(6, 95, 70);
    } else if (isNeutral) {
      doc.setTextColor(180, 83, 9);
    } else {
      doc.setTextColor(185, 28, 28);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);

    const padaNote = item.padaInfo ? ` [Pada: ${item.padaInfo.code} - ${item.padaInfo.devtaName}]` : '';
    doc.text(
      `${item.nameEn} — ${item.directionNameEn} (${Math.round(item.degrees)}°)${padaNote}`,
      margin + 4,
      y + 6
    );

    doc.setFontSize(7.5);
    doc.text(statusLabel, pageWidth - margin - 4, y + 6, { align: 'right' });

    let curY = y + 11.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(74, 14, 23);
    doc.text(`Panchtatva: ${item.panchtatvaConflictEn}  |  Color: ${item.colorBalancingEn}`, margin + 4, curY);
    curY += 4.2;
    doc.text(`Metal Strip Remedy: ${item.metalStripEn}`, margin + 4, curY);

    if (item.energyReading) {
      const er = item.energyReading;
      curY += 4.4;
      doc.setTextColor(146, 64, 14);
      doc.text(
        `Energy Aura Scan: ${er.energyPercent}% (${er.energyState.toUpperCase()})  |  Stress: ${er.stressLevel.toUpperCase()}  |  Light: ${er.luminancePercent}%  |  Aura: ${er.dominantColorEn}`,
        margin + 4,
        curY
      );
      if (er.auraRemedyEn) {
        curY += 4;
        doc.setFont('helvetica', 'normal');
        doc.text(`Aura Tip: ${er.auraRemedyEn}`, margin + 4, curY);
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

  // =========================================================================
  // FINAL MANDATORY SECTION: EXPERT ADVICE & TREATMENT SUMMARY
  // =========================================================================
  const ea = report.expertAdvice;
  const estHeight =
    28 +
    Math.max(1, ea.wellBalancedEn.length) * 4.5 +
    Math.max(1, ea.treatmentNeededEn.length) * 4.5 +
    Math.max(1, ea.materialsChecklistEn.length) * 4.5;

  if (y + Math.min(estHeight, 95) > 268) {
    doc.addPage();
    paintPageBg();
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
      doc.addPage();
      paintPageBg();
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

    const listToPrint = lines.length > 0 ? lines : [emptyMsg];
    for (const line of listToPrint) {
      const wrapped = doc.splitTextToSize(`• ${line}`, contentWidth - 6);
      if (y + wrapped.length * 3.8 > 272) {
        doc.addPage();
        paintPageBg();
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
    'Tag additional positive rooms to view balanced highlights.',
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

  // --- FOOTER ON FINAL PAGE ---
  const footerY = 278;
  doc.setFillColor(74, 14, 23);
  doc.rect(0, footerY, pageWidth, 19, 'F');
  doc.setTextColor(250, 246, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(
    'Developed by Sandeep K. Tripathi — Astro-Vastu Researcher & Business Consultant',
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
    isHi
      ? 'Statutory Disclaimer: Traditional cultural knowledge system; not scientifically proven or architectural/legal advice.'
      : 'Statutory Disclaimer: Traditional cultural knowledge system; not scientifically proven. Does not substitute for licensed civil engineering or architectural advice.',
    pageWidth / 2,
    footerY + 14.5,
    { align: 'center' }
  );

  doc.save(`Vedic-Wisdom-${catMeta ? catMeta.id : report.mode}-Vastu-${report.reportId}.pdf`);
}
