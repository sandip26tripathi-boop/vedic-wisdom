/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Language, Theme } from './types/index.ts';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { CartProvider } from './context/CartContext.tsx';
import { CurrencyProvider } from './context/CurrencyContext.tsx';
import { useAutoLogout } from './hooks/useAutoLogout.ts';
import { Header } from './components/Header.tsx';
import { SimplifiedVastuChecker } from './components/home/SimplifiedVastuChecker.tsx';
import { Footer } from './components/Footer.tsx';
import { SelfHealingBoundary } from './components/common/SelfHealingBoundary.tsx';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import type { LegalDocType } from './components/legal/LegalModal.tsx';
import {
  CookieConsentBanner,
  COOKIE_CONSENT_STORAGE_KEY,
  type CookieConsentRecord
} from './components/legal/CookieConsentBanner.tsx';

const FloatingWhatsAppButton = lazy(() =>
  import('./components/common/FloatingWhatsAppButton.tsx').then((m) => ({
    default: m.FloatingWhatsAppButton
  }))
);
const BackToTopButton = lazy(() =>
  import('./components/common/BackToTopButton.tsx').then((m) => ({ default: m.BackToTopButton }))
);
const MobileCategoryDrawer = lazy(() =>
  import('./components/common/MobileCategoryDrawer.tsx').then((m) => ({
    default: m.MobileCategoryDrawer
  }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal.tsx').then((m) => ({ default: m.AuthModal }))
);
const ClientDashboard = lazy(() =>
  import('./components/ClientDashboard.tsx').then((m) => ({ default: m.ClientDashboard }))
);
const LegalModal = lazy(() =>
  import('./components/legal/LegalModal.tsx').then((m) => ({ default: m.LegalModal }))
);
const UserManualModal = lazy(() =>
  import('./components/legal/UserManualModal.tsx').then((m) => ({ default: m.UserManualModal }))
);
const VedicVastuCoursesModal = lazy(() =>
  import('./components/courses/VedicVastuCoursesModal.tsx').then((m) => ({
    default: m.VedicVastuCoursesModal
  }))
);
const DeleteDataModal = lazy(() =>
  import('./components/legal/DeleteDataModal.tsx').then((m) => ({ default: m.DeleteDataModal }))
);

function MainApp() {
  const [currentLang, setCurrentLang] = useState<Language>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const qLang = params.get('lang');
      if (qLang === 'hi' || qLang === 'en') return qLang;
      const saved = localStorage.getItem('vw_lang');
      if (saved === 'hi' || saved === 'en') return saved;
    } catch {
      // ignore
    }
    return 'en';
  });

  const [currentTheme, setCurrentTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('vw_theme') as Theme | null;
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // fallback
    }
    return 'light';
  });

  const {
    user,
    isAuthModalOpen,
    sessionExpiredNotification,
    clearSessionExpiredNotification,
    dataDeletionBanner,
    clearDataDeletionBanner
  } = useAuth();

  useAutoLogout({
    timeoutMs: 15 * 60 * 1000
  });

  const [activeView, setActiveView] = useState<'website' | 'dashboard'>('website');

  useEffect(() => {
    if (!user && activeView === 'dashboard') {
      setActiveView('website');
    }
  }, [user, activeView]);

  const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false);
  const [isUserManualOpen, setIsUserManualOpen] = useState(false);
  const [isVastuCoursesOpen, setIsVastuCoursesOpen] = useState(false);
  const [isDeleteDataOpen, setIsDeleteDataOpen] = useState(false);
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocType | null>(null);

  const [isCookieConsentOpen, setIsCookieConsentOpen] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
      return !saved;
    } catch {
      return true;
    }
  });

  const handleSaveCookieConsent = (level: 'all' | 'essential') => {
    try {
      const record: CookieConsentRecord = {
        level,
        timestamp: new Date().toISOString(),
        language: currentLang
      };
      localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // ignore storage errors
    }
    setIsCookieConsentOpen(false);
  };

  useEffect(() => {
    document.documentElement.lang = currentLang === 'hi' ? 'hi' : 'en';
    try {
      localStorage.setItem('vw_lang', currentLang);
    } catch {
      // ignore
    }
    document.title =
      currentLang === 'hi'
        ? 'वास्तुवेद एआई — वैदिक विज़डम | घर और ऑफिस का वास्तु 2 मिनट में जांचें'
        : 'VastuVeda AI — Vedic Wisdom | Check Home, Office & Plot Vastu in 2 Minutes';

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        currentLang === 'hi'
          ? 'वास्तुवेद एआई — वैदिक विज़डम: बिना तोड़-फोड़ घर, ऑफिस व प्लॉट का शुद्ध वैदिक वास्तु जांचें। 16-ज़ोन पंचतत्व, 32-पद मुख्य द्वार विश्लेषण व 15-20 पेज PDF।'
          : 'Check Home, Office, and Plot Vastu in 2 minutes with VastuVeda AI — Vedic Wisdom. 16-Zone Panchtatva harmony, 32-Pada Vastu Purusha Mandala & 15-20 Page PDF.'
      );
    }
  }, [currentLang]);

  useEffect(() => {
    const root = document.documentElement;
    if (currentTheme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    try {
      localStorage.setItem('vw_theme', currentTheme);
    } catch {
      // ignore
    }
  }, [currentTheme]);

  const handleThemeToggle = () => {
    setCurrentTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const scrollToSection = (elementId: string) => {
    if (activeView !== 'website') {
      setActiveView('website');
      setTimeout(() => {
        const el = document.getElementById(elementId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 150);
      return;
    }
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-[#FDFBF5] dark:bg-[#F3E6CE] text-[#3B2410] dark:text-[#3B2410] selection:bg-[#E5B95C]/30 selection:text-[#4A2E16]">
      {/* Data Deletion Confirmation Banner */}
      {dataDeletionBanner && (
        <div
          role="status"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-lg animate-in fade-in slide-in-from-top-4 duration-200"
        >
          <div className="p-4 rounded-2xl bg-emerald-600 text-white shadow-2xl border border-emerald-400 flex items-center justify-between gap-3 text-xs sm:text-sm font-bold">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>
                {currentLang === 'hi'
                  ? 'आपका सारा वास्तु डेटा, रिपोर्ट्स और स्थानीय ब्राउज़र स्टोरेज स्थायी रूप से हटा दिया गया है।'
                  : dataDeletionBanner}
              </span>
            </div>
            <button
              type="button"
              onClick={clearDataDeletionBanner}
              className="p-1 text-white hover:opacity-75 cursor-pointer shrink-0"
              aria-label="Dismiss confirmation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Session Expiry Toast Notification Banner */}
      {sessionExpiredNotification && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="p-3.5 rounded-2xl bg-amber-500 text-slate-950 shadow-2xl border border-amber-300 flex items-center justify-between text-xs font-bold">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                {currentLang === 'hi'
                  ? '15 मिनट की निष्क्रियता के कारण सत्र समाप्त हो गया। कृपया पुनः लॉगिन करें।'
                  : sessionExpiredNotification}
              </span>
            </div>
            <button
              type="button"
              onClick={clearSessionExpiredNotification}
              className="p-1 text-slate-950 hover:opacity-70 cursor-pointer"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {activeView === 'dashboard' ? (
        <Suspense
          fallback={
            <div className="min-h-screen flex items-center justify-center">
              <div className="w-8 h-8 rounded-full border-2 border-[#B88628] border-t-transparent animate-spin" />
            </div>
          }
        >
          <ClientDashboard
            currentLang={currentLang}
            onReturnToWebsite={() => setActiveView('website')}
            onOpenUserManual={() => setIsUserManualOpen(true)}
            onOpenVastuCourses={() => setIsVastuCoursesOpen(true)}
            onOpenDeleteData={() => setIsDeleteDataOpen(true)}
          />
        </Suspense>
      ) : (
        <>
          <Header
            currentLang={currentLang}
            onLanguageChange={setCurrentLang}
            currentTheme={currentTheme}
            onThemeToggle={handleThemeToggle}
            onNavigateHomeAudit={() => scrollToSection('vastu-audit')}
            onOpenVastuGuidance={() => scrollToSection('vastu-guidance')}
            onOpenVastuCourses={() => setIsVastuCoursesOpen(true)}
            onOpenUserManual={() => setIsUserManualOpen(true)}
            onOpenDeleteData={() => setIsDeleteDataOpen(true)}
            onOpenDashboard={() => setActiveView('dashboard')}
            onOpenCategoryDrawer={() => setIsCategoryDrawerOpen(true)}
          />

          <main className="w-full max-w-full overflow-x-clip flex-1">
            <SelfHealingBoundary moduleName="Vastu Checker" isHi={currentLang === 'hi'}>
              <SimplifiedVastuChecker
                currentLang={currentLang}
                onOpenUserManual={() => setIsUserManualOpen(true)}
                onOpenDeleteData={() => setIsDeleteDataOpen(true)}
              />
            </SelfHealingBoundary>
          </main>

          <Footer
            currentLang={currentLang}
            onLanguageChange={setCurrentLang}
            currentTheme={currentTheme}
            onThemeToggle={handleThemeToggle}
            onOpenLegalDoc={(doc) => setActiveLegalDoc(doc)}
            onOpenCookieSettings={() => setIsCookieConsentOpen(true)}
            onOpenUserManual={() => setIsUserManualOpen(true)}
            onOpenVastuCourses={() => setIsVastuCoursesOpen(true)}
            onOpenDeleteData={() => setIsDeleteDataOpen(true)}
          />
        </>
      )}

      <Suspense fallback={null}>
        <FloatingWhatsAppButton currentLang={currentLang} />
        <BackToTopButton currentLang={currentLang} />

        <MobileCategoryDrawer
          currentLang={currentLang}
          onLanguageChange={setCurrentLang}
          currentTheme={currentTheme}
          onThemeToggle={handleThemeToggle}
          onNavigateHomeAudit={() => scrollToSection('vastu-audit')}
          onOpenVastuGuidance={() => scrollToSection('vastu-guidance')}
          onOpenVastuCourses={() => setIsVastuCoursesOpen(true)}
          onOpenUserManual={() => setIsUserManualOpen(true)}
          onOpenDeleteData={() => setIsDeleteDataOpen(true)}
          isOpen={isCategoryDrawerOpen}
          onClose={() => setIsCategoryDrawerOpen(false)}
          onOpen={() => setIsCategoryDrawerOpen(true)}
        />

        {isAuthModalOpen && (
          <AuthModal
            currentLang={currentLang}
            onSuccessRedirect={() => setActiveView('dashboard')}
          />
        )}

        {isUserManualOpen && (
          <UserManualModal
            isOpen={isUserManualOpen}
            onClose={() => setIsUserManualOpen(false)}
            currentLang={currentLang}
            onLanguageChange={setCurrentLang}
            onOpenDeleteData={() => setIsDeleteDataOpen(true)}
          />
        )}

        {isVastuCoursesOpen && (
          <VedicVastuCoursesModal
            isOpen={isVastuCoursesOpen}
            onClose={() => setIsVastuCoursesOpen(false)}
            currentLang={currentLang}
          />
        )}

        {isDeleteDataOpen && (
          <DeleteDataModal
            isOpen={isDeleteDataOpen}
            onClose={() => setIsDeleteDataOpen(false)}
            currentLang={currentLang}
            onDeletedSuccess={() => setActiveView('website')}
          />
        )}

        {activeLegalDoc && (
          <LegalModal
            isOpen={Boolean(activeLegalDoc)}
            onClose={() => setActiveLegalDoc(null)}
            initialDoc={activeLegalDoc}
            currentLang={currentLang}
          />
        )}
      </Suspense>

      <CookieConsentBanner
        isOpen={isCookieConsentOpen}
        currentLang={currentLang}
        onAcceptAll={() => handleSaveCookieConsent('all')}
        onEssentialOnly={() => handleSaveCookieConsent('essential')}
        onOpenLegalDoc={(doc) => setActiveLegalDoc(doc)}
        onClose={() => {
          try {
            if (localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)) {
              setIsCookieConsentOpen(false);
            } else {
              handleSaveCookieConsent('essential');
            }
          } catch {
            setIsCookieConsentOpen(false);
          }
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <CurrencyProvider>
      <AuthProvider>
        <CartProvider>
          <MainApp />
        </CartProvider>
      </AuthProvider>
    </CurrencyProvider>
  );
}
