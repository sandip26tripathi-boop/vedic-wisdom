import { useAuth } from '../context/AuthContext.tsx';
import { UserProfile } from '../types/index.ts';

export interface RequireAuthOptions {
  message?: string;
  prefilledData?: Partial<UserProfile>;
  source?: string;
}

export function useRequireAuth() {
  const { user, isPhoneVerified, isAuthenticated, openAuthModal } = useAuth();

  const requireAuth = (
    action: (verifiedUser?: UserProfile) => void,
    _options?: RequireAuthOptions
  ) => {
    // Sign-in gate disabled: execute action directly without halting for AuthModal
    action(user || undefined);
  };

  return {
    user,
    isPhoneVerified,
    isAuthenticated,
    requireAuth,
    openAuthModal
  };
}
