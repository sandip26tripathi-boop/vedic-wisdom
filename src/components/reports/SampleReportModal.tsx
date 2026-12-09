import React from 'react';
import {
  X,
  Compass,
  Download,
  CheckCircle,
  ShieldCheck,
  Eye,
  Building,
  DoorOpen
} from 'lucide-react';
import { Language } from '../../types/index.ts';

interface SampleReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLang?: Language;
}

export const SampleReportModal: React.FC<SampleReportModalProps> = ({
  isOpen,
  onClose,
  currentLang = 'en'
}) => {
  const isHi = currentLang === 'hi';
  if (!isOpen) return null;

  const handleDownloadSample = () => {
    const sampleText =
      `=== VASTUVEDA AI — VEDIC WISDOM WATERMARKED SAMPLE ===\n` +
      `Document Type: 16-Zone Spatial Vastu & 32-Pada Entrance Blueprint (Sample)\n` +
      `Prepared By: VastuVeda AI — Vedic Wisdom (+91 9039757766)\n` +
      `Methodology: Classical Vedic Vastu Shastra & Complete Zero-Demolition Alignment\n\n` +
      `[1] BRAHMASTHAN (Center Zone): Open space, uncluttered geometry.\n` +
      `[2] NORTH (0° - 15°): Water elemental quadrant; clean flow recommended.\n` +
      `[3] NORTH-EAST (30° - 60°): Ishanya clarity zone; light blue color frequency.\n` +
      `[4] SOUTH-EAST (120° - 150°): Agneya fire quadrant; cooktop alignment.\n` +
      `[5] SOUTH-WEST (210° - 240°): Nairutya stability axis; master bedroom.\n` +
      `[6] 32-PADA MAIN ENTRANCE: N3 Mukhya (64% Auspicious) + N4 Bhallat (36% Auspicious).\n\n` +
      `*Disclaimer: Traditional observational guidance only. Explore at https://vedic-wisdom-coral.vercel.app*`;

    const blob = new Blob([sampleText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'VastuVeda-AI-Sample-Preview.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3B2410]/65 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-3xl bg-[#FDFBF5] rounded-3xl border-2 border-[#C89632] shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-[#3B2410]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sample-report-title"
      >
        <div className="px-6 py-4 border-b border-[#DEC07C] flex items-center justify-between bg-gradient-to-r from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2]">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-[#4A2E16] text-[#F3E5AB]">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h2 id="sample-report-title" className="text-base sm:text-lg font-serif font-bold text-[#4A2E16]">
                {isHi ? 'पारदर्शी 16-ज़ोन एवं 32-पद सैंपल ऑडिट' : 'Sample 16-Zone & 32-Pada Vastu Audit Preview'}
              </h2>
              <p className="text-xs text-[#8B4513] font-semibold">
                VastuVeda AI — Vedic Wisdom • {isHi ? '15-20 पेज पीडीएफ संरचना का पूर्वावलोकन' : 'Preview of your 15–20 Page A4 Dossier'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] hover:bg-[#FAF0D7] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <div className="p-5 rounded-2xl bg-[#FFFDF8] border border-[#DEC07C] relative overflow-hidden">
            <div className="flex items-center space-x-2 text-xs font-bold text-[#4A2E16] mb-3">
              <Building className="w-4 h-4 text-[#B88628]" />
              <span>
                {isHi
                  ? 'सैंपल फ़्लोर प्लान दिशात्मक विश्लेषण (16-Zone Map)'
                  : 'Sample Floor Plan Directional Analysis (16-Zone Map)'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center text-xs font-mono">
              <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-300">
                <span className="font-bold text-cyan-800 block">NORTH (0°)</span>
                <span className="text-[10px] text-slate-600">Water Element</span>
                <span className="text-[10px] text-emerald-700 font-bold block mt-1">Balanced Flow</span>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-300">
                <span className="font-bold text-blue-800 block">NORTH-EAST (45°)</span>
                <span className="text-[10px] text-slate-600">Ishanya Clarity</span>
                <span className="text-[10px] text-emerald-700 font-bold block mt-1">Light Tones</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300">
                <span className="font-bold text-emerald-800 block">EAST (90°)</span>
                <span className="text-[10px] text-slate-600">Air / Social</span>
                <span className="text-[10px] text-emerald-700 font-bold block mt-1">Open Windows</span>
              </div>
              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-300">
                <span className="font-bold text-indigo-800 block">WEST (270°)</span>
                <span className="text-[10px] text-slate-600">Space / Gains</span>
                <span className="text-[10px] text-amber-700 font-bold block mt-1">Dining / Study</span>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF0D7] border-2 border-dashed border-[#B88628]">
                <span className="font-bold text-[#4A2E16] block">BRAHMASTHAN</span>
                <span className="text-[10px] text-[#8B4513]">Geometric Centroid</span>
                <span className="text-[10px] text-emerald-700 font-bold block mt-1">Uncluttered</span>
              </div>
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-300">
                <span className="font-bold text-rose-800 block">SOUTH-EAST (135°)</span>
                <span className="text-[10px] text-slate-600">Fire / Kitchen</span>
                <span className="text-[10px] text-emerald-700 font-bold block mt-1">Cooktop Aligned</span>
              </div>
              <div className="p-3 rounded-xl bg-teal-50 border border-teal-300">
                <span className="font-bold text-teal-800 block">NORTH-WEST (315°)</span>
                <span className="text-[10px] text-slate-600">Vayavya Air</span>
                <span className="text-[10px] text-slate-600 block mt-1">Guest Room</span>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-300">
                <span className="font-bold text-amber-800 block">SOUTH (180°)</span>
                <span className="text-[10px] text-slate-600">Relaxation Axis</span>
                <span className="text-[10px] text-slate-600 block mt-1">Living Lounge</span>
              </div>
              <div className="p-3 rounded-xl bg-amber-100 border border-amber-400">
                <span className="font-bold text-amber-950 block">SOUTH-WEST (225°)</span>
                <span className="text-[10px] text-slate-600">Earth / Stability</span>
                <span className="text-[10px] text-emerald-700 font-bold block mt-1">Master Bedroom</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#FFFDF8] border border-[#DEC07C] space-y-2 text-xs">
            <h4 className="font-bold uppercase tracking-wider text-[#4A2E16] flex items-center gap-1.5">
              <DoorOpen className="w-4 h-4 text-[#B88628]" />
              <span>{isHi ? 'रिपोर्ट में शामिल मुख्य विशेषताएं:' : 'Included in Your Complete PDF Dossier:'}</span>
            </h4>
            <div className="space-y-1.5 text-[#3B2410]">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>32-Pada Vastu Purusha Mandala door width % overlap calculation</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Plot Shape centroid math, 3 Pure-SVG Charts & 16 Vedic Zones breakdown</span>
              </div>
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B88628] shrink-0" />
                <span>Verified Abhimantrit Vastu Samagri guidance via Vedic Wisdom (+91 9039757766)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#DEC07C] flex flex-wrap items-center justify-between gap-3 bg-[#FAF0D7]">
          <button
            type="button"
            onClick={handleDownloadSample}
            className="px-4 py-2 rounded-xl text-xs font-bold text-[#4A2E16] bg-[#FFFDF8] border border-[#DEC07C] hover:bg-[#F3E3C3] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#B88628]" />
            <span>{isHi ? 'सैंपल प्रीव्यू डाउनलोड करें' : 'Download Sample Text'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-extrabold text-[#38210D] bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border border-[#B88628] cursor-pointer"
          >
            {isHi ? 'बंद करें' : 'Close Preview'}
          </button>
        </div>
      </div>
    </div>
  );
};
