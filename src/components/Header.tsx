import React, { useState, useEffect } from 'react';
import { SriYantraMotif } from './SriYantraMotif.tsx';
import {
  Sun,
  Moon,
  LogOut,
  BookOpen,
  GraduationCap,
  Trash2,
  Compass,
  Menu,
  ShieldCheck,
  LayoutDashboard
} from 'lucide-react';
import { Language, Theme } from '../types/index.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface HeaderProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  currentTheme: Theme;
  onThemeToggle: () => void;
  onNavigateHomeAudit?: () => void;
  onOpenVastuGuidance?: () => void;
  onOpenVastuCourses?: () => void;
  onOpenUserManual?: () => void;
  onOpenDeleteData?: () => void;
  onOpenDashboard?: () => void;
  onOpenCategoryDrawer?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLang,
  onLanguageChange,
  currentTheme,
  onThemeToggle,
  onNavigateHomeAudit,
  onOpenVastuGuidance,
  onOpenVastuCourses,
  onOpenUserManual,
  onOpenDeleteData,
  onOpenDashboard,
  onOpenCategoryDrawer
}) => {
  const { user, isAuthenticated, logout } = useAuth();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('#header-profile-dropdown-container')) {
        setProfileDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileDropdownOpen(false);
      }
    };
    if (profileDropdownOpen) {
      document.addEventListener('click', handleClickOutside);
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('click', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [profileDropdownOpen]);

  const isHi = currentLang === 'hi';

  const handleHomeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onNavigateHomeAudit) {
      onNavigateHomeAudit();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-[#FFFDF8]/95 dark:bg-[#F3E6CE]/95 border-b border-[#DEC07C] shadow-[0_4px_20px_rgba(198,139,44,0.12)] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-1.5 min-[360px]:px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-20 gap-1 sm:gap-2">
          {/* Brand Logo */}
          <a
            href="#vastu-audit"
            onClick={handleHomeClick}
            className="flex items-center space-x-1.5 sm:space-x-2.5 group cursor-pointer min-w-0 shrink"
          >
            <div className="relative p-0.5 sm:p-1 rounded-lg sm:rounded-xl bg-gradient-to-br from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] border border-[#DEC07C] shadow-sm group-hover:border-[#B88628] transition-all shrink-0">
              <SriYantraMotif className="w-6 h-6 sm:w-9 sm:h-9" animate={false} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-serif text-[11.5px] min-[360px]:text-sm sm:text-xl font-bold tracking-tighter min-[360px]:tracking-tight sm:tracking-wider text-[#4A2E16] flex items-center gap-0.5 sm:gap-1 whitespace-nowrap">
                {isHi ? (
                  <>वास्तुवेद <span className="text-[#B88628]">एआई</span></>
                ) : (
                  <>VASTUVEDA <span className="text-[#B88628]">AI</span></>
                )}
              </span>
              <span className="text-[8.5px] min-[360px]:text-[9.5px] sm:text-[11px] font-semibold text-[#3B2410] tracking-wide uppercase truncate">
                {isHi ? 'वैदिक विज़डम' : 'Vedic Wisdom'}
              </span>
            </div>
          </a>

          {/* Pure Vedic Vastu Desktop Navigation Links */}
          <nav
            aria-label="Primary Vedic Vastu Navigation"
            className="hidden lg:flex items-center space-x-1"
          >
            <button
              type="button"
              onClick={handleHomeClick}
              className="px-3 py-2 rounded-xl text-xs font-bold text-[#4A2E16] hover:bg-[#FAF0D7] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-[#B88628]" />
              <span>{isHi ? 'होम व वास्तु ऑडिट' : 'Home & Vastu Audit'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenVastuGuidance || handleHomeClick}
              className="px-3 py-2 rounded-xl text-xs font-bold text-[#4A2E16] hover:bg-[#FAF0D7] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#B88628]" />
              <span>{isHi ? '16-ज़ोन व 32-पद मार्गदर्शन' : 'Vedic Vastu Guidance'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenVastuCourses}
              className="px-3 py-2 rounded-xl text-xs font-bold text-[#4A2E16] hover:bg-[#FAF0D7] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <GraduationCap className="w-3.5 h-3.5 text-[#B88628]" />
              <span>{isHi ? 'वास्तु कोर्स' : 'Vastu Courses'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenUserManual}
              className="px-3 py-2 rounded-xl text-xs font-bold text-[#4A2E16] bg-[#FAF0D7] border border-[#DEC07C] hover:bg-[#F3E3C3] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#B88628]" />
              <span>{isHi ? 'उपयोग मार्गदर्शिका' : 'User Manual'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenDeleteData}
              className="px-3 py-2 rounded-xl text-xs font-bold text-rose-800 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
              <span>{isHi ? 'गोपनीयता / डेटा हटाएं' : 'Privacy & Delete Data'}</span>
            </button>
          </nav>

          {/* Right Controls: User Manual shortcut (mobile/tablet), Language, Theme, Profile, Drawer */}
          <div className="flex items-center space-x-1 sm:space-x-2 shrink-0">
            <button
              type="button"
              onClick={onOpenUserManual}
              className={`lg:hidden p-1 min-[360px]:p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg sm:rounded-xl bg-[#FAF0D7] border border-[#DEC07C] text-[11px] font-bold text-[#4A2E16] items-center gap-1 cursor-pointer shrink-0 ${
                isAuthenticated ? 'hidden min-[380px]:inline-flex' : 'inline-flex'
              }`}
              aria-label="Open User Manual"
              title={isHi ? 'उपयोग मार्गदर्शिका' : 'User Manual'}
            >
              <BookOpen className="w-3.5 h-3.5 text-[#B88628]" />
              <span className="hidden sm:inline">{isHi ? 'मार्गदर्शिका' : 'Manual'}</span>
            </button>

            {/* Quick Language Toggle */}
            <div className="flex items-center bg-[#FAF0D7] rounded-full p-0.5 border border-[#DEC07C] shrink-0">
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-1 min-[360px]:px-1.5 py-0.5 sm:px-2 sm:py-1 text-[9.5px] min-[360px]:text-[10.5px] sm:text-xs font-bold rounded-full transition-all cursor-pointer ${
                  currentLang === 'en'
                    ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D] border border-[#B88628] shadow-xs'
                    : 'text-[#3B2410] hover:bg-[#F3E3C3]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('hi')}
                className={`px-1 min-[360px]:px-1.5 py-0.5 sm:px-2 sm:py-1 text-[9.5px] min-[360px]:text-[10.5px] sm:text-xs font-bold rounded-full transition-all cursor-pointer ${
                  currentLang === 'hi'
                    ? 'bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D] border border-[#B88628] shadow-xs'
                    : 'text-[#3B2410] hover:bg-[#F3E3C3]'
                }`}
              >
                हिन्दी
              </button>
            </div>

            {/* Bright Ivory / Eye-Comfort Warm Parchment Mode Toggle */}
            <button
              type="button"
              onClick={onThemeToggle}
              className="p-1 min-[360px]:p-1.5 sm:p-2 rounded-full border border-[#DEC07C] bg-[#FAF0D7] text-[#4A2E16] hover:bg-[#F3E3C3] transition-colors cursor-pointer shrink-0"
              aria-label={
                isHi
                  ? currentTheme === 'dark'
                    ? 'आइवरी मोड पर स्विच करें'
                    : 'पर्चमेंट मोड पर स्विच करें'
                  : currentTheme === 'dark'
                  ? 'Switch to Bright Pearl Ivory Mode'
                  : 'Switch to Warm Parchment Mode'
              }
              title={
                isHi
                  ? currentTheme === 'dark'
                    ? 'आइवरी मोड'
                    : 'पर्चमेंट मोड'
                  : currentTheme === 'dark'
                  ? 'Bright Ivory Mode'
                  : 'Eye-Comfort Parchment Mode'
              }
            >
              {currentTheme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#B88628]" />
              ) : (
                <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#4A2E16]" />
              )}
            </button>

            {/* User Profile Dropdown (shown when session exists) */}
            {isAuthenticated && user && (
              <div id="header-profile-dropdown-container" className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center space-x-1.5 p-1 sm:px-2.5 sm:py-1.5 rounded-full border border-[#DEC07C] bg-[#FAF0D7] hover:bg-[#F3E3C3] transition-all cursor-pointer"
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name || (isHi ? 'उपयोगकर्ता' : 'User')}
                      className="w-5 h-5 sm:w-6 sm:h-6 rounded-full object-cover border border-[#B88628]"
                    />
                  ) : (
                    <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D] flex items-center justify-center font-bold text-[10px] sm:text-xs">
                      {(user.name || user.email || 'U')[0].toUpperCase()}
                    </div>
                  )}
                  <span className="hidden xl:inline text-xs font-semibold text-[#3B2410] max-w-[90px] truncate">
                    {user.name || (isHi ? 'खाता' : 'Account')}
                  </span>
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#FFFDF8] border border-[#DEC07C] shadow-2xl p-2 z-50 text-xs">
                    <div className="p-2 border-b border-[#DEC07C]/60">
                      <div className="font-bold text-[#4A2E16] truncate">
                        {user.name || (isHi ? 'उपयोगकर्ता' : 'User')}
                      </div>
                      <div className="text-[11px] text-[#3B2410]/80 truncate">
                        {user.email}
                      </div>
                    </div>
                    {onOpenDashboard && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          onOpenDashboard();
                        }}
                        className="w-full text-left p-2 rounded-xl hover:bg-[#FAF0D7] text-[#4A2E16] font-bold flex items-center space-x-2 transition-colors cursor-pointer mt-1"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5 text-[#B88628]" />
                        <span>{isHi ? 'मेरा वास्तु डैशबोर्ड' : 'My Vastu Dashboard'}</span>
                      </button>
                    )}
                    {onOpenDeleteData && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          onOpenDeleteData();
                        }}
                        className="w-full text-left p-2 rounded-xl hover:bg-rose-50 text-rose-700 font-bold flex items-center space-x-2 transition-colors cursor-pointer mt-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{isHi ? 'मेरा सारा डेटा हटाएं' : 'Delete All My Data'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        logout();
                      }}
                      className="w-full text-left p-2 rounded-xl hover:bg-[#FAF0D7] text-[#3B2410] flex items-center space-x-2 transition-colors cursor-pointer mt-0.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{isHi ? 'साइन आउट' : 'Sign Out'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Mobile Menu Drawer Trigger */}
            {onOpenCategoryDrawer && (
              <button
                type="button"
                onClick={onOpenCategoryDrawer}
                className="lg:hidden p-1 min-[360px]:p-1.5 sm:p-2 rounded-lg sm:rounded-xl border border-[#DEC07C] bg-[#FAF0D7] text-[#4A2E16] hover:bg-[#F3E3C3] cursor-pointer shrink-0"
                aria-label="Open Navigation Menu"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
