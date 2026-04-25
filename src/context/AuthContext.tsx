import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  signInGoogle: () => Promise<void>;
  signUpEmail: (email: string, pass: string, name: string) => Promise<void>;
  signInEmail: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (uid: string, email: string, name: string) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', uid)
        .single();
      
      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setUser(data as UserProfile);
      } else {
        const adminEmails = ['vermashobhit1994@gmail.com'];
        const role: UserRole = adminEmails.includes(email.toLowerCase()) ? 'admin' : 'viewer';
        
        const newProfile: UserProfile = {
          id: uid,
          name: name,
          email: email,
          role: role
        };
        const { error: insertError } = await supabase
          .from('users')
          .insert(newProfile);
        
        if (insertError) throw insertError;
        setUser(newProfile);
      }
    } catch (error) {
      console.error("Error fetching profile from Supabase:", error);
    }
  };

  useEffect(() => {
    // 1. Check current session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchProfile(
          session.user.id, 
          session.user.email || '', 
          session.user.user_metadata?.full_name || 'Anonymous'
        );
      }
      setLoading(false);
    });

    // 2. Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        await fetchProfile(
          session.user.id, 
          session.user.email || '', 
          session.user.user_metadata?.full_name || 'Anonymous'
        );
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
    });
    if (error) throw error;
  };

  const signUpEmail = async (email: string, pass: string, name: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: {
        data: {
          full_name: name
        }
      }
    });
    if (error) throw error;
    if (data.user) {
      await fetchProfile(data.user.id, email, name);
    }
  };

  const signInEmail = async (email: string, pass: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });
    if (error) throw error;
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const refreshProfile = async () => {
    const { data: { user: supabaseUser } } = await supabase.auth.getUser();
    if (supabaseUser) {
      await fetchProfile(
        supabaseUser.id, 
        supabaseUser.email || '', 
        supabaseUser.user_metadata?.full_name || ''
      );
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInGoogle, signUpEmail, signInEmail, logout, refreshProfile }}>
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
