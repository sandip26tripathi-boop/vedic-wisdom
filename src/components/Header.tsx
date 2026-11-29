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
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-[#FAF6F0]/95 dark:bg-[#121110]/95 border-b border-[#EAE0D2] dark:border-[#2A2421] shadow-xs transition-colors duration-300">
      {/* Top Advisory Hotline & Trust Strip */}
      <div className="w-full bg-gradient-to-r from-[#4A0E17] via-[#5A111C] to-[#360910] text-[#FAF6F0] text-xs py-1.5 px-3 sm:px-6 border-b border-[#D4AF37]/30">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-[11px] sm:text-xs">
          <div className="flex items-center space-x-2 truncate">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="font-medium text-amber-100 truncate">
              {isHi 
                ? '१००% वैज्ञानिक एवं व्यावहारिक बिना तोड़फोड़ वास्तु जांच — केवल २ मिनट में'
                : '100% Practical & Zero-Demolition Vastu Checker — In Just 2 Minutes'}
            </span>
          </div>

          <div className="hidden sm:flex items-center space-x-4 shrink-0 text-amber-200">
            <a 
              href="https://wa.me/919039757766" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="hover:text-white transition-colors flex items-center space-x-1 font-mono text-[11px]"
            >
              <span>WhatsApp:</span>
              <strong className="underline text-[#F3E5AB]">+91 9039757766</strong>
            </a>
          </div>
        </div>
      </div>

      {/* Main Clean Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Brand Logo */}
          <a 
            href="#" 
            onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center space-x-3 group cursor-pointer"
          >
            <div className="relative p-1 rounded-xl bg-gradient-to-br from-[#D4AF37]/30 via-[#B45309]/20 to-transparent border border-[#D4AF37]/50 shadow-sm group-hover:border-[#D4AF37] transition-all">
              <SriYantraMotif className="w-8 h-8 sm:w-9 sm:h-9" animate={false} />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl font-bold tracking-wider text-[#1E1B18] dark:text-[#F5F3EF] flex items-center gap-1.5">
                VEDIC <span className="text-[#B45309] dark:text-[#D4AF37]">WISDOM</span>
              </span>
              <span className="text-[10px] sm:text-[11px] font-semibold text-[#8B4513] dark:text-stone-400 tracking-wide uppercase">
                AI Vastu Pro
              </span>
            </div>
          </a>

          {/* Right Controls: Language, Theme, & User Auth */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Quick Language Toggle */}
            <div className="flex items-center bg-stone-200/80 dark:bg-stone-800/80 rounded-full p-0.5 border border-stone-300 dark:border-stone-700">
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-2.5 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${
                  currentLang === 'en'
                    ? 'bg-[#4A0E17] text-white shadow-xs'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('hi')}
                className={`px-2.5 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${
                  currentLang === 'hi'
                    ? 'bg-[#4A0E17] text-white shadow-xs'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                हिन्दी
              </button>
            </div>

            {/* Day / Night Mode Toggle */}
            <button
              type="button"
              onClick={onThemeToggle}
              className="p-2 rounded-full border border-stone-300 dark:border-stone-700 bg-white/80 dark:bg-stone-800/80 text-stone-700 dark:text-amber-300 hover:bg-stone-100 dark:hover:bg-stone-700 transition-colors cursor-pointer"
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
                  className="flex items-center space-x-2 p-1.5 sm:px-3 sm:py-1.5 rounded-full border border-[#D4AF37]/50 bg-stone-100 dark:bg-stone-800/90 hover:border-[#D4AF37] transition-all cursor-pointer"
                >
                  {user.photoURL ? (
                    <img 
                      src={user.photoURL} 
                      alt={user.name || 'User'} 
                      className="w-6 h-6 rounded-full object-cover border border-amber-500" 
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-[#4A0E17] text-amber-300 flex items-center justify-center font-bold text-xs">
                      {(user.name || user.email || 'U')[0].toUpperCase()}
                    </div>
                  )}
                  <span className="hidden sm:inline text-xs font-semibold text-stone-800 dark:text-stone-200 max-w-[100px] truncate">
                    {user.name || 'Account'}
                  </span>
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-[#1A1816] border border-amber-500/30 shadow-2xl p-2 z-50 text-xs">
                    <div className="p-2 border-b border-stone-200 dark:border-stone-800">
                      <div className="font-bold text-stone-900 dark:text-white truncate">
                        {user.name || 'User'}
                      </div>
                      <div className="text-[11px] text-stone-500 truncate">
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
                className="flex items-center space-x-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-gradient-to-r from-[#4A0E17] to-[#781827] text-white text-xs font-semibold shadow-md hover:from-[#5c121d] hover:to-[#8c1c2e] transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              >
                <LogIn className="w-3.5 h-3.5 text-amber-300" />
                <span>{isSigningIn ? (isHi ? 'लॉगिन...' : 'Signing in...') : (isHi ? 'गूगल लॉगिन' : 'Sign in')}</span>
              </button>
            )}

          </div>

        </div>
      </div>
    </header>
  );
};
