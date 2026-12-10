import {
  ComprehensiveReportResult,
  PROPERTY_CATEGORIES,
  EvaluatedItem,
  sanitizeReportText
} from '../data/comprehensiveVastuEngine';
import {
  buildScoreGaugeSvg,
  build16ZoneBarChartSvg,
  buildPanchtatvaRingChartSvg,
  buildEntrance32PadaArcSvg,
  buildPlotGeometrySvg,
  svgStringToPngDataUrl
} from './vastuChartSvgStrings';
import { Language } from '../types';

const ADVISORY_EN =
  'Note on Remedies & Energized Articles: For authentic, direction-specific Vastu corrections and properly energized Vastu articles, please obtain and use only verified materials directly through the Vastu Specialist Desk at Vedic Wisdom (WhatsApp: +91 9039757766).';

const ADVISORY_HI =
  'उपाय एवं सामग्री संबंधी महत्वपूर्ण नोट: इस रिपोर्ट से संबंधित सटीक वास्तु समाधान एवं शास्त्रोक्त विधि से अभिमंत्रित वास्तु सामग्री के लिए कृपया सीधे वैदिक विज़डम के वास्तु विशेषज्ञ डेस्क (व्हाट्सएप: +91 9039757766) से प्रमाणित सामग्री प्राप्त करके ही उपयोग करें।';

const ELEMENT_HI_LABEL: Record<string, string> = {
  Water: 'जल तत्व',
  Air: 'वायु तत्व',
  Fire: 'अग्नि तत्व',
  Earth: 'पृथ्वी तत्व',
  Space: 'आकाश तत्व'
};

const CLASSICAL_PRINCIPLES_EN = [
  {
    title: '1. Space & Brahmasthan Equilibrium',
    body: 'The geometric centroid (Brahmasthan) represents the Space element. Keeping the center light, unobstructed, and free of heavy columns preserves holistic energy circulation across all 16 directional vectors.'
  },
  {
    title: '2. Five-Element (Panchtatva) Resonance',
    body: 'Each direction resonates with one of the Five Great Elements: Water (N-NE), Air (E-ESE), Fire (SE-SSE), Earth (S-SW), and Space/Metal (W-NW). Color, lighting, and functional activity must harmonize with the local element rather than conflict with it.'
  },
  {
    title: '3. 32-Pada Threshold Precision',
    body: 'According to the classical Vastu Purusha Mandala, each quadrant wall houses 8 directional Padas (11.25 degrees each). Only the N3-N4, E3-E4, S3-S4, and W3-W4 threshold segments sustain unperturbed supportive inflow.'
  },
  {
    title: '4. Zero-Demolition Directional Harmonization',
    body: 'Imbalances caused by elemental clashes or corner cuts/extensions can be neutralized through Vedic Vastu color balancing, light modulation, and authentic energized Vastu articles sourced through Vedic Wisdom.'
  }
];

const CLASSICAL_PRINCIPLES_HI = [
  {
    title: '1. आकाश तत्व एवं ब्रह्मस्थान संतुलन',
    body: 'भवन का ज्यामितीय केंद्र (ब्रह्मस्थान) आकाश तत्व का प्रतिनिधित्व करता है। मध्य भाग को हल्का, खुला और भारी स्तंभों या निर्माण से मुक्त रखने पर सभी 16 दिशाओं में सकारात्मक ऊर्जा का सहज प्रवाह बना रहता है।'
  },
  {
    title: '2. पंचतत्व ऊर्जा सामंजस्य',
    body: 'प्रत्येक दिशा पांच महाभूतों में से किसी एक से जुड़ी होती है: जल (उत्तर-ईशान), वायु (पूर्व-ESE), अग्नि (आग्नेय-SSE), पृथ्वी (दक्षिण-नैऋत्य) और आकाश/धातु (पश्चिम-वायव्य)। रंग, प्रकाश और कक्ष उपयोग को स्थानीय तत्व के अनुकूल रखना आवश्यक है।'
  },
  {
    title: '3. 32-पद मुख्य द्वार सूक्ष्म विश्लेषण',
    body: 'शास्त्रीय वास्तु पुरुष मंडल के अनुसार प्रत्येक दिशा की दीवार में 8 विशिष्ट पद (प्रत्येक 11.25°) होते हैं। केवल N3, N4, E3, E4, S3, S4, W3 और W4 पद ही निर्बाध शुभ ऊर्जा प्रवाह प्रदान करते हैं।'
  },
  {
    title: '4. शून्य तोड़-फोड़ दिशात्मक संतुलन',
    body: 'तत्वीय टकराव या कटे/बढ़े कोनों से उत्पन्न असंतुलन को बिना किसी दीवार तोड़े वैदिक वास्तु रंग संतुलन, प्रकाश संयोजन और वैदिक विज़डम से प्राप्त प्रामाणिक अभिमंत्रित वास्तु सामग्री द्वारा संतुलित किया जा सकता है।'
  }
];

function sanitizeAsciiPdfText(text: string): string {
  return sanitizeReportText(text)
    .replace(/[\u0900-\u097F]/g, '')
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
    doc.rect(0, 0, pageWidth, 13.5, 'F');
    doc.setFillColor(212, 175, 55);
    doc.rect(0, 13.5, pageWidth, 1.1, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(250, 246, 240);
    doc.text('VastuVeda AI  •  Vedic Wisdom', margin, 8.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(243, 229, 171);
    doc.text(`Report ID: ${reportId}  |  WhatsApp: +91 9039757766`, pageWidth - margin, 8.8, {
      align: 'right'
    });
  }
}

function drawMandalaWatermarkOverlay(doc: any): void {
  const GState = (doc as any).GState;
  if (!GState) return; // Require alpha blending so overlay never obscures text

  doc.saveGraphicsState();
  try {
    doc.setGState(new GState({ opacity: 0.075, 'stroke-opacity': 0.075 }));
    const cx = 105;
    const cy = 148.5;
    const scale = 148 / 400; // 148mm centered sacred Mandala watermark
    const ox = cx - 200 * scale;
    const oy = cy - 200 * scale;
    const pt = (v: number, offset: number) => offset + v * scale;

    doc.setDrawColor(184, 134, 40);

    // Concentric rings
    doc.setLineWidth(0.45);
    doc.circle(cx, cy, 184 * scale, 'S');
    doc.setLineWidth(0.28);
    doc.circle(cx, cy, 162 * scale, 'S');
    doc.circle(cx, cy, 38 * scale, 'S');

    // 32-Pada outer ticks
    doc.setLineWidth(0.22);
    for (let i = 0; i < 32; i++) {
      const a = (i * 11.25 * Math.PI) / 180;
      doc.line(
        cx + 162 * scale * Math.cos(a),
        cy + 162 * scale * Math.sin(a),
        cx + 184 * scale * Math.cos(a),
        cy + 184 * scale * Math.sin(a)
      );
    }

    // 9x9 Vastu Purusha Mandala grid
    const pad = 28;
    const inner = 400 - pad * 2;
    const step9 = inner / 9;
    for (let i = 0; i <= 9; i++) {
      const pos = pad + i * step9;
      const major = i === 0 || i === 9 || i === 3 || i === 6;
      doc.setLineWidth(major ? 0.35 : 0.18);
      doc.line(pt(pos, ox), pt(pad, oy), pt(pos, ox), pt(400 - pad, oy));
      doc.line(pt(pad, ox), pt(pos, oy), pt(400 - pad, ox), pt(pos, oy));
    }

    // Tilted inner diamond
    doc.setLineWidth(0.3);
    const dTop = pt(52, oy);
    const dRight = pt(348, ox);
    const dBottom = pt(348, oy);
    const dLeft = pt(52, ox);
    doc.line(cx, dTop, dRight, cy);
    doc.line(dRight, cy, cx, dBottom);
    doc.line(cx, dBottom, dLeft, cy);
    doc.line(dLeft, cy, cx, dTop);

    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(184, 134, 40);
    doc.text('VASTUVEDA', cx, cy + 1.4, { align: 'center' });
  } catch {
    // Gracefully skip if graphics state unsupported
  } finally {
    doc.restoreGraphicsState();
  }
}

function stampFooterAndPageNumbers(doc: any): void {
  const totalPages = doc.getNumberOfPages();
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    drawMandalaWatermarkOverlay(doc);
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(0.35);
    doc.line(margin, pageHeight - 13.5, pageWidth - margin, pageHeight - 13.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(74, 14, 23);
    doc.text(
      'VastuVeda AI — Vedic Wisdom  |  WhatsApp: +91 9039757766  |  https://vedic-wisdom-coral.vercel.app',
      margin,
      pageHeight - 8.2
    );

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(120, 82, 20);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 8.2, { align: 'right' });
  }
}

