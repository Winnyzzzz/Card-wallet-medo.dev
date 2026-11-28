import { useColorScheme } from 'nativewind';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { useSession } from '@/ctx';
import { getProfile, updateProfile } from '@/db/api';

export type ThemePreference = 'light' | 'dark' | 'system';

type ThemeContextValue = {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  preference: 'system',
  setPreference: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { setColorScheme } = useColorScheme();
  const { session } = useSession();
  const userId = session?.user.id;
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  useEffect(() => {
    setColorScheme(preference);
  }, [preference, setColorScheme]);

  useEffect(() => {
    let active = true;
    if (!userId) {
      setPreferenceState('system');
      return;
    }
    getProfile(userId)
      .then((profile) => {
        if (!active || !profile) return;
        const stored = profile.theme_preference;
        if (stored === 'light' || stored === 'dark' || stored === 'system') {
          setPreferenceState(stored);
        }
      })
      .catch(() => {
        // Keep the current preference when the profile cannot be loaded.
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const setPreference = useCallback(
    (next: ThemePreference) => {
      setPreferenceState(next);
      if (userId) {
        updateProfile(userId, { theme_preference: next }).catch(() => {
          // Preference stays applied locally even if the sync fails.
        });
      }
    },
    [userId]
  );

  const value = useMemo(() => ({ preference, setPreference }), [preference, setPreference]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useThemePreference = () => useContext(ThemeContext);
