import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { PuterUser, puterSignUp, puterSignIn, puterSignInWithGoogle, puterSignOut, puterGetCurrentUser, getUserProfile } from '@/lib/puter';

interface PuterAuthContextType {
  user: PuterUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  signUp: (username: string, email: string, password: string, role?: 'tourist' | 'tour_guide' | 'hotel_partner' | 'admin') => Promise<{ success: boolean; user?: PuterUser; error?: string }>;  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
}

const PuterAuthContext = createContext<PuterAuthContextType | undefined>(undefined);

export function PuterAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PuterUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check for existing session on app load
    const checkAuthStatus = async () => {
      try {
        const currentUser = puterGetCurrentUser();
        if (currentUser) {
          // Fetch complete profile data
          const profile = await getUserProfile(currentUser.id);
          if (profile) {
            setUser(profile);
          } else {
            setUser(currentUser);
          }
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Error checking auth status:', error);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();

    // Listen for auth state changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'puter_app_session') {
        if (e.newValue) {
          try {
            const userData = JSON.parse(e.newValue);
            setUser(userData);
            setIsAuthenticated(true);
          } catch {
            setUser(null);
            setIsAuthenticated(false);
          }
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const signUp = async (username: string, email: string, password: string, role: 'tourist' | 'tour_guide' | 'hotel_partner' | 'admin' = 'tourist') => {
    try {
      setLoading(true);
      const result = await puterSignUp(username, email, password, role);
      
      if (result.success && result.user) {
        setUser(result.user);
        setIsAuthenticated(true);
        return { success: true, user: result.user };
      } else {
        return { success: false, error: result.error || 'Failed to create account' };
      }
    } catch (error: any) {
      return { success: false, error: error.message || 'Failed to create account' };
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      const result = await puterSignIn(email, password);
      
      if (result.success && result.user) {
        setUser(result.user);
        setIsAuthenticated(true);
        return { success: true };
      } else {
        return { success: false, error: result.error || 'Invalid credentials' };
      }
    } catch (error: any) {
      return { success: false, error: error.message || 'Failed to sign in' };
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      const result = await puterSignInWithGoogle();
      
      if (result.success && result.user) {
        setUser(result.user);
        setIsAuthenticated(true);
        return { success: true };
      } else {
        return { success: false, error: result.error || 'Failed to sign in with Google' };
      }
    } catch (error: any) {
      return { success: false, error: error.message || 'Failed to sign in with Google' };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      await puterSignOut();
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Error signing out:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PuterAuthContext.Provider value={{ 
      user, 
      loading, 
      isAuthenticated,
      signUp, 
      signIn, 
      signInWithGoogle,
      signOut 
    }}>
      {children}
    </PuterAuthContext.Provider>
  );
}

export function usePuterAuth() {
  const context = useContext(PuterAuthContext);
  if (context === undefined) {
    throw new Error('usePuterAuth must be used within a PuterAuthProvider');
  }
  return context;
}