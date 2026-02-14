import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '@/db/supabase';
import type { User } from '@supabase/supabase-js';
import type { Profile } from '@/types';

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('获取用户信息失败:', error);
    return null;
  }
  return data;
}
interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signInWithUsername: (username: string, password: string) => Promise<{ error: Error | null }>;
  signUpWithUsername: (username: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (emailOrPhone: string, password?: string, isPhone?: boolean) => Promise<{ error: Error | null }>;
  verifyOtp: (emailOrPhone: string, token: string, type: 'signup' | 'sms_login' | 'email_login' | 'phone_change' | 'email_change' | 'recovery') => Promise<{ error: Error | null }>;
  signIn: (emailOrPhone: string, password?: string, isPhone?: boolean) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = async () => {
    if (!user) {
      setProfile(null);
      return;
    }

    let profileData = await getProfile(user.id);
    
    // Fallback: If profile is missing (e.g. trigger failed), try to create it manually
    if (!profileData && user.email) {
      console.warn('Profile missing for user, attempting recovery...');
      const { error: recoveryError } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          email: user.email,
          role: 'user' as any
        } as any);
      
      if (!recoveryError) {
        profileData = await getProfile(user.id);
      }
    }
    
    setProfile(profileData);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    // In this function, do NOT use any await calls. Use `.then()` instead to avoid deadlocks.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [user]);

  const signInWithUsername = async (username: string, password: string) => {
    try {
      const email = `${username}@miaoda.com`;
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signUpWithUsername = async (username: string, password: string) => {
    try {
      const email = `${username}@miaoda.com`;
      // Use Edge Function to create a pre-confirmed user for usernames
      const { data, error: functionError } = await supabase.functions.invoke('auth_helper', {
        body: {
          action: 'create_confirmed_user',
          email,
          password,
          username
        }
      });

      if (functionError) {
        const errorMsg = await functionError?.context?.text();
        throw new Error(errorMsg || functionError.message);
      }
      
      if (data.error) throw new Error(data.error);

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const formatPhone = (val: string) => {
    const cleaned = val.replace(/\s+/g, '');
    if (/^\d{10}$/.test(cleaned)) {
      return `+91${cleaned}`;
    }
    if (/^\d{12}$/.test(cleaned) && cleaned.startsWith('91')) {
      return `+${cleaned}`;
    }
    return cleaned.startsWith('+') ? cleaned : `+${cleaned}`;
  };

  const signUp = async (emailOrPhone: string, password?: string, isPhone?: boolean) => {
    try {
      if (!password) throw new Error("Password is required for registration");
      const formatted = isPhone ? formatPhone(emailOrPhone) : emailOrPhone;
      
      const { error } = await supabase.auth.signUp(
        isPhone 
          ? { phone: formatted, password } 
          : { email: formatted, password }
      );
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const verifyOtp = async (emailOrPhone: string, token: string, type: any) => {
    try {
      const isPh = isPhoneValue(emailOrPhone);
      const formatted = isPh ? formatPhone(emailOrPhone) : emailOrPhone;
      
      const { error } = await supabase.auth.verifyOtp(
        isPh
          ? { phone: formatted, token, type }
          : { email: formatted, token, type }
      );
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signIn = async (emailOrPhone: string, password?: string, isPhone?: boolean) => {
    try {
      if (!password) throw new Error("Password is required");
      const formatted = isPhone ? formatPhone(emailOrPhone) : emailOrPhone;
      
      const { error } = await supabase.auth.signInWithPassword(
        isPhone 
          ? { phone: formatted, password } 
          : { email: formatted, password }
      );
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const isPhoneValue = (val: string) => /^\+?[1-9]\d{1,14}$/.test(val) || /^\d{10,12}$/.test(val);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      profile, 
      loading, 
      signInWithUsername, 
      signUpWithUsername, 
      signUp,
      verifyOtp,
      signIn,
      signOut, 
      refreshProfile 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
