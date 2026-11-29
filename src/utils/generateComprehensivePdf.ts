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

  // Background tint: Sandalwood Cream
  doc.setFillColor(250, 246, 240);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Header Banner: Deep Maroon (#4A0E17)
  doc.setFillColor(74, 14, 23);
  doc.rect(0, 0, pageWidth, 32, 'F');

  // Sacred Gold Accent Bar
  doc.setFillColor(212, 175, 55);
  doc.rect(0, 32, pageWidth, 2, 'F');

  // Brand Name
  doc.setTextColor(250, 246, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('VEDIC WISDOM — AI VASTU PRO', margin, 13);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(243, 229, 171);
  doc.text('RESIDENTIAL SPATIAL DIAGNOSTIC & ZERO-DEMOLITION REMEDIAL DOSSIER', margin, 19);
  doc.text('Developed by Sandeep K. Tripathi — Astro-Vastu Researcher & Business Consultant', margin, 25);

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
  doc.text(`Date: ${dateStr}`, pageWidth - margin, 19, { align: 'right' });
  doc.text('WhatsApp: +91 9039757766', pageWidth - margin, 25, { align: 'right' });

  let y = 40;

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
  doc.text('VASTU SCORE', margin + 23, y + 25, { align: 'center' });

  // Summary Text
  doc.setTextColor(74, 14, 23);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(isHi ? report.gradeHi : report.gradeEn, margin + 48, y + 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  const summaryLines = doc.splitTextToSize(isHi ? report.summaryHi : report.summaryEn, contentWidth - 52);
  doc.text(summaryLines, margin + 48, y + 19);

  // Metrics Bar
  doc.setFontSize(7.5);
  doc.setTextColor(120, 100, 70);
  doc.text(
    `Total Evaluated: ${report.totalTagged}  |  Rooms: ${report.roomsCount}  |  Structure: ${report.structureCount}  |  Objects/Appliances: ${report.objectsCount}`,
    margin + 48,
    y + 32
  );

  y += 43;

  // --- SECTION 1: BALANCED ELEMENTS (GREEN) ---
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(margin, y, contentWidth, 7.5, 2, 2, 'FD');
  doc.setTextColor(6, 95, 70);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(
    isHi
      ? `[✓] संतुलित एवं शुभ स्थान (Balanced - ${report.balancedItems.length} मदें)`
      : `[✓] BALANCED & AUSPICIOUS ELEMENTS (${report.balancedItems.length} Items)`,
    margin + 4,
    y + 5
  );

  y += 11;

  if (report.balancedItems.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 100, 100);
    doc.text('No balanced items recorded.', margin + 4, y + 4);
    y += 8;
  } else {
    for (const item of report.balancedItems) {
      if (y > 260) {
        doc.addPage();
        doc.setFillColor(250, 246, 240);
        doc.rect(0, 0, pageWidth, pageHeight, 'F');
        y = 16;
      }

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(200, 235, 215);
      doc.roundedRect(margin, y, contentWidth, 16, 2, 2, 'FD');

      doc.setTextColor(16, 120, 70);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      const padaNote = item.padaInfo ? ` [Pada: ${item.padaInfo.code} - ${item.padaInfo.nameEn}]` : '';
      doc.text(
        `• ${isHi ? item.nameHi : item.nameEn} : ${isHi ? item.directionNameHi : item.directionNameEn} (${Math.round(item.degrees)}°)${padaNote}`,
        margin + 4,
        y + 5
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(60, 60, 60);
      const descLines = doc.splitTextToSize(isHi ? item.diagnosticHi : item.diagnosticEn, contentWidth - 8);
      doc.text(descLines, margin + 4, y + 10);

      y += 19;
    }
  }

  y += 3;

  // --- SECTION 2: DEFECTS & ZERO-DEMOLITION REMEDIES (RED / AMBER) ---
  const problemItems = [...report.defectItems, ...report.attentionItems];

  if (y > 230) {
    doc.addPage();
    doc.setFillColor(250, 246, 240);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    y = 16;
  }

  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(254, 202, 202);
  doc.roundedRect(margin, y, contentWidth, 7.5, 2, 2, 'FD');
  doc.setTextColor(153, 27, 27);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(
    isHi
      ? `[!] सुधार की आवश्यकता एवं बिना-तोड़फोड़ उपाय (${problemItems.length} मदें)`
      : `[!] SUBOPTIMAL ZONES & ZERO-DEMOLITION REMEDIES (${problemItems.length} Items)`,
    margin + 4,
    y + 5
  );

  y += 11;

  if (problemItems.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(6, 95, 70);
    doc.text(
      isHi
        ? 'उत्तम! आपके द्वारा दर्ज किए गए सभी कमरे व उपकरण शुभ दिशाओं में संरेखित हैं।'
        : 'Superb! All mapped rooms, structures, and appliances are in positive zones.',
      margin + 4,
      y + 4
    );
    y += 10;
  } else {
    for (const item of problemItems) {
      const remedies = isHi ? item.remediesHi : item.remediesEn;
      const cardHeight = 22 + remedies.length * 5.5;

      if (y + cardHeight > 268) {
        doc.addPage();
        doc.setFillColor(250, 246, 240);
        doc.rect(0, 0, pageWidth, pageHeight, 'F');
        y = 16;
      }

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(item.status === 'defect' ? 254 : 252, item.status === 'defect' ? 202 : 211, item.status === 'defect' ? 202 : 77);
      doc.roundedRect(margin, y, contentWidth, cardHeight, 2, 2, 'FD');

      // Title
      doc.setTextColor(item.status === 'defect' ? 185 : 180, item.status === 'defect' ? 28 : 83, item.status === 'defect' ? 28 : 9);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      const padaNote = item.padaInfo ? ` [Pada: ${item.padaInfo.code} - ${item.padaInfo.nameEn}]` : '';
      doc.text(
        `• ${isHi ? item.nameHi : item.nameEn} : ${isHi ? item.directionNameHi : item.directionNameEn} (${Math.round(item.degrees)}°)${padaNote}`,
        margin + 4,
        y + 5.5
      );

      // Diagnostic
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(70, 70, 70);
      const diagLines = doc.splitTextToSize(isHi ? item.diagnosticHi : item.diagnosticEn, contentWidth - 8);
      doc.text(diagLines, margin + 4, y + 10.5);

      // Remedies header
      let remY = y + 16;
      doc.setTextColor(74, 14, 23);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.3);
      doc.text(isHi ? 'सरल बिना-तोड़फोड़ उपाय (Zero-Demolition Steps):' : 'Zero-Demolition Steps:', margin + 4, remY);

      remY += 4.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.8);
      doc.setTextColor(50, 50, 50);

      for (const rem of remedies) {
        const remLines = doc.splitTextToSize(`✓ ${rem}`, contentWidth - 10);
        doc.text(remLines, margin + 6, remY);
        remY += remLines.length * 3.8;
      }

      y += cardHeight + 3.5;
    }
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
    'Statutory Disclaimer: Traditional cultural knowledge system; not scientifically proven. Does not substitute for licensed civil engineering or architectural advice.',
    pageWidth / 2,
    footerY + 14.5,
    { align: 'center' }
  );

  doc.save(`Vedic-Wisdom-Vastu-Report-${report.reportId}.pdf`);
}
