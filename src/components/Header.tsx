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
  const { user, isAuthenticated, loginWithFirebaseGoogle, openAuthModal, logout } = useAuth();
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
    } catch (err: any) {
      if (err?.message !== 'REDIRECT_INITIATED') {
        console.warn('Google Sign-In fallback to AuthModal:', err);
        openAuthModal({
          message: currentLang === 'hi'
            ? 'कृपया Google या ईमेल द्वारा साइन इन करें।'
            : 'Please sign in with Google or your email.'
        });
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const isHi = currentLang === 'hi';

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-[#FFFDF8]/95 dark:bg-[#F3E6CE]/95 border-b border-[#DEC07C] shadow-[0_4px_20px_rgba(198,139,44,0.12)] transition-colors duration-300">
      {/* Main Clean Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Brand Logo */}
          <a 
            href="#" 
            onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center space-x-3 group cursor-pointer"
          >
            <div className="relative p-1 rounded-xl bg-gradient-to-br from-[#FAF0D7] via-[#F3E3C3] to-[#EFE0C2] border border-[#DEC07C] shadow-sm group-hover:border-[#B88628] transition-all">
              <SriYantraMotif className="w-8 h-8 sm:w-9 sm:h-9" animate={false} />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl font-bold tracking-wider text-[#4A2E16] flex items-center gap-1.5">
                VEDIC <span className="text-[#B88628]">WISDOM</span>
              </span>
              <span className="text-[10px] sm:text-[11px] font-semibold text-[#3B2410] tracking-wide uppercase">
                AI Vastu Pro
              </span>
            </div>
          </a>

          {/* Right Controls: Language, Theme, & User Auth */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Quick Language Toggle */}
            <div className="flex items-center bg-[#FAF0D7] rounded-full p-0.5 border border-[#DEC07C]">
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-2.5 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${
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
                className={`px-2.5 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${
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
              className="p-2 rounded-full border border-[#DEC07C] bg-[#FAF0D7] text-[#4A2E16] hover:bg-[#F3E3C3] transition-colors cursor-pointer"
              aria-label={currentTheme === 'dark' ? 'Switch to Bright Pearl Ivory Mode' : 'Switch to Warm Parchment Mode'}
              title={currentTheme === 'dark' ? 'Bright Ivory Mode' : 'Eye-Comfort Parchment Mode'}
            >
              {currentTheme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#B88628]" />
              ) : (
                <Moon className="w-4 h-4 text-[#4A2E16]" />
              )}
            </button>

            {/* Authentication: Google Sign-In or User Profile */}
            {isAuthenticated && user ? (
              <div id="header-profile-dropdown-container" className="relative">
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center space-x-2 p-1.5 sm:px-3 sm:py-1.5 rounded-full border border-[#DEC07C] bg-[#FAF0D7] hover:bg-[#F3E3C3] transition-all cursor-pointer"
                >
                  {user.avatar ? (
                    <img 
                      src={user.avatar} 
                      alt={user.name || 'User'} 
                      className="w-6 h-6 rounded-full object-cover border border-[#B88628]" 
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] text-[#38210D] flex items-center justify-center font-bold text-xs">
                      {(user.name || user.email || 'U')[0].toUpperCase()}
                    </div>
                  )}
                  <span className="hidden sm:inline text-xs font-semibold text-[#3B2410] max-w-[100px] truncate">
                    {user.name || 'Account'}
                  </span>
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#FFFDF8] border border-[#DEC07C] shadow-2xl p-2 z-50 text-xs">
                    <div className="p-2 border-b border-[#DEC07C]/60">
                      <div className="font-bold text-[#4A2E16] truncate">
                        {user.name || 'User'}
                      </div>
                      <div className="text-[11px] text-[#3B2410]/80 truncate">
                        {user.email}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        logout();
                      }}
                      className="w-full text-left p-2 rounded-xl hover:bg-[#FAF0D7] text-rose-700 flex items-center space-x-2 transition-colors cursor-pointer mt-1"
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
                className="flex items-center space-x-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-gradient-to-r from-[#E5B95C] to-[#D4A23E] hover:opacity-95 border border-[#B88628] text-[#38210D] text-xs font-bold shadow-md transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{isSigningIn ? (isHi ? 'लॉगिन...' : 'Signing in...') : (isHi ? 'गूगल लॉगिन' : 'Sign in')}</span>
              </button>
            )}

          </div>

        </div>
      </div>
    </header>
  );
};
