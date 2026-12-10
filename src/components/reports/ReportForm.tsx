import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { Language } from '../../types/index.ts';
import { SriYantraMotif } from '../SriYantraMotif.tsx';
import { GlobalPlaceSearch, SelectedPlace } from '../ui/GlobalPlaceSearch.tsx';
import { validateName, validateCity, validateDob, validateTob } from '../../utils/validation.ts';
import {
  Sparkles,
  User,
  Calendar,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Globe
} from 'lucide-react';

interface ReportFormProps {
  currentLang: Language;
  onReportGenerated: (reportData: any) => void;
}

export const ReportForm: React.FC<ReportFormProps> = ({ currentLang, onReportGenerated }) => {
  const isHi = currentLang === 'hi';
  const { user } = useAuth();

  const [fullName, setFullName] = useState(user?.name || '');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Corporate Entity'>('Male');
  const [dob, setDob] = useState(user?.dob || '1990-06-18');
  const [tob, setTob] = useState(user?.tob || '07:30');
  const [pob, setPob] = useState(user?.pob || 'Bhopal, Madhya Pradesh, India');
  const [coordinates, setCoordinates] = useState<{
    lat: number;
    lon: number;
    timezone: string;
    tzOffset: number;
  }>({
    lat: user?.latitude || 23.2599,
    lon: user?.longitude || 77.4126,
    timezone: user?.timezone || 'Asia/Kolkata',
    tzOffset: user?.tzOffset ?? 5.5
  });

  const [focusArea, setFocusArea] = useState('Career, Enterprise Command & Status (10th Cusp)');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handlePlaceSelect = (place: SelectedPlace) => {
    setPob(place.cityName);
    setCoordinates({
      lat: place.latitude,
      lon: place.longitude,
      timezone: place.timezone,
      tzOffset: place.tzOffset
    });
  };

  const triggerGeneration = async (
    clientName: string,
    clientDob: string,
    clientTob: string,
    clientPob: string,
    coords = coordinates
  ) => {
    setIsGenerating(true);
    setErrorMsg('');
    setGenerationStep(1);

    const stepInterval = setInterval(() => {
      setGenerationStep((prev) => (prev < 4 ? prev + 1 : prev));
    }, 900);

    try {
      const response = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: clientName,
          gender,
          dob: clientDob,
          tob: clientTob,
          pob: clientPob,
          latitude: coords.lat,
          longitude: coords.lon,
          timezone: coords.timezone,
          tzOffset: coords.tzOffset,
          focusArea,
          language: currentLang
        })
      });

      if (!response.ok) {
        throw new Error(
          isHi ? 'सर्वर से रिपोर्ट तैयार नहीं हो सकी। कृपया पुनः प्रयास करें।' : 'Failed to generate report from server.'
        );
      }

      const data = await response.json();
      clearInterval(stepInterval);
      setGenerationStep(4);

      setTimeout(() => {
        setIsGenerating(false);
        onReportGenerated(data);
      }, 600);
    } catch (err: any) {
      clearInterval(stepInterval);
      setIsGenerating(false);
      setErrorMsg(
        err.message || (isHi ? 'रिपोर्ट तैयार करने में त्रुटि। कृपया पुनः प्रयास करें।' : 'Error generating report. Please retry.')
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: Record<string, string> = {};

    const nameVal = validateName(fullName, currentLang);
    if (!nameVal.isValid && nameVal.error) newErrors.fullName = nameVal.error;

    const dobVal = validateDob(dob, currentLang);
    if (!dobVal.isValid && dobVal.error) newErrors.dob = dobVal.error;

    const tobVal = validateTob(tob, currentLang);
    if (!tobVal.isValid && tobVal.error) newErrors.tob = tobVal.error;

    const pobVal = validateCity(pob, currentLang);
    if (!pobVal.isValid && pobVal.error) newErrors.pob = pobVal.error;

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setErrorMsg(
        isHi
          ? 'कृपया जन्म विवरण में दी गई त्रुटियों को सुधारें।'
          : 'Please correct highlighted errors in the birth details.'
      );
      return;
    }

    setErrors({});
    setErrorMsg('');
    triggerGeneration(fullName, dob, tob, pob, coordinates);
  };

  const focusOptions = [
    {
      id: 'Career, Enterprise Command & Status (10th Cusp)',
      labelEn: '📈 Career & Enterprise Command (10th Cusp)',
      labelHi: '📈 करियर, नेतृत्व एवं प्रतिष्ठा (दशम भाव)'
    },
    {
      id: 'Wealth Accumulation & Liquid Cash Flow (2nd & 11th Cusp)',
      labelEn: '💰 Wealth & Liquid Cash Flow (2-11 Cusps)',
      labelHi: '💰 धन संचय एवं नकदी प्रवाह (2-11 भाव)'
    },
    {
      id: 'Marriage, Partnerships & Joint Ventures (7th Cusp)',
      labelEn: '💍 Partnerships & Joint Ventures (7th Cusp)',
      labelHi: '💍 विवाह, साझेदारी एवं सहयोग (सप्तम भाव)'
    },
    {
      id: 'Health, Energy Vitality & Longevity (1st & 6th Cusp)',
      labelEn: '🌿 Health & Vitality (1st & 6th Cusp)',
      labelHi: '🌿 स्वास्थ्य एवं प्राण ऊर्जा (प्रथम व षष्ठ भाव)'
    },
    {
      id: 'Full Life & Spatial Vastu Blueprint (Comprehensive 360°)',
      labelEn: '🏛️ Full Life & Spatial Vastu Blueprint (360°)',
      labelHi: '🏛️ संपूर्ण जीवन एवं स्थानिक वास्तु खाका (360°)'
    }
  ];

  return (
    <div className="w-full max-w-3xl mx-auto rounded-3xl bg-white border border-[#D4AF37]/35 shadow-2xl overflow-hidden transition-all text-slate-800">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#B45309]" />

      {/* Form Header */}
      <div className="p-6 sm:p-8 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="p-1 rounded-xl bg-gradient-to-br from-[#D4AF37]/30 to-transparent border border-[#D4AF37]/40">
            <SriYantraMotif className="w-10 h-10" />
          </div>
          <div>
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#D4AF37]/15 text-[#B45309] mb-1">
              <Sparkles className="w-3 h-3 text-[#D4AF37]" />
              <span>{isHi ? 'एआई डिजिटल डोजियर इंजन' : 'AI Digital Dossier Engine'}</span>
            </div>
            <h3 className="font-cinzel text-xl sm:text-2xl font-bold text-slate-900">
              {isHi ? 'एआई एस्ट्रो-वास्तु डोजियर बनाएं' : 'Generate AI Astro-Vastu Dossier'}
            </h3>
            <p className="text-xs text-slate-500">
              {isHi
                ? 'शास्त्रीय केपी कस्पल इंटरलिंक एवं 16-ज़ोन स्थानिक विश्लेषण रिपोर्ट'
                : 'Classical KP Cuspal Interlink & 16-Zone Spatial Diagnostic Report'}
            </p>
          </div>
        </div>

        <div className="text-right hidden sm:block">
          <span className="text-[10px] font-mono text-slate-400 block">{isHi ? 'वितरण' : 'DELIVERY'}</span>
          <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {isHi ? 'तुरंत PDF एवं ऑन-स्क्रीन' : 'Instant PDF & On-Screen'}
          </span>
        </div>
      </div>

      {/* Form Body or Loading Animation */}
      <div className="p-6 sm:p-8">
        {errorMsg && (
          <div className="mb-6 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {isGenerating ? (
          <div className="py-12 text-center space-y-6 animate-in fade-in duration-300">
            <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-[#D4AF37]/20 animate-ping" />
              <div className="absolute inset-2 rounded-full border-2 border-t-[#D4AF37] border-r-[#B45309] border-b-transparent border-l-transparent animate-spin" />
              <SriYantraMotif className="w-12 h-12" />
            </div>

            <div className="space-y-2 max-w-md mx-auto">
              <h4 className="font-cinzel text-lg font-bold text-slate-900">
                {generationStep === 1 &&
                  (isHi ? 'ग्रहीय निर्देशांक एवं भाव गणना हो रही है...' : 'Calculating Planetary Coordinates & Cusps...')}
                {generationStep === 2 &&
                  (isHi ? 'केपी सब-सब लॉर्ड इंटरलिंक विश्लेषण...' : 'Executing KP Sub-Sub Lord Interlink Matrix...')}
                {generationStep === 3 &&
                  (isHi ? '16 वास्तु ज़ोन एवं बिना तोड़-फोड़ संतुलन मानचित्रण...' : 'Mapping 16 Vastu Zones & Non-Demolition Stabilizers...')}
                {generationStep === 4 &&
                  (isHi ? 'रिपोर्ट संकलन एवं सत्यापन पूर्ण हो रहा है...' : 'Synthesizing Formal Dossier & Verification...')}
              </h4>

              <p className="text-xs text-slate-500 font-mono">
                {generationStep === 1 &&
                  (isHi
                    ? `GPS निर्देशांक (${coordinates.lat}°N, ${coordinates.lon}°E) सत्यापित`
                    : `Resolving GPS Coordinates (${coordinates.lat}°N, ${coordinates.lon}°E) & Ayanamsa`)}
                {generationStep === 2 &&
                  (isHi ? '2-6-10-11 धन एवं कार्य योग विश्लेषण' : 'Analyzing 2-6-10-11 Wealth Combinations')}
                {generationStep === 3 &&
                  (isHi ? 'पंचतत्व संतुलन एवं दिशा मिलान' : 'Cross-referencing Elemental Balancing & Directional Portals')}
                {generationStep === 4 &&
                  (isHi ? 'प्रिंट योग्य PDF डोजियर तैयार हो रहा है' : 'Formatting Executive Printable PDF Dossier')}
              </p>

              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden mt-4">
                <div
                  className="h-full bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#B45309] transition-all duration-500"
                  style={{ width: `${generationStep * 25}%` }}
                />
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-8">
                <label htmlFor="rf-full-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  {isHi ? 'पूरा नाम / संस्थान का नाम *' : 'Full Name / Enterprise Executive *'}
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                  <input
                    id="rf-full-name"
                    type="text"
                    required
                    placeholder={isHi ? 'उदा. विक्रमादित्य शर्मा' : 'e.g. Vikramaditya Sharma'}
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                    }}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${
                      errors.fullName ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300'
                    } bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]`}
                  />
                </div>
                {errors.fullName && <p className="text-[11px] text-red-500 font-semibold mt-1">{errors.fullName}</p>}
              </div>

              <div className="sm:col-span-4">
                <label htmlFor="rf-gender" className="block text-xs font-semibold text-slate-700 mb-1">
                  {isHi ? 'प्रोफ़ाइल वर्ग' : 'Profile Gender'}
                </label>
                <select
                  id="rf-gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                >
                  <option value="Male">{isHi ? 'पुरुष' : 'Male'}</option>
                  <option value="Female">{isHi ? 'महिला' : 'Female'}</option>
                  <option value="Corporate Entity">{isHi ? 'संस्थान / व्यवसाय' : 'Corporate Entity / Business'}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="rf-dob" className="block text-xs font-semibold text-slate-700 mb-1">
                  {isHi ? 'जन्म तिथि *' : 'Date of Birth (Gregorian) *'}
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                  <input
                    id="rf-dob"
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => {
                      setDob(e.target.value);
                      if (errors.dob) setErrors((prev) => ({ ...prev, dob: '' }));
                    }}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${
                      errors.dob ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300'
                    } bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]`}
                  />
                </div>
                {errors.dob && <p className="text-[11px] text-red-500 font-semibold mt-1">{errors.dob}</p>}
              </div>

              <div>
                <label htmlFor="rf-tob" className="block text-xs font-semibold text-slate-700 mb-1">
                  {isHi ? 'जन्म का सही समय (HH:MM) *' : 'Exact Time of Birth (HH:MM) *'}
                </label>
                <div className="relative">
                  <Clock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                  <input
                    id="rf-tob"
                    type="time"
                    required
                    value={tob}
                    onChange={(e) => {
                      setTob(e.target.value);
                      if (errors.tob) setErrors((prev) => ({ ...prev, tob: '' }));
                    }}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${
                      errors.tob ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-300'
                    } bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]`}
                  />
                </div>
                {errors.tob && <p className="text-[11px] text-red-500 font-semibold mt-1">{errors.tob}</p>}
                <span className="text-[10px] text-slate-500 mt-1 block">
                  {isHi
                    ? '*सटीक समय से केपी सब-सब लॉर्ड भाव गणना अधिक सटीक होती है।'
                    : '*Precise time facilitates systematic Sub-Sub Lord house boundary calculation.'}
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  {isHi ? 'जन्म स्थान (वैश्विक GPS खोज) *' : 'Place of Birth (Global Auto-Complete & GPS Coordinates) *'}
                </label>
                <span className="text-[10px] text-[#B45309] flex items-center gap-1 font-medium">
                  <Globe className="w-3 h-3 text-[#D4AF37]" />
                  <span>{isHi ? 'वैश्विक जियोकोडिंग' : 'World Geocoding'}</span>
                </span>
              </div>

              <GlobalPlaceSearch
                value={pob}
                onChange={handlePlaceSelect}
                onRawChange={(raw) => {
                  setPob(raw);
                  if (errors.pob) setErrors((prev) => ({ ...prev, pob: '' }));
                }}
                currentLang={currentLang}
                placeholder={
                  isHi
                    ? 'विश्व का कोई भी शहर खोजें (उदा. भोपाल, इंदौर, दिल्ली, लंदन, दुबई)...'
                    : 'Search world birth city (e.g. Bhopal, Indore, London, Dubai, New York)...'
                }
                required
              />
              {errors.pob && <p className="text-[11px] text-red-500 font-semibold mt-1">{errors.pob}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {isHi ? 'प्रमुख विश्लेषण विषय *' : 'Primary Analytical Focus Area *'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {focusOptions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFocusArea(item.id)}
                    className={`p-3 rounded-xl text-left text-xs font-semibold border transition-all cursor-pointer ${
                      focusArea === item.id
                        ? 'bg-amber-500/10 border-[#D4AF37] text-slate-900 ring-1 ring-[#D4AF37]'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-400'
                    }`}
                  >
                    {isHi ? item.labelHi : item.labelEn}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#B45309] hover:opacity-95 shadow-md shadow-[#D4AF37]/25 flex items-center justify-center gap-2 cursor-pointer transition-all transform hover:-translate-y-0.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isHi ? 'मेरा एआई एस्ट्रो-वास्तु डोजियर बनाएं' : 'Generate My AI Astro-Vastu Dossier'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>

      <div className="px-6 py-3.5 bg-slate-100 border-t border-slate-200 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          {isHi ? 'पारंपरिक शास्त्रीय पंचांग गणना इंजन' : 'Traditional Classical Ephemeris Engine'}
        </span>
        <span>{isHi ? 'पूर्णतः बिना तोड़-फोड़ वास्तु मार्गदर्शन' : 'Complete Non-Demolition Vastu Prescriptions'}</span>
      </div>
    </div>
  );
};
