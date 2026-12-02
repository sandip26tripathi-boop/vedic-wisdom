import React, { useState, useEffect } from 'react';
import { SriYantraMotif } from './SriYantraMotif.tsx';
import { 
  Sun, 
  Moon, 
  User, 
  LogOut,
  Sparkles,
  Compass,
  CheckCircle2,
  LogIn
} from 'lucide-react';
import { Language, Theme } from '../types/index.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface HeaderProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  currentTheme: Theme;
  onThemeToggle: () => void;
  onOpenBooking?: (serviceType?: string) => void;
  onOpenDashboard?: () => void;
  onOpenCopilot?: () => void;
  onOpenGenerateReport?: () => void;
  onOpenCategoryDrawer?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLang,
  onLanguageChange,
  currentTheme,
  onThemeToggle,
  onOpenBooking
}) => {
  const { user, isAuthenticated, loginWithFirebaseGoogle, logout } = useAuth();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);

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

  const handleGoogleSignIn = async () => {
    try {
      setIsSigningIn(true);
      await loginWithFirebaseGoogle();
    } catch (err) {
      console.error('Google Sign-In Error:', err);
    } finally {
      setIsSigningIn(false);
    }
  };

  const isHi = currentLang === 'hi';

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-[#FDFBF7]/95 dark:bg-[#0F172A]/95 border-b border-[#DFC48C] dark:border-[#D4AF37]/35 shadow-xs transition-colors duration-300">
      {/* Main Clean Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Brand Logo */}
          <a 
            href="#" 
            onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center space-x-3 group cursor-pointer"
          >
            <div className="relative p-1 rounded-xl bg-gradient-to-br from-[#D4AF37]/30 via-[#C59B27]/20 to-transparent border border-[#DFC48C] shadow-sm group-hover:border-[#D4AF37] transition-all">
              <SriYantraMotif className="w-8 h-8 sm:w-9 sm:h-9" animate={false} />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl font-bold tracking-wider text-[#14213D] dark:text-[#F8FAFC] flex items-center gap-1.5">
                VEDIC <span className="text-[#C59B27] dark:text-[#D4AF37]">WISDOM</span>
              </span>
              <span className="text-[10px] sm:text-[11px] font-semibold text-[#1B6B50] dark:text-[#F3E5AB] tracking-wide uppercase">
                AI Vastu Pro
              </span>
            </div>
          </a>

          {/* Right Controls: Language, Theme, & User Auth */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Quick Language Toggle */}
            <div className="flex items-center bg-[#F7F1E3] dark:bg-[#1E293B] rounded-full p-0.5 border border-[#DFC48C] dark:border-[#D4AF37]/35">
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-2.5 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${
                  currentLang === 'en'
                    ? 'bg-gradient-to-r from-[#C59B27] to-[#D4AF37] text-[#0F172A] shadow-xs'
                    : 'text-[#14213D] dark:text-[#F8FAFC] hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('hi')}
                className={`px-2.5 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${
                  currentLang === 'hi'
                    ? 'bg-gradient-to-r from-[#C59B27] to-[#D4AF37] text-[#0F172A] shadow-xs'
                    : 'text-[#14213D] dark:text-[#F8FAFC] hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                हिन्दी
              </button>
            </div>

            {/* Day / Night Mode Toggle */}
            <button
              type="button"
              onClick={onThemeToggle}
              className="p-2 rounded-full border border-[#DFC48C] dark:border-[#D4AF37]/35 bg-white dark:bg-[#1E293B] text-[#14213D] dark:text-[#F3E5AB] hover:bg-[#F7F1E3] dark:hover:bg-slate-700 transition-colors cursor-pointer"
              aria-label={currentTheme === 'dark' ? 'Switch to Day Mode' : 'Switch to Night Mode'}
              title={currentTheme === 'dark' ? 'Day Mode' : 'Night Mode'}
            >
              {currentTheme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-stone-700" />
              )}
            </button>

            {/* Authentication: Google Sign-In or User Profile */}
            {isAuthenticated && user ? (
              <div id="header-profile-dropdown-container" className="relative">
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center space-x-2 p-1.5 sm:px-3 sm:py-1.5 rounded-full border border-[#DFC48C] dark:border-[#D4AF37]/40 bg-[#F7F1E3] dark:bg-[#1E293B] hover:border-[#D4AF37] transition-all cursor-pointer"
                >
                  {user.avatar ? (
                    <img 
                      src={user.avatar} 
                      alt={user.name || 'User'} 
                      className="w-6 h-6 rounded-full object-cover border border-[#D4AF37]" 
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-[#14213D] text-[#F3E5AB] flex items-center justify-center font-bold text-xs">
                      {(user.name || user.email || 'U')[0].toUpperCase()}
                    </div>
                  )}
                  <span className="hidden sm:inline text-xs font-semibold text-[#14213D] dark:text-[#F8FAFC] max-w-[100px] truncate">
                    {user.name || 'Account'}
                  </span>
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-[#1E293B] border border-[#DFC48C] dark:border-[#D4AF37]/35 shadow-2xl p-2 z-50 text-xs">
                    <div className="p-2 border-b border-[#DFC48C]/40 dark:border-slate-700">
                      <div className="font-bold text-[#14213D] dark:text-[#F8FAFC] truncate">
                        {user.name || 'User'}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {user.email}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        logout();
                      }}
                      className="w-full text-left p-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center space-x-2 transition-colors cursor-pointer mt-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{isHi ? 'साइन आउट' : 'Sign Out'}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                className="flex items-center space-x-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-gradient-to-r from-[#C59B27] to-[#D4AF37] text-[#0F172A] text-xs font-extrabold shadow-md hover:opacity-95 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              >
                <LogIn className="w-3.5 h-3.5 text-[#0F172A]" />
                <span>{isSigningIn ? (isHi ? 'लॉगिन...' : 'Signing in...') : (isHi ? 'गूगल लॉगिन' : 'Sign in')}</span>
              </button>
            )}

          </div>

        </div>
      </div>
    </header>
  );
};
