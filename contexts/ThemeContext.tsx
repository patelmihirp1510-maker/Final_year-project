import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({ isDark: false, toggleTheme: () => {} });

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [isDark, setIsDark] = useState(() => {
    const stored = localStorage.getItem('salesai-theme');
    return stored ? stored === 'dark' : false;
  });

  // Apply theme class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('salesai-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  // Load theme from DB on sign-in
  useEffect(() => {
    const loadFromDB = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('theme_preference')
        .eq('user_id', user.id)
        .single();

      if (profile?.theme_preference) {
        const dbDark = profile.theme_preference === 'dark';
        setIsDark(dbDark);
        localStorage.setItem('salesai-theme', profile.theme_preference);
      }
    };

    loadFromDB();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') loadFromDB();
    });

    return () => subscription.unsubscribe();
  }, []);

  // Save to DB when toggled
  const saveTooDB = useCallback(async (dark: boolean) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase
      .from('profiles')
      .update({ theme_preference: dark ? 'dark' : 'light' } as any)
      .eq('user_id', user.id);
  }, []);

  const toggleTheme = () => {
    setIsDark(prev => {
      const next = !prev;
      saveTooDB(next);
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
