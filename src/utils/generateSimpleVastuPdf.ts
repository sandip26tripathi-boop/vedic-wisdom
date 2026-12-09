import { VastuReportResult } from '../data/simpleVastuEngine';
import { Language } from '../types';

export async function downloadSimpleVastuPdf(
  report: VastuReportResult & { clientName?: string },
  lang: Language = 'en'
): Promise<void> {
  const isHi = lang === 'hi';
  const { default: jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  // Background tint (Sandalwood Cream #FAF6F0)
  doc.setFillColor(250, 246, 240);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Header banner in Deep Maroon (#4A0E17)
  doc.setFillColor(74, 14, 23);
  doc.rect(0, 0, pageWidth, 32, 'F');

  // Golden accent line
  doc.setFillColor(212, 175, 55);
  doc.rect(0, 32, pageWidth, 2, 'F');

  // Brand Header
  doc.setTextColor(250, 246, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('VASTUVEDA AI — VEDIC WISDOM', margin, 14);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(243, 229, 171);
  doc.text('ACCESSIBLE RESIDENTIAL VASTU DOSSIER', margin, 20);
  doc.text('Developed By: Vedic Wisdom  |  Official Vastu Specialist Desk', margin, 26);

  // Date on top right
  const dateStr = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  doc.setFontSize(8);
  doc.setTextColor(212, 175, 55);
  doc.text(`Generated: ${dateStr}`, pageWidth - margin, 14, { align: 'right' });
  doc.text('WhatsApp: +91 9039757766', pageWidth - margin, 20, { align: 'right' });

  let y = 40;
  if (report.clientName) {
    doc.setFillColor(250, 240, 215);
    doc.setDrawColor(184, 134, 40);
    doc.roundedRect(margin, y, contentWidth, 9, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(74, 14, 23);
    doc.text(`Prepared For: ${report.clientName}`, margin + 4, y + 6);
    y += 12;
  }

  // Score Card Box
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

  // Score Summary Text
  doc.setTextColor(74, 14, 23);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(isHi ? report.gradeHi : report.gradeEn, margin + 48, y + 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(80, 80, 80);
  const summaryLines = doc.splitTextToSize(isHi ? report.summaryHi : report.summaryEn, contentWidth - 54);
  doc.text(summaryLines, margin + 48, y + 20);

  y += 44;

  // Section 1: What is Good (Positive Placements)
  doc.setFillColor(236, 253, 245); // light emerald
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(margin, y, contentWidth, 8, 2, 2, 'FD');
  doc.setTextColor(6, 95, 70);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(
    isHi
      ? `[✓] क्या सही है (सकारात्मक दिशाएं - ${report.goodItems.length} कमरे)`
      : `[✓] WHAT IS GOOD (Auspicious Placements - ${report.goodItems.length} Rooms)`,
    margin + 4,
    y + 5.5
  );

  y += 11;

  if (report.goodItems.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text('No positive rooms recorded yet.', margin + 4, y + 4);
    y += 8;
  } else {
    for (const item of report.goodItems) {
      if (y > 255) {
        doc.addPage();
        doc.setFillColor(250, 246, 240);
        doc.rect(0, 0, pageWidth, pageHeight, 'F');
        y = 20;
      }

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(200, 235, 215);
      doc.roundedRect(margin, y, contentWidth, 18, 2, 2, 'FD');

      doc.setTextColor(16, 120, 70);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(
        `• ${isHi ? item.roomNameHi : item.roomNameEn} : ${isHi ? item.directionNameHi : item.directionNameEn} (${Math.round(item.degrees)}°)`,
        margin + 4,
        y + 6
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(60, 60, 60);
      const descLines = doc.splitTextToSize(isHi ? item.explanationHi : item.explanationEn, contentWidth - 8);
      doc.text(descLines, margin + 4, y + 11);

      y += 21;
    }
  }

  y += 4;

  // Section 2: What Needs Attention & Simple Remedies
  if (y > 230) {
    doc.addPage();
    doc.setFillColor(250, 246, 240);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    y = 20;
  }

  doc.setFillColor(254, 242, 242); // soft red
  doc.setDrawColor(254, 202, 202);
  doc.roundedRect(margin, y, contentWidth, 8, 2, 2, 'FD');
  doc.setTextColor(153, 27, 27);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(
    isHi
      ? `[!] क्या सुधार की आवश्यकता है (सरल बिना-तोड़फोड़ उपाय - ${report.attentionItems.length} कमरे)`
      : `[!] WHAT NEEDS ATTENTION & ZERO-DEMOLITION REMEDIES (${report.attentionItems.length} Rooms)`,
    margin + 4,
    y + 5.5
  );

  y += 11;

  if (report.attentionItems.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(6, 95, 70);
    doc.text(
      isHi
        ? 'उत्तम! आपके द्वारा दर्ज किए गए सभी कमरे शुभ दिशाओं में संरेखित हैं।'
        : 'Superb! All mapped rooms are in positive and balanced zones.',
      margin + 4,
      y + 4
    );
    y += 10;
  } else {
    for (const item of report.attentionItems) {
      const remedies = isHi ? item.remediesHi : item.remediesEn;
      const cardHeight = 24 + remedies.length * 6;

      if (y + cardHeight > 270) {
        doc.addPage();
        doc.setFillColor(250, 246, 240);
        doc.rect(0, 0, pageWidth, pageHeight, 'F');
        y = 20;
      }

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(254, 202, 202);
      doc.roundedRect(margin, y, contentWidth, cardHeight, 2, 2, 'FD');

      // Title
      doc.setTextColor(185, 28, 28);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(
        `• ${isHi ? item.roomNameHi : item.roomNameEn} : ${isHi ? item.directionNameHi : item.directionNameEn} (${Math.round(item.degrees)}°)`,
        margin + 4,
        y + 6
      );

      // Explanation
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(80, 80, 80);
      const explLines = doc.splitTextToSize(isHi ? item.explanationHi : item.explanationEn, contentWidth - 8);
      doc.text(explLines, margin + 4, y + 11);

      // Remedies header
      let remY = y + 17;
      doc.setTextColor(74, 14, 23);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.text(isHi ? 'सरल बिना-तोड़फोड़ उपाय:' : 'Simple Zero-Demolition Remedies:', margin + 4, remY);

      remY += 4.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(60, 60, 60);

      for (const rem of remedies) {
        const remLines = doc.splitTextToSize(`- ${rem}`, contentWidth - 10);
        doc.text(remLines, margin + 6, remY);
        remY += remLines.length * 4;
      }

      y += cardHeight + 4;
    }
  }

  // Important Advisory Note Box (Replaces DIY Remedies List)
  if (y > 238) {
    doc.addPage();
    doc.setFillColor(250, 246, 240);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    y = 20;
  }
  const advText =
    'Note on Remedies & Energized Materials: For authentic, direction-specific Vastu corrections and properly energized (Abhimantrit) Vastu Samagri, please obtain and use only verified materials directly through the Vastu Specialist Desk at Vedic Wisdom (WhatsApp: +91 9039757766).';
  const advLines = doc.splitTextToSize(advText, contentWidth - 8);
  const advH = 12 + advLines.length * 4;
  doc.setFillColor(250, 240, 215);
  doc.setDrawColor(184, 134, 40);
  doc.roundedRect(margin, y, contentWidth, advH, 2, 2, 'FD');
  doc.setTextColor(74, 14, 23);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('IMPORTANT ADVISORY NOTE', margin + 4, y + 6);
  doc.setFontSize(7.3);
  doc.setTextColor(59, 36, 16);
  doc.text(advLines, margin + 4, y + 11);

  // Footer banner on the last page
  const footerY = 278;
  doc.setFillColor(74, 14, 23);
  doc.rect(0, footerY, pageWidth, 19, 'F');
  doc.setTextColor(250, 246, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(
    'Developed By: Vedic Wisdom — VastuVeda AI Spatial Diagnostics',
    pageWidth / 2,
    footerY + 6,
    { align: 'center' }
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(243, 229, 171);
  doc.text(
    'Contact: +91 9039757766  |  Email: ask.vedicwisdom@gmail.com  |  https://vedic-wisdom-coral.vercel.app',
    pageWidth / 2,
    footerY + 11,
    { align: 'center' }
  );
  doc.text(
    'Disclaimer: Traditional Vedic cultural guidance system. Not a substitute for licensed architectural or engineering advice.',
    pageWidth / 2,
    footerY + 15,
    { align: 'center' }
  );

  // Save PDF
  doc.save(`VastuVeda-AI-Vedic-Wisdom-Report-${Date.now().toString().slice(-6)}.pdf`);
}