/**
 * Generates clean Devanagari-capable Hindi 15-20 Page PDF Dossier via block-by-block HTML Canvas.
 * Every major page/section block renders cleanly onto A4 pages with zero mid-card slicing.
 */
async function generateHindiPdfWithDevanagari(
  report: ComprehensiveReportResult,
  jsPDF: any,
  html2canvas: any
): Promise<void> {
  const catMeta = PROPERTY_CATEGORIES.find((c) => c.id === report.mode);
  const categoryName = catMeta ? catMeta.nameHi : report.mode;
  const dateStr = new Date(report.evaluatedAt).toLocaleDateString('hi-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  // Pre-render pure SVG charts to PNG Data URLs (Mandala watermark rendered as crisp vector overlay)
  const [gaugePng, bar16Png, panchtatvaPng, plotGeoPng, entranceArcPng] =
    await Promise.all([
      svgStringToPngDataUrl(buildScoreGaugeSvg(report.overallScore, true), 440, 280).catch(() => ''),
      svgStringToPngDataUrl(build16ZoneBarChartSvg(report.zone16Breakdown, true), 1280, 600).catch(() => ''),
      svgStringToPngDataUrl(buildPanchtatvaRingChartSvg(report.panchtatvaBalance, true), 960, 520).catch(() => ''),
      svgStringToPngDataUrl(buildPlotGeometrySvg(report.plotGeometry, true), 960, 520).catch(() => ''),
      report.entranceEvaluations[0]?.entranceGeometry
        ? svgStringToPngDataUrl(
            buildEntrance32PadaArcSvg(report.entranceEvaluations[0].entranceGeometry, true),
            1040,
            480
          ).catch(() => '')
        : Promise.resolve('')
    ]);

  let qrDataUrl = '';
  try {
    const QRCode = await import('qrcode');
    qrDataUrl = await QRCode.toDataURL(
      `https://vedic-wisdom-coral.vercel.app/?report=${report.reportId}&score=${report.overallScore}&mode=${report.mode}`,
      { width: 120, margin: 1, color: { dark: '#4A0E17', light: '#FFFFFF' } }
    );
  } catch {
    qrDataUrl = '';
  }

  const clientDisplay = sanitizeReportText(report.clientName || '').trim();
  const pageBlocks: string[] = [];

  // PAGE 1: Executive Summary Dashboard (standalone full-page block)
  const entranceQuickVerdict = report.entranceEvaluations[0]
    ? `${report.entranceEvaluations[0].directionNameHi} (${Math.round(
        report.entranceEvaluations[0].degrees
      )}°) • ${
        (report.entranceEvaluations[0].touchedPadas || [])
          .map((p) => `${p.code} ${p.devtaNameHi}${typeof p.overlapPercent === 'number' ? ` (${p.overlapPercent}%)` : ''}`)
          .join(', ')
      }`
    : 'मुख्य द्वार टैग नहीं किया गया';

  pageBlocks.push(`
    <div class="pdf-page-block">
      <div style="background:#4A0E17;border-bottom:4px solid #D4AF37;border-radius:14px;padding:18px 22px;color:#FAF6F0;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:21px;font-weight:900;color:#F3E5AB;">वास्तुवेद एआई — वैदिक विज़डम</div>
          <div style="font-size:11.5px;color:#E8D5B5;margin-top:4px;">वैदिक वास्तु शास्त्र • 16-ज़ोन पंचतत्व एवं 32-पद वास्तु पुरुष मंडल डोजियर</div>
        </div>
        <div style="text-align:right;font-size:10.5px;color:#F3E5AB;">
          <div><strong>रिपोर्ट ID:</strong> ${escapeHtml(report.reportId)}</div>
          <div>${escapeHtml(dateStr)}</div>
          <div>व्हाट्सएप: +91 9039757766</div>
        </div>
      </div>

      ${
        clientDisplay
          ? `<div style="background:#FAF0D7;border:2px solid #B88628;border-radius:10px;padding:10px 16px;margin-bottom:12px;font-size:14px;font-weight:800;color:#4A0E17;">
               रिपोर्ट तैयार की गई: <span style="color:#8B4513;">${escapeHtml(clientDisplay)}</span>
               <span style="float:right;font-size:11.5px;color:#3B2410;">${escapeHtml(categoryName)}</span>
             </div>`
          : ''
      }

      <div style="background:#FFFDF8;border:2px solid #B88628;border-radius:12px;padding:14px 18px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;gap:14px;">
        <div style="flex:1;">
          <div style="font-size:11px;font-weight:800;color:#8B4513;margin-bottom:4px;">
            ${escapeHtml(report.plotGeometry.shapeLabelHi)} • ${report.plotGeometry.lengthFt} × ${report.plotGeometry.widthFt} ft
          </div>
          <div style="font-size:18px;font-weight:900;color:#4A0E17;margin-bottom:5px;">${escapeHtml(sanitizeReportText(report.gradeHi))}</div>
          <div style="font-size:12px;line-height:1.5;color:#3B2410;">${escapeHtml(sanitizeReportText(report.summaryHi))}</div>
        </div>
        ${gaugePng ? `<img src="${gaugePng}" style="width:155px;height:auto;flex-shrink:0;" />` : ''}
        ${qrDataUrl ? `<img src="${qrDataUrl}" style="width:68px;height:68px;border:1px solid #DEC07C;border-radius:8px;padding:3px;background:#fff;" />` : ''}
      </div>

      <div style="background:#FFFDF8;border:1.5px solid #DEC07C;border-radius:12px;padding:12px 16px;margin-bottom:12px;">
        <div style="font-size:13px;font-weight:800;color:#4A0E17;margin-bottom:8px;">मुख्य 3 निष्कर्ष</div>
        ${report.topTakeawaysHi
          .map(
            (t, idx) =>
              `<div style="font-size:11.5px;line-height:1.45;color:#3B2410;background:#FAF0D7;border-radius:8px;padding:7px 10px;margin-bottom:6px;"><strong>${idx + 1}.</strong> ${escapeHtml(sanitizeReportText(t))}</div>`
          )
          .join('')}
      </div>

      <div style="background:#FFFDF8;border:1.5px solid #DEC07C;border-radius:12px;padding:12px 16px;margin-bottom:12px;">
        <div style="font-size:13px;font-weight:800;color:#4A0E17;margin-bottom:8px;">ट्रैफिक-लाइट कक्ष स्थिति सारांश</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${report.balancedItems
            .map(
              (i) =>
                `<span style="background:#D1FAE5;border:1px solid #10B981;color:#065F46;padding:4px 10px;border-radius:999px;font-size:10.5px;font-weight:800;">● ${escapeHtml(i.nameHi)} (उत्तम)</span>`
            )
            .join('')}
          ${report.attentionItems
            .map(
              (i) =>
                `<span style="background:#FEF3C7;border:1px solid #F59E0B;color:#92400E;padding:4px 10px;border-radius:999px;font-size:10.5px;font-weight:800;">● ${escapeHtml(i.nameHi)} (सामान्य)</span>`
            )
            .join('')}
          ${report.defectItems
            .map(
              (i) =>
                `<span style="background:#FFE4E6;border:1px solid #F43F5E;color:#9F1239;padding:4px 10px;border-radius:999px;font-size:10.5px;font-weight:800;">● ${escapeHtml(i.nameHi)} (ध्यान योग्य)</span>`
            )
            .join('')}
        </div>
      </div>

      <div style="background:#FAF0D7;border:2px solid #B88628;border-radius:10px;padding:10px 14px;font-size:11.5px;color:#4A0E17;">
        <strong>32-पद मुख्य द्वार त्वरित परिणाम:</strong> ${escapeHtml(sanitizeReportText(entranceQuickVerdict))}
      </div>
    </div>
  `);

  // PAGE 2: Visual Analytics Charts
  pageBlocks.push(`
    <div class="pdf-page-block">
      <div style="background:#4A0E17;color:#FAF6F0;padding:10px 16px;border-radius:10px;font-size:14px;font-weight:800;margin-bottom:14px;">
        दृश्य वास्तु विश्लेषण चार्ट (16 ज़ोन, पंचतत्व एवं 32-पद)
      </div>
      ${bar16Png ? `<div style="background:#FFFDF8;border:1.5px solid #DEC07C;border-radius:12px;padding:10px;margin-bottom:14px;"><img src="${bar16Png}" style="width:100%;height:auto;" /></div>` : ''}
      ${panchtatvaPng ? `<div style="background:#FFFDF8;border:1.5px solid #DEC07C;border-radius:12px;padding:10px;margin-bottom:14px;"><img src="${panchtatvaPng}" style="width:100%;height:auto;" /></div>` : ''}
      ${entranceArcPng ? `<div style="background:#FFFDF8;border:1.5px solid #DEC07C;border-radius:12px;padding:10px;"><img src="${entranceArcPng}" style="width:100%;height:auto;" /></div>` : ''}
    </div>
  `);

  // PAGE 3: 32-Pada Entrance Deep Dive
  pageBlocks.push(`
    <div class="pdf-page-block">
      <div style="background:#4A0E17;color:#FAF6F0;padding:10px 16px;border-radius:10px;font-size:14px;font-weight:800;margin-bottom:14px;">
        मुख्य द्वार 32-पद वास्तु पुरुष मंडल विस्तृत विश्लेषण
      </div>
      <div style="font-size:12px;color:#3B2410;background:#FAF0D7;border:1px solid #DEC07C;border-radius:10px;padding:10px 14px;margin-bottom:12px;">
        वैदिक वास्तु शास्त्र के अनुसार प्रत्येक दिशा में केवल 2 विशिष्ट पद (N3, N4, E3, E4, S3, S4, W3, W4) ही पूर्णतः लाभदायक माने जाते हैं। शेष पद अपने गुणधर्म के अनुसार असंतुलन उत्पन्न कर सकते हैं।
      </div>
      ${
        report.entranceEvaluations.length > 0
          ? report.entranceEvaluations
              .map(
                (ent) => `
            <div style="margin-bottom:14px;">
              <div style="font-size:13px;font-weight:800;color:#4A0E17;margin-bottom:8px;">
                ${escapeHtml(ent.nameHi)} — ${escapeHtml(ent.directionNameHi)} (${Math.round(ent.degrees)}°)
                ${ent.entranceGeometry ? ` • चौड़ाई: ${ent.entranceGeometry.doorWidthFt} ft (${ent.entranceGeometry.angularSpanDeg}°)` : ''}
              </div>
              ${(ent.touchedPadas || [])
                .map(
                  (p) => `
                <div style="background:${p.isBeneficial ? '#F0FDF4' : '#FFF1F2'};border:1.5px solid ${p.isBeneficial ? '#10B981' : '#F43F5E'};border-radius:10px;padding:11px 14px;margin-bottom:9px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
                    <strong style="font-size:13px;color:#4A0E17;">${escapeHtml(p.code)} – ${escapeHtml(p.devtaNameHi)} • ${escapeHtml(p.degreeRange)}</strong>
                    <span style="padding:3px 9px;border-radius:999px;font-size:10px;font-weight:800;background:${p.isBeneficial ? '#059669' : '#E11D48'};color:#fff;">
                      ${p.isBeneficial ? 'लाभदायक पद' : 'हानिकारक पद'}${typeof p.overlapPercent === 'number' ? ` (${p.overlapPercent}%)` : ''}
                    </span>
                  </div>
                  <div style="font-size:11.5px;color:#3B2410;margin-bottom:4px;"><strong>पद की विशेषता:</strong> ${escapeHtml(sanitizeReportText(p.characteristicsHi))}</div>
                  <div style="font-size:11.5px;color:${p.isBeneficial ? '#064E3B' : '#881337'};font-weight:700;">${escapeHtml(sanitizeReportText(p.effectHi))}</div>
                </div>
              `
                )
                .join('')}
            </div>
          `
              )
              .join('')
          : `<div style="padding:18px;background:#FFFDF8;border:1px solid #DEC07C;border-radius:12px;font-size:12px;color:#4A0E17;">मुख्य द्वार की दिशा टैग करके सटीक 32-पद विश्लेषण देखा जा सकता है।</div>`
      }
    </div>
  `);

  // PAGE 4: Plot Geometry & Brahmasthan Analysis
  pageBlocks.push(`
    <div class="pdf-page-block">
      <div style="background:#4A0E17;color:#FAF6F0;padding:10px 16px;border-radius:10px;font-size:14px;font-weight:800;margin-bottom:14px;">
        प्लॉट ज्यामिति, ब्रह्मस्थान एवं कटे/बढ़े कोनों का विश्लेषण
      </div>
      ${plotGeoPng ? `<div style="background:#FFFDF8;border:1.5px solid #DEC07C;border-radius:12px;padding:10px;margin-bottom:14px;"><img src="${plotGeoPng}" style="width:100%;height:auto;" /></div>` : ''}
      <div style="background:#FFFDF8;border:1.5px solid #DEC07C;border-radius:12px;padding:14px;font-size:12px;line-height:1.6;color:#3B2410;margin-bottom:12px;">
        <strong>गणना सारांश:</strong> ${escapeHtml(sanitizeReportText(report.plotGeometry.summaryHi))}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div style="background:#FFFDF8;border:1.5px solid #DEC07C;border-radius:10px;padding:12px;font-size:11.5px;">
          <strong style="color:#4A0E17;">प्लॉट का माप:</strong><br/>
          ${report.plotGeometry.lengthFt} ft × ${report.plotGeometry.widthFt} ft (क्षेत्रफल: ${report.plotGeometry.areaSqFt} वर्ग फीट)<br/>
          लंबाई-चौड़ाई अनुपात: ${report.plotGeometry.aspectRatio}:1
        </div>
        <div style="background:#FFFDF8;border:1.5px solid #DEC07C;border-radius:10px;padding:12px;font-size:11.5px;">
          <strong style="color:#4A0E17;">कमी / विस्तार वाले ज़ोन:</strong><br/>
          कमी वाले ज़ोन: ${report.plotGeometry.deficientZones.join(', ') || 'कोई नहीं'}<br/>
          विस्तार वाले ज़ोन: ${report.plotGeometry.extendedZones.join(', ') || 'कोई नहीं'}
        </div>
      </div>
    </div>
  `);

  // PAGES 5-12: 16 Vedic Zones Breakdown (Strictly 2 zones per page = 8 pages!)
  for (let i = 0; i < report.zone16Breakdown.length; i += 2) {
    const pair = report.zone16Breakdown.slice(i, i + 2);
    pageBlocks.push(`
      <div class="pdf-page-block">
        <div style="background:#4A0E17;color:#FAF6F0;padding:10px 16px;border-radius:10px;font-size:13.5px;font-weight:800;margin-bottom:16px;">
          16 वैदिक वास्तु ज़ोन विस्तृत विश्लेषण (${i + 1}–${Math.min(i + 2, 16)} / 16)
        </div>
        ${pair
          .map(
            (z) => `
          <div style="background:#FFFDF8;border:2px solid #DEC07C;border-radius:14px;padding:18px;margin-bottom:18px;">
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #DEC07C;padding-bottom:10px;margin-bottom:12px;">
              <div>
                <div style="font-size:17px;font-weight:900;color:#4A0E17;">${escapeHtml(z.code)} — ${escapeHtml(z.nameHi)}</div>
                <div style="font-size:11.5px;color:#8B4513;font-weight:700;">कोण विस्तार: ${escapeHtml(z.degreeRange)} • तत्व: ${escapeHtml(ELEMENT_HI_LABEL[z.element] || z.element)}</div>
              </div>
              <div style="text-align:right;">
                <div style="font-size:20px;font-weight:900;color:${z.score >= 70 ? '#065F46' : z.score >= 50 ? '#92400E' : '#9F1239'};">${z.score}/100</div>
                <div style="font-size:10.5px;font-weight:800;color:#3B2410;">प्लॉट क्षेत्र अनुपात: ${z.geometryRatio}× (${z.geometryStatus === 'deficient' ? 'कमी' : z.geometryStatus === 'extended' ? 'विस्तार' : 'संतुलित'})</div>
              </div>
            </div>
            <div style="font-size:12.5px;line-height:1.6;color:#3B2410;margin-bottom:10px;">
              <strong>वैदिक गुणधर्म एवं जीवन प्रभाव:</strong> ${escapeHtml(sanitizeReportText(z.attributeHi))}
            </div>
            <div style="background:#FAF0D7;border:1px solid #DEC07C;border-radius:10px;padding:10px 14px;font-size:12px;color:#4A0E17;">
              <strong>सर्वोत्तम उपयोग:</strong> ${escapeHtml(sanitizeReportText(z.idealUseHi))}
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `);
  }

  // Room-by-Room Cards (2 items per page so never sliced!)
  if (report.floorPlanImageUrl) {
    pageBlocks.push(`
      <div class="pdf-page-block">
        <div style="background:#4A0E17;color:#FAF6F0;padding:10px 16px;border-radius:10px;font-size:13.5px;font-weight:800;margin-bottom:14px;">
          पिन किया गया 16-ज़ोन फ्लोर प्लान
        </div>
        <div style="background:#FFFDF8;border:2px solid #DEC07C;border-radius:14px;padding:14px;text-align:center;">
          <img src="${report.floorPlanImageUrl}" style="max-width:100%;max-height:680px;border-radius:10px;object-fit:contain;" />
        </div>
      </div>
    `);
  }

  const allItems: EvaluatedItem[] = [
    ...report.defectItems,
    ...report.attentionItems,
    ...report.balancedItems
  ];
  for (let i = 0; i < allItems.length; i += 2) {
    const pair = allItems.slice(i, i + 2);
    pageBlocks.push(`
      <div class="pdf-page-block">
        <div style="background:#4A0E17;color:#FAF6F0;padding:10px 16px;border-radius:10px;font-size:13.5px;font-weight:800;margin-bottom:14px;">
          कमरे एवं स्थान-वार विस्तृत ऑडिट (${i + 1}–${Math.min(i + 2, allItems.length)} / ${allItems.length})
        </div>
        ${pair
          .map((item) => {
            const color = item.status === 'balanced' ? '#059669' : item.status === 'needs_attention' ? '#D97706' : '#E11D48';
            const badge = item.status === 'balanced' ? 'उत्तम / शुभ' : item.status === 'needs_attention' ? 'सामान्य' : 'सुधार योग्य';
            return `
            <div style="background:#FFFDF8;border:2px solid ${color};border-radius:14px;padding:16px;margin-bottom:16px;">
              <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #DEC07C;padding-bottom:8px;margin-bottom:10px;">
                <div>
                  <div style="font-size:15px;font-weight:900;color:#4A0E17;">${escapeHtml(item.nameHi)}</div>
                  <div style="font-size:11.5px;font-weight:700;color:#8B4513;">${escapeHtml(item.directionNameHi)} • ${Math.round(item.degrees)}°</div>
                </div>
                <span style="background:${color};color:#fff;padding:4px 11px;border-radius:999px;font-size:11px;font-weight:800;">${badge}</span>
              </div>
              <div style="font-size:12px;line-height:1.55;color:#3B2410;margin-bottom:10px;">${escapeHtml(sanitizeReportText(item.diagnosticHi))}</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div style="background:#FAF0D7;border-radius:8px;padding:9px;font-size:11px;color:#4A0E17;">
                  <strong>पंचतत्व स्थिति:</strong><br/>${escapeHtml(sanitizeReportText(item.panchtatvaConflictHi))}
                </div>
                <div style="background:#FAF0D7;border-radius:8px;padding:9px;font-size:11px;color:#4A0E17;">
                  <strong>रंग सामंजस्य:</strong><br/>${escapeHtml(sanitizeReportText(item.colorBalancingHi))}
                </div>
              </div>
            </div>`;
          })
          .join('')}
      </div>
    `);
  }

  // FINAL PAGE 1: Vedic Harmony Principles (100% Devanagari Hindi)
  pageBlocks.push(`
    <div class="pdf-page-block">
      <div style="background:#4A0E17;color:#FAF6F0;padding:10px 16px;border-radius:10px;font-size:14px;font-weight:800;margin-bottom:16px;">
        वैदिक वास्तु संतुलन के शास्त्रीय सिद्धांत
      </div>
      ${CLASSICAL_PRINCIPLES_HI.map(
        (pr) => `
        <div style="background:#FFFDF8;border:1.5px solid #DEC07C;border-radius:12px;padding:14px 16px;margin-bottom:12px;">
          <div style="font-size:13.5px;font-weight:800;color:#4A0E17;margin-bottom:5px;">${escapeHtml(pr.title)}</div>
          <div style="font-size:12px;line-height:1.6;color:#3B2410;">${escapeHtml(pr.body)}</div>
        </div>
      `
      ).join('')}
    </div>
  `);

  // FINAL PAGE 2: Diagnostic Summary + Important Advisory Note (100% Devanagari Hindi)
  pageBlocks.push(`
    <div class="pdf-page-block">
      <div style="background:#4A0E17;color:#FAF6F0;padding:10px 16px;border-radius:10px;font-size:14px;font-weight:800;margin-bottom:14px;">
        अंतिम वास्तु निष्कर्ष एवं महत्वपूर्ण निर्देश
      </div>
      <div style="background:#F0FDF4;border:1.5px solid #10B981;border-radius:12px;padding:14px;margin-bottom:12px;">
        <div style="font-size:13px;font-weight:800;color:#065F46;margin-bottom:6px;">1. पहले से संतुलित एवं शुभ क्षेत्र:</div>
        ${(report.expertAdvice.wellBalancedHi.length ? report.expertAdvice.wellBalancedHi : ['संतुलित क्षेत्रों को देखने के लिए अन्य कमरे टैप करें।'])
          .map((l) => `<div style="font-size:11.5px;color:#064E3B;margin-bottom:4px;">• ${escapeHtml(sanitizeReportText(l))}</div>`)
          .join('')}
      </div>
      <div style="background:#FFF1F2;border:1.5px solid #F43F5E;border-radius:12px;padding:14px;margin-bottom:14px;">
        <div style="font-size:13px;font-weight:800;color:#9F1239;margin-bottom:6px;">2. सुधार योग्य मुख्य क्षेत्र:</div>
        ${(report.expertAdvice.treatmentNeededHi.length ? report.expertAdvice.treatmentNeededHi : ['बधाई! कोई प्रमुख वास्तु असंतुलन नहीं मिला।'])
          .map((l) => `<div style="font-size:11.5px;color:#881337;margin-bottom:4px;">• ${escapeHtml(sanitizeReportText(l))}</div>`)
          .join('')}
      </div>
      <div style="background:linear-gradient(135deg,#FAF0D7,#EFE0C2);border:2.5px solid #B88628;border-radius:14px;padding:18px;">
        <div style="font-size:14px;font-weight:900;color:#4A0E17;margin-bottom:8px;">महत्वपूर्ण निर्देश</div>
        <div style="font-size:12px;font-weight:700;color:#3B2410;line-height:1.65;">${escapeHtml(ADVISORY_HI)}</div>
        <div style="margin-top:12px;background:#059669;color:#ffffff;display:inline-block;padding:8px 16px;border-radius:10px;font-size:12px;font-weight:800;">
          व्हाट्सएप विशेषज्ञ डेस्क: +91 9039757766
        </div>
      </div>
    </div>
  `);

  // Render each block onto its own A4 PDF page with pure Hindi header/footer + Sandalwood Cream background + Vastu Purusha Mandala watermark
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
  const margin = 12;
  const contentWidth = 210 - margin * 2;
  const totalPages = pageBlocks.length;

  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-10000px';
  host.style.top = '0';
  host.style.width = '780px';
  host.style.fontFamily = "'Noto Sans Devanagari', 'Segoe UI', Arial, sans-serif";
  document.body.appendChild(host);

  try {
    for (let idx = 0; idx < pageBlocks.length; idx++) {
      if (idx > 0) doc.addPage();
      stampPageDecorations(doc, report.reportId, false);

      const repeatingHeaderHtml =
        idx > 0
          ? `<div style="background:#4A0E17;border-bottom:3px solid #D4AF37;border-radius:8px;padding:7px 14px;color:#FAF6F0;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;font-size:10.5px;">
               <span style="font-weight:800;color:#F3E5AB;">वास्तुवेद एआई • वैदिक विज़डम</span>
               <span style="color:#E8D5B5;">रिपोर्ट ID: ${escapeHtml(report.reportId)} | व्हाट्सएप: +91 9039757766</span>
             </div>`
          : '';

      const pageFooterHtml = `
        <div style="margin-top:14px;padding-top:8px;border-top:1.5px solid #D4AF37;display:flex;justify-content:space-between;align-items:center;font-size:10px;font-weight:700;color:#4A0E17;">
          <span>वास्तुवेद एआई — वैदिक विज़डम | व्हाट्सएप: +91 9039757766</span>
          <span style="color:#8B4513;">पृष्ठ ${idx + 1} / ${totalPages}</span>
        </div>`;

      host.innerHTML = `<div style="width:780px;min-height:1080px;background:#FAF6F0;padding:10px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;">
        <div>${repeatingHeaderHtml}${pageBlocks[idx]}</div>
        ${pageFooterHtml}
      </div>`;
      const canvas = await html2canvas(host.firstElementChild as HTMLElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#FAF6F0'
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.92);
      const naturalH = (canvas.height * contentWidth) / canvas.width;
      const topY = 8;
      const availableH = 297 - 16;
      let drawW = contentWidth;
      let drawH = naturalH;
      if (drawH > availableH) {
        const scale = availableH / drawH;
        drawH = availableH;
        drawW = contentWidth * scale;
      }
      const xOffset = margin + (contentWidth - drawW) / 2;
      doc.addImage(imgData, 'JPEG', xOffset, topY, drawW, drawH, undefined, 'FAST');
      drawMandalaWatermarkOverlay(doc);

      // Clickable WhatsApp link on final page
      if (idx === pageBlocks.length - 1) {
        const waUrl = `https://wa.me/919039757766?text=${encodeURIComponent(
          `नमस्ते वैदिक विज़डम विशेषज्ञ डेस्क, रिपोर्ट ${report.reportId} (${report.overallScore}/100) के लिए मार्गदर्शन चाहिए।`
        )}`;
        doc.link(margin, topY + drawH - 34, contentWidth, 22, { url: waUrl });
      }
    }
  } finally {
    document.body.removeChild(host);
  }

  doc.save(`VastuVeda-AI-${catMeta ? catMeta.id : report.mode}-HI-${report.reportId}.pdf`);
}

export async function downloadComprehensiveVastuPdf(
  report: ComprehensiveReportResult,
  currentLang: Language
): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const html2canvasMod = await import('html2canvas');
  const html2canvas = html2canvasMod.default;

  if (currentLang === 'hi') {
    await generateHindiPdfWithDevanagari(report, jsPDF, html2canvas);
    return;
  }

  // ENGLISH VECTOR 15-20 PAGE A4 DOSSIER
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
  const pageWidth = 210;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  const maxBodyY = 278;

  const catMeta = PROPERTY_CATEGORIES.find((c) => c.id === report.mode);
  const categoryName = catMeta ? sanitizeAsciiPdfText(catMeta.nameEn) : report.mode.toUpperCase();
  const clientDisplay = sanitizeAsciiPdfText(report.clientName || '');

  // Pre-render pure SVG charts (Mandala watermark rendered as crisp shared vector overlay)
  const [gaugePng, bar16Png, panchtatvaPng, plotGeoPng, entranceArcPng] =
    await Promise.all([
      svgStringToPngDataUrl(buildScoreGaugeSvg(report.overallScore, false), 440, 280).catch(() => ''),
      svgStringToPngDataUrl(build16ZoneBarChartSvg(report.zone16Breakdown, false), 1280, 600).catch(() => ''),
      svgStringToPngDataUrl(buildPanchtatvaRingChartSvg(report.panchtatvaBalance, false), 960, 520).catch(() => ''),
      svgStringToPngDataUrl(buildPlotGeometrySvg(report.plotGeometry, false), 960, 520).catch(() => ''),
      report.entranceEvaluations[0]?.entranceGeometry
        ? svgStringToPngDataUrl(
            buildEntrance32PadaArcSvg(report.entranceEvaluations[0].entranceGeometry, false),
            1040,
            480
          ).catch(() => '')
        : Promise.resolve('')
    ]);

  let qrDataUrl = '';
  try {
    const QRCode = await import('qrcode');
    qrDataUrl = await QRCode.toDataURL(
      `https://vedic-wisdom-coral.vercel.app/?report=${report.reportId}&score=${report.overallScore}&mode=${report.mode}`,
      { width: 120, margin: 1, color: { dark: '#4A0E17', light: '#FFFFFF' } }
    );
  } catch {
    qrDataUrl = '';
  }

  const startNewPage = (): number => {
    doc.addPage();
    stampPageDecorations(doc, report.reportId, true);
    return 20;
  };

  const drawSectionBar = (title: string, yPos: number): number => {
    doc.setFillColor(74, 14, 23);
    doc.roundedRect(margin, yPos, contentWidth, 9.5, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(250, 246, 240);
    doc.text(title, margin + 4, yPos + 6.3);
    return yPos + 13;
  };

  // =========================================================================
  // PAGE 1: EXECUTIVE SUMMARY DASHBOARD (page-break-after immediately after)
  // =========================================================================
  stampPageDecorations(doc, report.reportId, false);

  doc.setFillColor(74, 14, 23);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(212, 175, 55);
  doc.rect(0, 34, pageWidth, 1.4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17.5);
  doc.setTextColor(243, 229, 171);
  doc.text('VastuVeda AI  —  Vedic Wisdom', margin, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(250, 246, 240);
  doc.text('Vedic Vastu Shastra  •  32-Pada Vastu Purusha Mandala  •  16-Zone Panchtatva Dossier', margin, 21);

  const dateStr = new Date(report.evaluatedAt).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
  doc.setFontSize(7.8);
  doc.setTextColor(212, 175, 55);
  doc.text(
    `Report ID: ${report.reportId}   |   Category: ${categoryName}   |   Date: ${dateStr}   |   WhatsApp: +91 9039757766`,
    margin,
    29
  );

  let y = 40;

  if (clientDisplay) {
    doc.setFillColor(250, 240, 215);
    doc.setDrawColor(184, 134, 40);
    doc.setLineWidth(0.5);
    doc.roundedRect(margin, y, contentWidth, 11.5, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(74, 14, 23);
    doc.text(`Prepared For: ${clientDisplay}`, margin + 4, y + 7.5);
    doc.setFontSize(8.5);
    doc.setTextColor(120, 82, 20);
    doc.text(
      `${sanitizeAsciiPdfText(report.plotGeometry.shapeLabelEn)}  •  ${report.plotGeometry.lengthFt} x ${report.plotGeometry.widthFt} ft`,
      pageWidth - margin - 4,
      y + 7.5,
      { align: 'right' }
    );
    y += 15;
  }

  // Score Banner + Gauge + QR
  doc.setFillColor(255, 253, 248);
  doc.setDrawColor(184, 134, 40);
  doc.setLineWidth(0.55);
  doc.roundedRect(margin, y, contentWidth, 42, 3, 3, 'FD');

  if (gaugePng) {
    doc.addImage(gaugePng, 'PNG', margin + 3, y + 3, 52, 35, undefined, 'FAST');
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(74, 14, 23);
  doc.text(sanitizeAsciiPdfText(report.gradeEn), margin + 58, y + 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(59, 36, 16);
  const sumWrapped = doc.splitTextToSize(sanitizeAsciiPdfText(report.summaryEn), qrDataUrl ? 88 : 112);
  doc.text(sumWrapped.slice(0, 5), margin + 58, y + 17.5);

  if (qrDataUrl) {
    doc.addImage(qrDataUrl, 'PNG', pageWidth - margin - 31, y + 4.5, 27, 27, undefined, 'FAST');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(5.5);
    doc.setTextColor(74, 14, 23);
    doc.text('REPORT REFERENCE', pageWidth - margin - 17.5, y + 36, { align: 'center' });
  }
  y += 47;

  // Top 3 Key Takeaways on Page 1
  doc.setFillColor(255, 253, 248);
  doc.setDrawColor(212, 175, 55);
  doc.roundedRect(margin, y, contentWidth, 48, 2.5, 2.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(74, 14, 23);
  doc.text('TOP 3 KEY TAKEAWAYS (EXECUTIVE HIGHLIGHTS)', margin + 4, y + 7);
  let ty = y + 13;
  report.topTakeawaysEn.slice(0, 3).forEach((t, idx) => {
    const lines = doc.splitTextToSize(`${idx + 1}. ${sanitizeAsciiPdfText(t)}`, contentWidth - 10);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(45, 30, 15);
    doc.text(lines.slice(0, 2), margin + 4.5, ty);
    ty += lines.slice(0, 2).length * 4 + 2.5;
  });
  y += 52;

  // Traffic-Light Room Status Summary Grid on Page 1
  doc.setFillColor(255, 253, 248);
  doc.setDrawColor(212, 175, 55);
  doc.roundedRect(margin, y, contentWidth, 50, 2.5, 2.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(74, 14, 23);
  doc.text('TRAFFIC-LIGHT ROOM STATUS OVERVIEW', margin + 4, y + 7);

  const colW = (contentWidth - 12) / 3;
  const renderBucket = (title: string, items: EvaluatedItem[], colIdx: number, rgb: [number, number, number]) => {
    const bx = margin + 4 + colIdx * (colW + 2);
    doc.setFillColor(rgb[0], rgb[1], rgb[2]);
    doc.roundedRect(bx, y + 11, colW, 7, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.3);
    doc.setTextColor(255, 255, 255);
    doc.text(`${title} (${items.length})`, bx + 2.5, y + 15.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(45, 30, 15);
    const listText = items.slice(0, 6).map((it) => `• ${sanitizeAsciiPdfText(it.nameEn)}`);
    if (items.length > 6) listText.push(`+ ${items.length - 6} more`);
    if (listText.length === 0) listText.push('None');
    doc.text(listText, bx + 2, y + 23);
  };
  renderBucket('EXCELLENT / BALANCED', report.balancedItems, 0, [5, 150, 105]);
  renderBucket('MODERATE / NEUTRAL', report.attentionItems, 1, [217, 119, 6]);
  renderBucket('PRIORITY / IMBALANCED', report.defectItems, 2, [225, 29, 72]);
  y += 55;

  // Quick 32-Pada Verdict Banner on Page 1
  doc.setFillColor(250, 240, 215);
  doc.setDrawColor(184, 134, 40);
  doc.roundedRect(margin, y, contentWidth, 24, 2.5, 2.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(74, 14, 23);
  doc.text('32-PADA MAIN ENTRANCE QUICK VERDICT', margin + 4, y + 7);
  const ent0 = report.entranceEvaluations[0];
  const verdictLine = ent0
    ? `${sanitizeAsciiPdfText(ent0.directionNameEn)} (${Math.round(ent0.degrees)} deg) | Width: ${
        ent0.entranceGeometry?.doorWidthFt || 3.5
      } ft | Padas: ${(ent0.touchedPadas || [])
        .map((p) => `${p.code} ${p.devtaName} (${p.overlapPercent || 100}% - ${p.isBeneficial ? 'Auspicious' : 'Imbalanced'})`)
        .join(', ')}`
    : 'Tag Main Entrance to view exact 32-Pada Vastu Purusha Mandala door overlap percentages.';
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(59, 36, 16);
  doc.text(doc.splitTextToSize(sanitizeAsciiPdfText(verdictLine), contentWidth - 8).slice(0, 3), margin + 4, y + 13);

  // =========================================================================
  // PAGE 2: VISUAL ANALYTICS CHARTS (3 Pure-SVG Charts)
  // =========================================================================
  y = startNewPage();
  y = drawSectionBar('SPATIAL ANALYTICS DASHBOARD (16 ZONES, PANCHTATVA & 32-PADA)', y);

  if (bar16Png) {
    doc.addImage(bar16Png, 'PNG', margin, y, contentWidth, 84, undefined, 'FAST');
    y += 88;
  }
  if (panchtatvaPng) {
    doc.addImage(panchtatvaPng, 'PNG', margin, y, contentWidth, 82, undefined, 'FAST');
    y += 86;
  }
  if (entranceArcPng) {
    doc.addImage(entranceArcPng, 'PNG', margin, y, contentWidth, 74, undefined, 'FAST');
  }

  // =========================================================================
  // PAGE 3: 32-PADA VASTU PURUSHA MANDALA ENTRANCE DEEP DIVE
  // =========================================================================
  y = startNewPage();
  y = drawSectionBar('MAIN ENTRANCE 32-PADA VASTU PURUSHA MANDALA EVALUATION', y);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.8);
  doc.setTextColor(74, 14, 23);
  doc.text(
    'Classical Principle: Only N3, N4, E3, E4, S3, S4, W3, and W4 are auspicious thresholds. Remaining 24 Padas create directional imbalances.',
    margin,
    y
  );
  y += 6;

  if (report.entranceEvaluations.length > 0) {
    for (const ent of report.entranceEvaluations) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.2);
      doc.setTextColor(74, 14, 23);
      doc.text(
        `${sanitizeAsciiPdfText(ent.nameEn)} - ${sanitizeAsciiPdfText(ent.directionNameEn)} (${Math.round(ent.degrees)} deg)  |  Door Width: ${
          ent.entranceGeometry?.doorWidthFt || 3.5
        } ft (${ent.entranceGeometry?.angularSpanDeg || 13} deg span)`,
        margin,
        y
      );
      y += 6;

      for (const p of ent.touchedPadas || []) {
        const charText = `Characteristics: ${sanitizeAsciiPdfText(p.characteristicsEn)}`;
        const effText = `${p.isBeneficial ? 'Benefit' : 'Effect / Imbalance'}: ${sanitizeAsciiPdfText(p.effectEn)}`;
        const charLines = doc.splitTextToSize(charText, contentWidth - 10);
        const effLines = doc.splitTextToSize(effText, contentWidth - 10);
        const cardH = 17 + charLines.length * 3.8 + effLines.length * 3.8;

        if (y + cardH > maxBodyY) {
          y = startNewPage();
        }
        doc.setFillColor(p.isBeneficial ? 236 : 254, p.isBeneficial ? 253 : 242, p.isBeneficial ? 245 : 242);
        doc.setDrawColor(p.isBeneficial ? 16 : 220, p.isBeneficial ? 185 : 38, p.isBeneficial ? 129 : 38);
        doc.setLineWidth(0.5);
        doc.roundedRect(margin, y, contentWidth, cardH, 2.5, 2.5, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(74, 14, 23);
        doc.text(
          `${p.code} - ${p.devtaName}  (${p.quadrant} Quadrant | ${p.degreeRange} | Overlap: ${p.overlapPercent || 100}%)`,
          margin + 4,
          y + 6.5
        );

        doc.setFillColor(p.isBeneficial ? 5 : 190, p.isBeneficial ? 150 : 18, p.isBeneficial ? 105 : 60);
        doc.roundedRect(pageWidth - margin - 40, y + 2.5, 36, 5.5, 1.5, 1.5, 'F');
        doc.setFontSize(6.5);
        doc.setTextColor(255, 255, 255);
        doc.text(p.isBeneficial ? 'AUSPICIOUS' : 'IMBALANCED', pageWidth - margin - 22, y + 6.2, { align: 'center' });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.6);
        doc.setTextColor(45, 45, 45);
        doc.text(charLines, margin + 4, y + 12.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(p.isBeneficial ? 6 : 153, p.isBeneficial ? 78 : 27, p.isBeneficial ? 59 : 27);
        doc.text(effLines, margin + 4, y + 13.5 + charLines.length * 3.8);

        y += cardH + 4;
      }
    }
  } else {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text('Main Entrance was not tagged in this run. Tag Main Entrance to calculate 32-Pada door overlap percentages.', margin, y + 6);
  }

  // =========================================================================
  // PAGE 4: PLOT GEOMETRY, BRAHMASTHAN & ELEMENTAL DISTRIBUTION
  // =========================================================================
  y = startNewPage();
  y = drawSectionBar('PLOT GEOMETRY, BRAHMASTHAN CENTROID & CORNER DIAGNOSTICS', y);

  if (plotGeoPng) {
    doc.addImage(plotGeoPng, 'PNG', margin, y, contentWidth, 92, undefined, 'FAST');
    y += 97;
  }

  doc.setFillColor(255, 253, 248);
  doc.setDrawColor(184, 134, 40);
  doc.roundedRect(margin, y, contentWidth, 34, 2.5, 2.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(74, 14, 23);
  doc.text('GEOMETRIC CENTROID & BOUNDING SUMMARY', margin + 4, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(50, 35, 20);
  doc.text(doc.splitTextToSize(sanitizeAsciiPdfText(report.plotGeometry.summaryEn), contentWidth - 8), margin + 4, y + 13);
  y += 39;

  doc.setFillColor(250, 240, 215);
  doc.roundedRect(margin, y, contentWidth, 42, 2.5, 2.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(74, 14, 23);
  doc.text('PLOT QUANTITATIVE METRICS & ELEMENT SCORE TABLE', margin + 4, y + 7);
  let ey = y + 13;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.text(
    `Shape: ${sanitizeAsciiPdfText(report.plotGeometry.shapeLabelEn)} | Dimensions: ${report.plotGeometry.lengthFt} x ${report.plotGeometry.widthFt} ft (${report.plotGeometry.areaSqFt} sq.ft) | Aspect Ratio: ${report.plotGeometry.aspectRatio}:1`,
    margin + 4,
    ey
  );
  ey += 6;
  doc.text(
    `Deficient Zones (<0.78x): ${report.plotGeometry.deficientZones.join(', ') || 'None'}   |   Extended Zones (>1.25x): ${report.plotGeometry.extendedZones.join(', ') || 'None'}`,
    margin + 4,
    ey
  );
  ey += 8;
  report.panchtatvaBalance.forEach((el, i) => {
    const col = i % 2 === 0 ? margin + 4 : margin + contentWidth / 2 + 2;
    const rowY = ey + Math.floor(i / 2) * 5.2;
    doc.text(`• ${sanitizeAsciiPdfText(el.nameEn)} Element: ${el.score}/100 (${el.sharePct}% share • ${sanitizeAsciiPdfText(el.statusEn)})`, col, rowY);
  });

  // =========================================================================
  // PAGES 5-12: COMPLETE 16 VEDIC ZONES BREAKDOWN (2 Zones Per Page = 8 Pages)
  // =========================================================================
  for (let i = 0; i < report.zone16Breakdown.length; i += 2) {
    y = startNewPage();
    y = drawSectionBar(`16 VEDIC VASTU ZONES BREAKDOWN  —  ZONES ${i + 1} & ${Math.min(i + 2, 16)} OF 16`, y);

    const pair = report.zone16Breakdown.slice(i, i + 2);
    for (const z of pair) {
      const boxH = 104;
      doc.setFillColor(255, 253, 248);
      doc.setDrawColor(184, 134, 40);
      doc.setLineWidth(0.5);
      doc.roundedRect(margin, y, contentWidth, boxH, 3, 3, 'FD');

      // Zone Header Strip
      doc.setFillColor(250, 240, 215);
      doc.roundedRect(margin + 2, y + 2, contentWidth - 4, 16, 2, 2, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11.5);
      doc.setTextColor(74, 14, 23);
      doc.text(`${z.code}  —  ${sanitizeAsciiPdfText(z.nameEn)}`, margin + 6, y + 9);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(120, 82, 20);
      doc.text(`Degree Span: ${z.degreeRange}   |   Presiding Element: ${z.element}   |   Plot Geometry Ratio: ${z.geometryRatio}x (${z.geometryStatus.toUpperCase()})`, margin + 6, y + 15);

      // Score Pill
      const scColor: [number, number, number] = z.score >= 70 ? [5, 150, 105] : z.score >= 50 ? [217, 119, 6] : [190, 18, 60];
      doc.setFillColor(scColor[0], scColor[1], scColor[2]);
      doc.roundedRect(pageWidth - margin - 32, y + 5, 26, 9, 2, 2, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(255, 255, 255);
      doc.text(`${z.score}/100`, pageWidth - margin - 19, y + 11, { align: 'center' });

      // Body sections inside zone card
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(74, 14, 23);
      doc.text('Classical Directional Attributes & Energetic Role:', margin + 6, y + 27);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(45, 30, 15);
      const attrLines = doc.splitTextToSize(sanitizeAsciiPdfText(z.attributeEn), contentWidth - 12);
      doc.text(attrLines, margin + 6, y + 33);

      doc.setFillColor(248, 244, 236);
      doc.setDrawColor(222, 192, 124);
      doc.roundedRect(margin + 6, y + 58, contentWidth - 12, 20, 2, 2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(74, 14, 23);
      doc.text('Optimal Functional Placement:', margin + 10, y + 64.5);
      doc.setFont('helvetica', 'normal');
      doc.text(doc.splitTextToSize(sanitizeAsciiPdfText(z.idealUseEn), contentWidth - 20), margin + 10, y + 70.5);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(95, 70, 40);
      doc.text(
        z.geometryStatus === 'deficient'
          ? 'Spatial Note: Zone exhibits geometric contraction/cut — strengthen via Vedic element & energized article alignment.'
          : z.geometryStatus === 'extended'
          ? 'Spatial Note: Zone exhibits angular projection — harmonize activity load & elemental color balance.'
          : 'Spatial Note: Zone maintains balanced radial proportions relative to the Brahmasthan centroid.',
        margin + 6,
        y + 90
      );

      y += boxH + 10;
    }
  }

  // =========================================================================
  // ANNOTATED FLOOR PLAN PAGE (if provided)
  // =========================================================================
  if (report.floorPlanImageUrl) {
    y = startNewPage();
    y = drawSectionBar('ANNOTATED 16-ZONE FLOOR PLAN OVERLAY', y);
    try {
      const props = doc.getImageProperties(report.floorPlanImageUrl);
      const maxW = contentWidth;
      const maxH = 225;
      const ratio = props?.width && props?.height ? props.width / props.height : maxW / 165;
      let drawW = maxW;
      let drawH = drawW / ratio;
      if (drawH > maxH) {
        drawH = maxH;
        drawW = drawH * ratio;
      }
      const xOffset = margin + (contentWidth - drawW) / 2;
      const imgType = report.floorPlanImageUrl.startsWith('data:image/png') ? 'PNG' : 'JPEG';
      doc.addImage(report.floorPlanImageUrl, imgType, xOffset, y, drawW, drawH, undefined, 'FAST');
    } catch {
      try {
        doc.addImage(report.floorPlanImageUrl, 'JPEG', margin, y, contentWidth, 140, undefined, 'FAST');
      } catch {
        // Ignore invalid image encoding
      }
    }
  }

  // =========================================================================
  // PAGES 13-17: ROOM-BY-ROOM TAGGED DIAGNOSTICS (Never cut across pages!)
  // =========================================================================
  y = startNewPage();
  y = drawSectionBar('ROOM-BY-ROOM TAGGED SPATIAL AUDIT', y);

  const allItems = [...report.defectItems, ...report.attentionItems, ...report.balancedItems];
  for (const item of allItems) {
    const diagText = sanitizeAsciiPdfText(item.diagnosticEn);
    const diagLines = doc.splitTextToSize(diagText, contentWidth - 10);
    const elementText = `Panchtatva: ${sanitizeAsciiPdfText(item.panchtatvaConflictEn)}`;
    const colorText = `Color Harmony: ${sanitizeAsciiPdfText(item.colorBalancingEn)}`;
    const elLines = doc.splitTextToSize(elementText, contentWidth / 2 - 8);
    const colLines = doc.splitTextToSize(colorText, contentWidth / 2 - 8);
    const cardH = 22 + diagLines.length * 4 + Math.max(elLines.length, colLines.length) * 3.8;

    if (y + cardH > maxBodyY) {
      y = startNewPage();
    }

    const borderRgb: [number, number, number] =
      item.status === 'balanced' ? [5, 150, 105] : item.status === 'needs_attention' ? [217, 119, 6] : [190, 18, 60];

    doc.setFillColor(255, 253, 248);
    doc.setDrawColor(borderRgb[0], borderRgb[1], borderRgb[2]);
    doc.setLineWidth(0.5);
    doc.roundedRect(margin, y, contentWidth, cardH, 2.5, 2.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(74, 14, 23);
    doc.text(
      `${sanitizeAsciiPdfText(item.nameEn)}  —  ${sanitizeAsciiPdfText(item.directionNameEn)} (${Math.round(item.degrees)} deg)`,
      margin + 4,
      y + 7
    );

    doc.setFillColor(borderRgb[0], borderRgb[1], borderRgb[2]);
    doc.roundedRect(pageWidth - margin - 34, y + 3, 30, 5.5, 1.5, 1.5, 'F');
    doc.setFontSize(6.5);
    doc.setTextColor(255, 255, 255);
    doc.text(
      item.status === 'balanced' ? 'AUSPICIOUS' : item.status === 'needs_attention' ? 'NEUTRAL' : 'IMBALANCED',
      pageWidth - margin - 19,
      y + 6.7,
      { align: 'center' }
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(45, 30, 15);
    doc.text(diagLines, margin + 4, y + 13);

    const gridY = y + 15 + diagLines.length * 4;
    doc.setFontSize(7.2);
    doc.setTextColor(74, 14, 23);
    doc.text(elLines, margin + 4, gridY);
    doc.text(colLines, margin + contentWidth / 2 + 2, gridY);

    y += cardH + 5;
  }

  // =========================================================================
  // PENULTIMATE PAGE: VEDIC SPATIAL HARMONY PRINCIPLES
  // =========================================================================
  y = startNewPage();
  y = drawSectionBar('VEDIC SPATIAL HARMONY PRINCIPLES & METHODOLOGY', y);

  for (const pr of CLASSICAL_PRINCIPLES_EN) {
    const bodyLines = doc.splitTextToSize(pr.body, contentWidth - 10);
    const h = 14 + bodyLines.length * 4.2;
    doc.setFillColor(255, 253, 248);
    doc.setDrawColor(212, 175, 55);
    doc.roundedRect(margin, y, contentWidth, h, 2.5, 2.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(74, 14, 23);
    doc.text(pr.title, margin + 4, y + 6.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(50, 35, 20);
    doc.text(bodyLines, margin + 4, y + 12.5);
    y += h + 5;
  }

  // =========================================================================
  // FINAL PAGE: DIAGNOSTIC SUMMARY & ENERGIZED ARTICLES ADVISORY NOTE
  // =========================================================================
  y = startNewPage();
  y = drawSectionBar('FINAL DIAGNOSTIC SUMMARY & ENERGIZED VASTU ARTICLES ADVISORY', y);

  const renderBulletSection = (title: string, lines: string[], rgb: [number, number, number]) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(rgb[0], rgb[1], rgb[2]);
    doc.text(title, margin, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(45, 30, 15);
    const list = lines.length > 0 ? lines : ['Complete additional zone tags to unlock detailed insights.'];
    for (const l of list.slice(0, 10)) {
      const wrapped = doc.splitTextToSize(`• ${sanitizeAsciiPdfText(l)}`, contentWidth - 6);
      if (y + wrapped.length * 4 > maxBodyY - 60) break;
      doc.text(wrapped, margin + 3, y);
      y += wrapped.length * 4 + 1.2;
    }
    y += 4;
  };

  renderBulletSection('1. Well-Balanced & Auspicious Highlights (No Changes Needed):', report.expertAdvice.wellBalancedEn, [5, 150, 105]);
  renderBulletSection('2. Priority Zones Requiring Vedic Vastu Balancing:', report.expertAdvice.treatmentNeededEn, [190, 18, 60]);

  const advisoryLines = doc.splitTextToSize(ADVISORY_EN, contentWidth - 10);
  const advisoryH = 38 + advisoryLines.length * 4.2;
  if (y + advisoryH > maxBodyY) {
    y = startNewPage();
  }

  doc.setFillColor(250, 240, 215);
  doc.setDrawColor(184, 134, 40);
  doc.setLineWidth(0.75);
  doc.roundedRect(margin, y, contentWidth, advisoryH, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(74, 14, 23);
  doc.text('IMPORTANT ADVISORY NOTE (ENERGIZED VASTU ARTICLES & GUIDANCE)', margin + 5, y + 7.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(59, 36, 16);
  doc.text(advisoryLines, margin + 5, y + 14);

  // 1-Tap Clickable WhatsApp Button inside PDF
  const btnY = y + advisoryH - 15;
  doc.setFillColor(5, 150, 105);
  doc.roundedRect(margin + 5, btnY, 118, 10, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(255, 255, 255);
  doc.text('1-Tap WhatsApp Desk: +91 9039757766 (Vedic Wisdom)', margin + 10, btnY + 6.5);

  const waInquiryUrl = `https://wa.me/919039757766?text=${encodeURIComponent(
    `Hello Vedic Wisdom Specialist Desk, I am ${clientDisplay || 'a client'}. For Report ${report.reportId} (Score: ${report.overallScore}/100), I need verified energized Vastu articles and guidance.`
  )}`;
  doc.link(margin + 5, btnY, 118, 10, { url: waInquiryUrl });

  stampFooterAndPageNumbers(doc);
  doc.save(`VastuVeda-AI-${catMeta ? catMeta.id : report.mode}-EN-${report.reportId}.pdf`);
}
