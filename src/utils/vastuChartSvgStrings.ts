import type {
  Zone16ScoreItem,
  PanchtatvaBalanceItem,
  EntranceGeometryResult,
  PlotGeometryAnalysis
} from '../data/comprehensiveVastuEngine';
import { get32EntrancePada } from '../data/comprehensiveVastuEngine';

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function buildScoreGaugeSvg(score: number, isHi: boolean = false): string {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const color = clamped >= 75 ? '#1B6B50' : clamped >= 55 ? '#B88628' : '#C84B31';
  const r = 46;
  const cx = 64;
  const cy = 62;
  const startAngle = Math.PI;
  const endAngle = Math.PI + (clamped / 100) * Math.PI;
  const x0 = cx + r * Math.cos(startAngle);
  const y0 = cy + r * Math.sin(startAngle);
  const x1 = cx + r * Math.cos(endAngle);
  const y1 = cy + r * Math.sin(endAngle);
  const largeArc = clamped > 50 ? 1 : 0;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 84" width="128" height="84">
    <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="#EFE0C2" stroke-width="11" stroke-linecap="round" />
    <path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${color}" stroke-width="11" stroke-linecap="round" />
    <text x="${cx}" y="${cy - 8}" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="900" fill="#4A2E16">${clamped}</text>
    <text x="${cx}" y="${cy + 7}" text-anchor="middle" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#785A3A">/ 100 ${isHi ? 'स्कोर' : 'HARMONY'}</text>
  </svg>`;
}

export function build16ZoneBarChartSvg(zones: Zone16ScoreItem[], isHi: boolean = false): string {
  const width = 660;
  const height = 240;
  const padL = 42;
  const padR = 18;
  const padT = 36;
  const padB = 42;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;
  const barStep = chartW / 16;
  const barW = Math.max(18, barStep * 0.62);

  // Ideal Balance Band: 70 to 100
  const idealTopY = padT;
  const idealBotY = padT + chartH * (1 - 70 / 100);
  const idealH = idealBotY - idealTopY;

  const barsSvg = zones
    .map((z, idx) => {
      const bx = padL + idx * barStep + (barStep - barW) / 2;
      const bh = (z.score / 100) * chartH;
      const by = padT + chartH - bh;
      const fill = z.score >= 75 ? '#1B6B50' : z.score >= 55 ? '#D4A23E' : '#C84B31';
      return `
        <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="${fill}" />
        <text x="${(bx + barW / 2).toFixed(1)}" y="${(by - 4).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#4A2E16">${z.score}</text>
        <text x="${(bx + barW / 2).toFixed(1)}" y="${height - 20}" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="800" fill="#4A2E16">${esc(z.code)}</text>
      `;
    })
    .join('');

  const gridLines = [0, 25, 50, 70, 100]
    .map((val) => {
      const gy = padT + chartH * (1 - val / 100);
      return `
        <line x1="${padL}" y1="${gy.toFixed(1)}" x2="${width - padR}" y2="${gy.toFixed(1)}" stroke="#DEC07C" stroke-width="${val === 70 ? '1.2' : '0.6'}" stroke-dasharray="${val === 70 ? '4 3' : '2 2'}" />
        <text x="${padL - 6}" y="${(gy + 3).toFixed(1)}" text-anchor="end" font-family="sans-serif" font-size="8.5" fill="#785A3A">${val}</text>
      `;
    })
    .join('');

  const title = isHi ? '16 वैदिक वास्तु ज़ोन संतुलन चार्ट' : '16-Zone Vedic Spatial Balance Chart';
  const idealLbl = isHi ? 'आदर्श संतुलन स्तर (70–100)' : 'Ideal Balance Band (70–100)';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    <rect x="0" y="0" width="${width}" height="${height}" rx="14" fill="#FFFDF8" stroke="#DEC07C" stroke-width="1.5" />
    <text x="18" y="22" font-family="sans-serif" font-size="12.5" font-weight="800" fill="#4A2E16">${esc(title)}</text>
    <rect x="${width - 170}" y="10" width="10" height="10" rx="2" fill="#D1FAE5" stroke="#1B6B50" stroke-width="0.8" />
    <text x="${width - 155}" y="18.5" font-family="sans-serif" font-size="9" font-weight="700" fill="#1B6B50">${esc(idealLbl)}</text>
    <rect x="${padL}" y="${idealTopY}" width="${chartW}" height="${idealH.toFixed(1)}" fill="#ECFDF5" opacity="0.7" />
    ${gridLines}
    ${barsSvg}
    <g transform="translate(${padL}, ${height - 7})">
      <rect x="0" y="-7" width="8" height="8" rx="2" fill="#1B6B50" />
      <text x="12" y="0" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#4A2E16">${isHi ? 'उत्तम (75+)' : 'Uttam (75+)'}</text>
      <rect x="85" y="-7" width="8" height="8" rx="2" fill="#D4A23E" />
      <text x="97" y="0" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#4A2E16">${isHi ? 'सामान्य (55–74)' : 'Samanya (55–74)'}</text>
      <rect x="195" y="-7" width="8" height="8" rx="2" fill="#C84B31" />
      <text x="207" y="0" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#4A2E16">${esc(isHi ? 'ध्यान योग्य (<55)' : 'Dhyan Yogya (<55)')}</text>
    </g>
  </svg>`;
}

