import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { Language } from '../types/index.ts';
import { SriYantraMotif } from './SriYantraMotif.tsx';
import { getUserSavedReports } from '../services/firebase.ts';
import {
  Compass,
  ShieldCheck,
  FileText,
  GraduationCap,
  MessageCircle,
  ArrowLeft,
  LogOut,
  Trash2,
  BookOpen,
  Download,
  DoorOpen,
  Layers
} from 'lucide-react';

interface ClientDashboardProps {
  currentLang: Language;
  onReturnToWebsite: () => void;
  onOpenUserManual: () => void;
  onOpenVastuCourses: () => void;
  onOpenDeleteData: () => void;
}

export const ClientDashboard: React.FC<ClientDashboardProps> = ({
  currentLang,
  onReturnToWebsite,
  onOpenUserManual,
  onOpenVastuCourses,
  onOpenDeleteData
}) => {
  const isHi = currentLang === 'hi';
  const { user, logout } = useAuth();
  const [savedReports, setSavedReports] = useState<any[]>([]);
  const [loadingReports, setLoadingReports] = useState<boolean>(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const uid = user?.id;
    if (!uid) {
      setSavedReports([]);
      setLoadingReports(false);
      return;
    }
    setLoadingReports(true);
    getUserSavedReports(uid)
      .then((list) => {
        if (active) setSavedReports(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (active) setSavedReports([]);
      })
      .finally(() => {
        if (active) setLoadingReports(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const handleDownloadSavedPdf = async (report: any) => {
    try {
      setDownloadingId(report.reportId || report.id);
      const { downloadComprehensiveVastuPdf } = await import('../utils/generateComprehensivePdf');
      await downloadComprehensiveVastuPdf(report, currentLang);
    } catch (err) {
      console.error('Saved report PDF generation failed:', err);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#3B2410] transition-colors">
      {/* Top Pure Vastu Dashboard Header */}
      <header className="sticky top-0 z-40 bg-[#FFFDF8]/95 backdrop-blur-md border-b border-[#DEC07C] shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={onReturnToWebsite}
              className="min-h-[40px] flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#4A2E16] bg-[#FAF0D7] border border-[#DEC07C] hover:bg-[#F3E3C3] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isHi ? 'वास्तु ऑडिट टूल' : 'Back to Vastu Audit'}</span>
            </button>

            <div className="flex items-center space-x-2.5">
              <div className="p-1 rounded-xl bg-[#FAF0D7] border border-[#DEC07C]">
                <SriYantraMotif className="w-7 h-7" animate={false} />
              </div>
              <div>
                <div className="font-serif text-base sm:text-lg font-extrabold text-[#4A2E16]">
                  {isHi ? (
                    <>वास्तुवेद एआई <span className="text-[#B88628]">• डैशबोर्ड</span></>
                  ) : (
                    <>VastuVeda AI <span className="text-[#B88628]">• Dashboard</span></>
                  )}
                </div>
                <div className="text-[11px] font-semibold text-[#8B4513]">
                  {isHi ? 'वैदिक विज़डम • शुद्ध वैदिक वास्तु' : 'Vedic Wisdom • Pure Vedic Vastu'}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenUserManual}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FAF0D7] border border-[#DEC07C] text-xs font-bold text-[#4A2E16] hover:bg-[#F3E3C3] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#B88628]" />
              <span>{isHi ? 'उपयोग मार्गदर्शिका' : 'User Manual'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenDeleteData}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
              <span>{isHi ? 'मेरा सारा डेटा हटाएं' : 'Delete All My Data'}</span>
            </button>

            <a
              href={`https://wa.me/919039757766?text=${encodeURIComponent(
                isHi
                  ? `नमस्ते वैदिक विज़डम विशेषज्ञ डेस्क, मैं अपना वास्तुवेद एआई डैशबोर्ड उपयोग कर रहा/रही हूँ (${user?.name || 'उपयोगकर्ता'})।`
                  : `Namaste Vedic Wisdom Specialist Desk, I am accessing my VastuVeda AI Dashboard (${user?.name || 'User'}).`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">+91 9039757766</span>
            </a>

            <button
              type="button"
              onClick={() => logout()}
              className="min-h-[38px] p-2 rounded-xl border border-[#DEC07C] bg-[#FFFDF8] text-[#4A2E16] hover:bg-[#FAF0D7] cursor-pointer"
              title={isHi ? 'साइन आउट' : 'Sign Out'}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Welcome Banner */}
        <section className="p-6 rounded-3xl bg-gradient-to-br from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] border-2 border-[#DEC07C] shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFDF8] border border-[#DEC07C] text-[11px] font-bold text-[#4A2E16]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#B88628]" />
              <span>{isHi ? 'शुद्ध वैदिक वास्तु डैशबोर्ड' : 'Pure Vedic Vastu Workspace'}</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#4A2E16]">
              {isHi ? `स्वागत है, ${user?.name || 'साधक'}` : `Welcome, ${user?.name || 'Client'}`}
            </h1>
            <p className="text-xs sm:text-sm text-[#3B2410]">
              {user?.email || ''} • {isHi ? 'आपकी सहेजी गई 16-ज़ोन एवं 32-पद वास्तु रिपोर्ट्स और पाठ्यक्रम' : 'Your saved 16-Zone & 32-Pada Vastu evaluations and privacy controls.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onReturnToWebsite}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border border-[#B88628] text-[#38210D] text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>{isHi ? 'नया वास्तु ऑडिट शुरू करें' : 'Start New Vastu Audit'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenVastuCourses}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FFFDF8] border border-[#DEC07C] text-[#4A2E16] text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-[#B88628]" />
              <span>{isHi ? 'वास्तु कोर्स' : 'Vedic Vastu Courses'}</span>
            </button>
          </div>
        </section>

        {/* Saved Vastu Reports Section */}
        <section className="p-6 rounded-3xl bg-[#FFFDF8] border-2 border-[#DEC07C] shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DEC07C]">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#B88628]" />
              <h2 className="font-serif text-lg sm:text-xl font-extrabold text-[#4A2E16]">
                {isHi ? 'सहेजी गई वास्तु रिपोर्ट्स' : 'Saved Vastu Dossiers'}
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#FAF0D7] border border-[#DEC07C] text-xs font-bold text-[#4A2E16]">
              {savedReports.length} {isHi ? 'रिपोर्ट' : 'Report(s)'}
            </span>
          </div>

          {loadingReports ? (
            <div className="py-10 text-center text-sm font-semibold text-[#8B4513]">
              {isHi ? 'आपकी रिपोर्ट्स लोड हो रही हैं...' : 'Loading your saved Vastu dossiers...'}
            </div>
          ) : savedReports.length === 0 ? (
            <div className="p-6 rounded-2xl bg-[#FAF0D7]/50 border border-[#DEC07C] text-center space-y-3">
              <Layers className="w-8 h-8 text-[#B88628] mx-auto" />
              <p className="text-sm font-bold text-[#4A2E16]">
                {isHi
                  ? 'अभी तक कोई सहेजी गई वास्तु रिपोर्ट नहीं मिली है।'
                  : 'No saved Vastu dossiers found yet for this session.'}
              </p>
              <button
                type="button"
                onClick={onReturnToWebsite}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border border-[#B88628] text-[#38210D] text-xs font-extrabold cursor-pointer"
              >
                {isHi ? '2-मिनट वास्तु जांच शुरू करें' : 'Run 2-Minute Vastu Audit'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedReports.map((rep, idx) => (
                <div
                  key={rep.reportId || rep.id || idx}
                  className="p-4 rounded-2xl bg-[#FDFBF5] border border-[#DEC07C] space-y-2.5 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold uppercase text-[#8B4513]">
                        {rep.reportId || 'VASTU-REPORT'} • {rep.mode || 'home'}
                      </div>
                      <div className="font-serif text-base font-extrabold text-[#4A2E16]">
                        {rep.clientName
                          ? isHi
                            ? `रिपोर्ट तैयार की गई: ${rep.clientName}`
                            : `Prepared For: ${rep.clientName}`
                          : isHi
                          ? rep.gradeHi
                          : rep.gradeEn}
                      </div>
                    </div>
                    <div className="px-3 py-1 rounded-xl bg-[#FAF0D7] border border-[#B88628] text-sm font-black text-[#4A2E16]">
                      {rep.overallScore}/100
                    </div>
                  </div>
                  <p className="text-xs text-[#3B2410] line-clamp-2">
                    {isHi ? rep.summaryHi : rep.summaryEn}
                  </p>
                  <div className="pt-1 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#8B4513] inline-flex items-center gap-1">
                      <DoorOpen className="w-3.5 h-3.5" />
                      <span>
                        {rep.totalTagged || 0} {isHi ? 'क्षेत्र टैग्ड' : 'Zones Tagged'}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDownloadSavedPdf(rep)}
                      disabled={downloadingId === (rep.reportId || rep.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] border border-[#B88628] text-[#38210D] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>
                        {downloadingId === (rep.reportId || rep.id)
                          ? isHi
                            ? 'बन रहा है...'
                            : 'Preparing...'
                          : isHi
                          ? 'PDF डाउनलोड'
                          : 'Download PDF'}
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Privacy & Delete All My Data Control Card */}
        <section className="p-5 sm:p-6 rounded-3xl bg-rose-50/70 border-2 border-rose-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-serif text-base sm:text-lg font-extrabold text-rose-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-rose-600" />
              <span>{isHi ? 'शून्य-प्रतिधारण गोपनीयता नियंत्रण' : 'Zero-Retention Privacy Control'}</span>
            </h2>
            <p className="text-xs sm:text-sm text-rose-950">
              {isHi
                ? 'आप एक क्लिक में अपनी सभी क्लाउड रिपोर्ट्स, ब्राउज़र स्टोरेज और लॉगिन सत्र स्थायी रूप से हटा सकते हैं।'
                : 'Permanently delete all your saved cloud reports, clear browser local storage & session storage, and sign out cleanly.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenDeleteData}
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-md shrink-0 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>{isHi ? 'मेरा सारा डेटा हटाएं' : 'Delete All My Data'}</span>
          </button>
        </section>
      </main>
    </div>
  );
};
