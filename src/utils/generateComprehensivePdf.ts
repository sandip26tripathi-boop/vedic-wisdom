import { ComprehensiveReportResult } from '../data/comprehensiveVastuEngine';
import { Language } from '../types';

export async function downloadComprehensiveVastuPdf(
  report: ComprehensiveReportResult,
  lang: Language = 'en'
): Promise<void> {
  const isHi = lang === 'hi';
  const { default: jsPDF } = await import('jspdf');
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

  // Header Banner: Deep Maroon (#4A0E17)
  doc.setFillColor(74, 14, 23);
  doc.rect(0, 0, pageWidth, 34, 'F');

  // Sacred Gold Accent Bar
  doc.setFillColor(212, 175, 55);
  doc.rect(0, 34, pageWidth, 2, 'F');

  // Brand Name
  doc.setTextColor(250, 246, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('VEDIC WISDOM — AI VASTU PRO', margin, 13);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(243, 229, 171);
  const modeTitle =
    report.mode === 'office'
      ? 'OFFICE & COMMERCIAL VASTU DIAGNOSTIC & ELEMENT BALANCING REPORT'
      : 'HOME VASTU DIAGNOSTIC & ZERO-DEMOLITION REMEDIAL REPORT';
  doc.text(modeTitle, margin, 20);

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

  let y = 42;

  // Top Score Summary Box
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(220, 210, 195);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, y, contentWidth, 36, 3, 3, 'FD');

  // Score Badge
  doc.setFillColor(74, 14, 23);
  doc.roundedRect(margin + 4, y + 5, 38, 26, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(`${report.overallScore}/100`, margin + 23, y + 18, { align: 'center' });
  doc.setFontSize(7);
  doc.setTextColor(243, 229, 171);
  doc.text(report.mode === 'office' ? 'OFFICE SCORE' : 'HOME SCORE', margin + 23, y + 25, { align: 'center' });

  // Summary Text (use English for crisp jsPDF vector font compatibility)
  doc.setTextColor(74, 14, 23);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(report.gradeEn, margin + 48, y + 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(70, 70, 70);
  const summaryLines = doc.splitTextToSize(report.summaryEn, contentWidth - 52);
  doc.text(summaryLines, margin + 48, y + 18);

  doc.setFontSize(7.5);
  doc.setTextColor(120, 100, 70);
  doc.text(
    `Evaluated: ${report.totalTagged} Zones  |  Auspicious: ${report.balancedItems.length}  |  Neutral: ${report.attentionItems.length}  |  Inauspicious: ${report.defectItems.length}`,
    margin + 48,
    y + 32
  );

  y += 43;

  // Helper to render any item card
  const allItems = [
    ...report.balancedItems,
    ...report.attentionItems,
    ...report.defectItems
  ];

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
    const cardHeight = 25 + diagLines.length * 3.8 + remedies.length * 4.2;

    if (y + cardHeight > 270) {
      doc.addPage();
      paintPageBg();
      y = 16;
    }

    // Card Background & Border
    doc.setFillColor(255, 255, 255);
    if (isBalanced) {
      doc.setDrawColor(167, 243, 208);
    } else if (isNeutral) {
      doc.setDrawColor(252, 211, 77);
    } else {
      doc.setDrawColor(254, 202, 202);
    }
    doc.roundedRect(margin, y, contentWidth, cardHeight, 2.5, 2.5, 'FD');

    // Top Header Row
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

    // Panchtatva / Color / Metal Strip line
    let curY = y + 11.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(74, 14, 23);
    doc.text(
      `Panchtatva: ${item.panchtatvaConflictEn}  |  Color: ${item.colorBalancingEn}`,
      margin + 4,
      curY
    );
    curY += 4.2;
    doc.text(`Metal Strip Remedy: ${item.metalStripEn}`, margin + 4, curY);

    // Diagnostic Description
    curY += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(65, 65, 65);
    doc.text(diagLines, margin + 4, curY);
    curY += diagLines.length * 3.8 + 1.5;

    // Zero-Demolition Remedies
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(74, 14, 23);
    doc.text(
      isBalanced ? 'Best Practices:' : 'Zero-Demolition Steps:',
      margin + 4,
      curY
    );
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

  doc.save(`Vedic-Wisdom-${report.mode === 'office' ? 'Office' : 'Home'}-Vastu-${report.reportId}.pdf`);
}