export function buildPanchtatvaRingChartSvg(elements: PanchtatvaBalanceItem[], isHi: boolean = false): string {
  const width = 420;
  const height = 210;
  const cx = 104;
  const cy = 114;
  const r = 58;
  const circ = 2 * Math.PI * r;

  let cumulativePct = 0;
  const rings = elements
    .map((el) => {
      const dashLen = (el.sharePct / 100) * circ;
      const offset = -(cumulativePct / 100) * circ;
      cumulativePct += el.sharePct;
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${el.colorHex}" stroke-width="22" stroke-dasharray="${dashLen.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" transform="rotate(-90 ${cx} ${cy})" />`;
    })
    .join('');

  const avgScore = Math.round(elements.reduce((s, e) => s + e.score, 0) / Math.max(1, elements.length));

  const legend = elements
    .map((el, i) => {
      const ly = 54 + i * 28;
      const lbl = isHi ? el.nameHi : el.nameEn;
      return `
        <rect x="196" y="${ly - 9}" width="11" height="11" rx="3" fill="${el.colorHex}" />
        <text x="213" y="${ly}" font-family="sans-serif" font-size="10.5" font-weight="700" fill="#4A2E16">${esc(lbl)}</text>
        <text x="400" y="${ly}" text-anchor="end" font-family="sans-serif" font-size="10.5" font-weight="800" fill="#3B2410">${el.score}%</text>
        <rect x="213" y="${ly + 4}" width="187" height="4.5" rx="2.2" fill="#EFE0C2" />
        <rect x="213" y="${ly + 4}" width="${((el.score / 100) * 187).toFixed(1)}" height="4.5" rx="2.2" fill="${el.colorHex}" />
      `;
    })
    .join('');

  const title = isHi ? 'पंचतत्व (5 तत्व) संतुलन चक्र' : 'Panchtatva (5 Elements) Balance Ring';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    <rect x="0" y="0" width="${width}" height="${height}" rx="14" fill="#FFFDF8" stroke="#DEC07C" stroke-width="1.5" />
    <text x="16" y="23" font-family="sans-serif" font-size="12.5" font-weight="800" fill="#4A2E16">${esc(title)}</text>
    ${rings}
    <circle cx="${cx}" cy="${cy}" r="42" fill="#FFFDF8" />
    <text x="${cx}" y="${cy - 2}" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="900" fill="#4A2E16">${avgScore}%</text>
    <text x="${cx}" y="${cy + 12}" text-anchor="middle" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#785A3A">${isHi ? 'तत्व संतुलन' : 'BALANCE'}</text>
    ${legend}
  </svg>`;
}

export function buildEntrance32PadaArcSvg(
  entrance: EntranceGeometryResult,
  isHi: boolean = false
): string {
  const width = 440;
  const height = 210;
  const cx = 122;
  const cy = 148;
  const outerR = 94;
  const innerR = 46;

  // Show 6 consecutive 11.25° Padas centered around entrance.centerDeg
  const centerIdx = Math.floor(entrance.centerDeg / 11.25) % 32;
  const displayIndices = [-2, -1, 0, 1, 2].map((d) => (centerIdx + d + 32) % 32);

  // Map displayIndices across a wide readable 150° visual fan (from -75° to +75° around top 12-o'clock)
  const sectorDegVisual = 30; // each 11.25° Pada rendered as 30° wedge for super clear readability
  const scaleFactor = sectorDegVisual / 11.25;

  const wedges = displayIndices
    .map((pIdx, slotIdx) => {
      const p = get32EntrancePada(pIdx * 11.25 + 1);
      const a0Deg = -75 + slotIdx * sectorDegVisual;
      const a1Deg = a0Deg + sectorDegVisual;
      const a0 = ((a0Deg - 90) * Math.PI) / 180;
      const a1 = ((a1Deg - 90) * Math.PI) / 180;

      const x0o = cx + outerR * Math.cos(a0);
      const y0o = cy + outerR * Math.sin(a0);
      const x1o = cx + outerR * Math.cos(a1);
      const y1o = cy + outerR * Math.sin(a1);
      const x1i = cx + innerR * Math.cos(a1);
      const y1i = cy + innerR * Math.sin(a1);
      const x0i = cx + innerR * Math.cos(a0);
      const y0i = cy + innerR * Math.sin(a0);

      const fill = p.isBeneficial ? '#D1FAE5' : '#FEE2E2';
      const stroke = p.isBeneficial ? '#1B6B50' : '#C84B31';
      const midRad = (((a0Deg + a1Deg) / 2 - 90) * Math.PI) / 180;
      const lx = cx + ((outerR + innerR) / 2 + 4) * Math.cos(midRad);
      const ly = cy + ((outerR + innerR) / 2 + 4) * Math.sin(midRad);

      return `
        <path d="M ${x0o.toFixed(1)} ${y0o.toFixed(1)} A ${outerR} ${outerR} 0 0 1 ${x1o.toFixed(1)} ${y1o.toFixed(1)} L ${x1i.toFixed(1)} ${y1i.toFixed(1)} A ${innerR} ${innerR} 0 0 0 ${x0i.toFixed(1)} ${y0i.toFixed(1)} Z" fill="${fill}" stroke="${stroke}" stroke-width="1.2" />
        <text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="800" fill="#4A2E16">${esc(p.code)}</text>
      `;
    })
    .join('');

  // Door Span Arc Overlay relative to centerIdx center
  const centerPadaMidDeg = centerIdx * 11.25 + 5.625;
  let deltaFromCenterPada = entrance.centerDeg - centerPadaMidDeg;
  if (deltaFromCenterPada > 180) deltaFromCenterPada -= 360;
  if (deltaFromCenterPada < -180) deltaFromCenterPada += 360;

  const visualCenterAngle = deltaFromCenterPada * scaleFactor;
  const visualHalfSpan = Math.min(72, (entrance.angularSpanDeg / 2) * scaleFactor);
  const dA0 = ((visualCenterAngle - visualHalfSpan - 90) * Math.PI) / 180;
  const dA1 = ((visualCenterAngle + visualHalfSpan - 90) * Math.PI) / 180;
  const doorR = outerR + 8;
  const dx0 = cx + doorR * Math.cos(dA0);
  const dy0 = cy + doorR * Math.sin(dA0);
  const dx1 = cx + doorR * Math.cos(dA1);
  const dy1 = cy + doorR * Math.sin(dA1);

  const overlapList = entrance.padas
    .map((p, idx) => {
      const py = 58 + idx * 36;
      const badgeBg = p.isBeneficial ? '#1B6B50' : '#C84B31';
      return `
        <rect x="242" y="${py - 12}" width="184" height="30" rx="7" fill="#FAF0D7" stroke="${badgeBg}" stroke-width="1" />
        <text x="250" y="${py}" font-family="sans-serif" font-size="10" font-weight="800" fill="#4A2E16">${esc(p.code)} – ${esc(isHi ? p.devtaNameHi : p.devtaName)}</text>
        <text x="418" y="${py}" text-anchor="end" font-family="sans-serif" font-size="10.5" font-weight="900" fill="${badgeBg}">${p.overlapPercent}%</text>
        <text x="250" y="${py + 12}" font-family="sans-serif" font-size="8.2" font-weight="700" fill="${badgeBg}">${p.isBeneficial ? (isHi ? 'लाभदायक पद (Beneficial)' : 'Beneficial Pada') : (isHi ? 'हानिकारक पद (Imbalanced)' : 'Imbalanced Pada')}</text>
      `;
    })
    .join('');

  const title = isHi
    ? `मुख्य द्वार 32-पद आर्क (${entrance.doorWidthFt} फीट • ${entrance.centerDeg}°)`
    : `Main Entrance 32-Pada Arc (${entrance.doorWidthFt} ft • ${entrance.centerDeg}°)`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    <rect x="0" y="0" width="${width}" height="${height}" rx="14" fill="#FFFDF8" stroke="#DEC07C" stroke-width="1.5" />
    <text x="16" y="22" font-family="sans-serif" font-size="12" font-weight="800" fill="#4A2E16">${esc(title)}</text>
    ${wedges}
    <path d="M ${dx0.toFixed(1)} ${dy0.toFixed(1)} A ${doorR} ${doorR} 0 0 1 ${dx1.toFixed(1)} ${dy1.toFixed(1)}" fill="none" stroke="#B88628" stroke-width="6" stroke-linecap="round" />
    <text x="${cx}" y="${cy - 8}" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="900" fill="#4A2E16">${entrance.centerDeg}°</text>
    <text x="${cx}" y="${cy + 6}" text-anchor="middle" font-family="sans-serif" font-size="8" font-weight="700" fill="#B88628">${isHi ? 'द्वार विस्तार:' : 'Span:'} ${entrance.angularSpanDeg}°</text>
    <text x="${cx}" y="${height - 12}" text-anchor="middle" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#1B6B50">${isHi ? 'शुभ संगति:' : 'Beneficial:'} ${entrance.beneficialOverlapPct}%</text>
    ${overlapList}
  </svg>`;
}

export function buildPlotGeometrySvg(plot: PlotGeometryAnalysis, isHi: boolean = false): string {
  const width = 260;
  const height = 180;
  const polyStr = plot.polygonPoints.map((p) => `${(p.x * 1.4 + 60).toFixed(1)},${(p.y * 1.3 + 22).toFixed(1)}`).join(' ');
  const cx = (plot.centroidPct.x * 1.4 + 60).toFixed(1);
  const cy = (plot.centroidPct.y * 1.3 + 22).toFixed(1);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    <rect x="0" y="0" width="${width}" height="${height}" rx="12" fill="#FFFDF8" stroke="#DEC07C" stroke-width="1.5" />
    <text x="130" y="16" text-anchor="middle" font-family="sans-serif" font-size="9.5" font-weight="800" fill="#4A2E16">${isHi ? 'उत्तर (N) ↑' : 'NORTH (N) ↑'}</text>
    <polygon points="${polyStr}" fill="#FAF0D7" stroke="#B88628" stroke-width="2" />
    <circle cx="${cx}" cy="${cy}" r="5" fill="#4A0E17" />
    <circle cx="${cx}" cy="${cy}" r="11" fill="none" stroke="#B88628" stroke-width="1.2" stroke-dasharray="2 2" />
    <text x="${cx}" y="${(Number(cy) + 21).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="8" font-weight="800" fill="#4A0E17">${isHi ? 'ब्रह्मस्थान' : 'Brahmasthan'}</text>
    <text x="130" y="170" text-anchor="middle" font-family="sans-serif" font-size="8.5" font-weight="700" fill="#3B2410">${plot.lengthFt} × ${plot.widthFt} ft (${plot.areaSqFt} sq.ft)</text>
  </svg>`;
}

export function buildVastuMandalaWatermarkSvg(): string {
  const size = 400;
  const c = 200;
  const pad = 28;
  const inner = size - pad * 2;
  const step9 = inner / 9;

  const gridLines: string[] = [];
  for (let i = 0; i <= 9; i++) {
    const pos = pad + i * step9;
    gridLines.push(
      `<line x1="${pos.toFixed(1)}" y1="${pad}" x2="${pos.toFixed(1)}" y2="${size - pad}" stroke="#B88628" stroke-width="${i === 0 || i === 9 || i === 3 || i === 6 ? '1.6' : '0.8'}" />`
    );
    gridLines.push(
      `<line x1="${pad}" y1="${pos.toFixed(1)}" x2="${size - pad}" y2="${pos.toFixed(1)}" stroke="#B88628" stroke-width="${i === 0 || i === 9 || i === 3 || i === 6 ? '1.6' : '0.8'}" />`
    );
  }

  const radialTicks: string[] = [];
  for (let i = 0; i < 32; i++) {
    const a = (i * 11.25 * Math.PI) / 180;
    const x1 = c + 162 * Math.cos(a);
    const y1 = c + 162 * Math.sin(a);
    const x2 = c + 184 * Math.cos(a);
    const y2 = c + 184 * Math.sin(a);
    radialTicks.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#B88628" stroke-width="1" />`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
    <circle cx="${c}" cy="${c}" r="184" fill="none" stroke="#B88628" stroke-width="2" />
    <circle cx="${c}" cy="${c}" r="162" fill="none" stroke="#B88628" stroke-width="1.2" />
    ${radialTicks.join('')}
    ${gridLines.join('')}
    <polygon points="${c},52 ${size - 52},${c} ${c},${size - 52} 52,${c}" fill="none" stroke="#B88628" stroke-width="1.4" />
    <circle cx="${c}" cy="${c}" r="38" fill="none" stroke="#B88628" stroke-width="1.6" />
    <text x="${c}" y="${c + 6}" text-anchor="middle" font-family="serif" font-size="18" font-weight="bold" fill="#B88628">VASTUVEDA</text>
  </svg>`;
}

export async function svgStringToPngDataUrl(
  svgString: string,
  widthPx: number,
  heightPx: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = widthPx;
        canvas.height = heightPx;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Canvas 2D unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, widthPx, heightPx);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/png'));
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}
