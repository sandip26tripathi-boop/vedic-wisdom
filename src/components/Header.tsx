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
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-[#FFFDF8]/95 dark:bg-[#16221C]/95 border-b border-[#C9A654] shadow-xs transition-colors duration-300">
      {/* Main Clean Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Brand Logo */}
          <a 
            href="#" 
            onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center space-x-3 group cursor-pointer"
          >
            <div className="relative p-1 rounded-xl bg-gradient-to-br from-[#F8F1DC] via-[#FAF3DF] to-[#EEF4EB] dark:from-[#1E2E26] dark:to-[#25382E] border border-[#C9A654] shadow-sm group-hover:border-[#8C6A28] transition-all">
              <SriYantraMotif className="w-8 h-8 sm:w-9 sm:h-9" animate={false} />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl font-bold tracking-wider text-[#1B4332] dark:text-[#FBF8F1] flex items-center gap-1.5">
                VEDIC <span className="text-[#8C6A28] dark:text-[#D4AF5A]">WISDOM</span>
              </span>
              <span className="text-[10px] sm:text-[11px] font-semibold text-[#36423A] dark:text-[#B7D7B4] tracking-wide uppercase">
                AI Vastu Pro
              </span>
            </div>
          </a>

          {/* Right Controls: Language, Theme, & User Auth */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Quick Language Toggle */}
            <div className="flex items-center bg-[#FAF3DF] dark:bg-[#25382E] rounded-full p-0.5 border-[1.5px] border-[#6E8B6B] dark:border-[#C9A654]">
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-2.5 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${
                  currentLang === 'en'
                    ? 'bg-[#1E4D3B] text-[#FFFDF8] dark:bg-[#D4AF5A] dark:text-[#16221C] shadow-xs'
                    : 'text-[#1F2D24] dark:text-[#FBF8F1] hover:bg-[#EEF4EB] dark:hover:bg-[#1E2E26]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('hi')}
                className={`px-2.5 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${
                  currentLang === 'hi'
                    ? 'bg-[#1E4D3B] text-[#FFFDF8] dark:bg-[#D4AF5A] dark:text-[#16221C] shadow-xs'
                    : 'text-[#1F2D24] dark:text-[#FBF8F1] hover:bg-[#EEF4EB] dark:hover:bg-[#1E2E26]'
                }`}
              >
                हिन्दी
              </button>
            </div>

            {/* Day / Night Mode Toggle */}
            <button
              type="button"
              onClick={onThemeToggle}
              className="p-2 rounded-full border-[1.5px] border-[#6E8B6B] dark:border-[#C9A654] bg-[#FAF3DF] dark:bg-[#25382E] text-[#1F2D24] dark:text-[#FBF8F1] hover:bg-[#EEF4EB] dark:hover:bg-[#1E2E26] transition-colors cursor-pointer"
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
                  className="flex items-center space-x-2 p-1.5 sm:px-3 sm:py-1.5 rounded-full border-[1.5px] border-[#6E8B6B] dark:border-[#C9A654] bg-[#FAF3DF] dark:bg-[#25382E] hover:bg-[#EEF4EB] transition-all cursor-pointer"
                >
                  {user.avatar ? (
                    <img 
                      src={user.avatar} 
                      alt={user.name || 'User'} 
                      className="w-6 h-6 rounded-full object-cover border border-[#C9A654]" 
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-[#1E4D3B] text-[#FFFDF8] flex items-center justify-center font-bold text-xs">
                      {(user.name || user.email || 'U')[0].toUpperCase()}
                    </div>
                  )}
                  <span className="hidden sm:inline text-xs font-semibold text-[#1F2D24] dark:text-[#FBF8F1] max-w-[100px] truncate">
                    {user.name || 'Account'}
                  </span>
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#FFFDF8] dark:bg-[#1E2E26] border border-[#C9A654] shadow-2xl p-2 z-50 text-xs">
                    <div className="p-2 border-b border-[#C9A654]/40">
                      <div className="font-bold text-[#1B2B22] dark:text-[#FBF8F1] truncate">
                        {user.name || 'User'}
                      </div>
                      <div className="text-[11px] text-[#556359] dark:text-[#B7D7B4] truncate">
                        {user.email}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        logout();
                      }}
                      className="w-full text-left p-2 rounded-xl hover:bg-rose-50 dark:hover:bg-[#25382E] text-rose-700 dark:text-rose-300 flex items-center space-x-2 transition-colors cursor-pointer mt-1"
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
                className="flex items-center space-x-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-[#1E4D3B] hover:bg-[#163A2C] dark:bg-[#D4AF5A] dark:hover:bg-[#DFBE6F] border-[1.5px] border-[#C9A654] text-[#FFFDF8] dark:text-[#16221C] text-xs font-semibold dark:font-bold shadow-md transition-all cursor-pointer active:scale-95 disabled:opacity-50"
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
