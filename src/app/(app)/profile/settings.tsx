import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useSession } from '@/ctx';
import { getProfile, updateProfile } from '@/db/api';
import { useThemePreference, type ThemePreference } from '@/lib/theme-provider';

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const userId = session?.user.id;
  const { preference, setPreference } = useThemePreference();

  const [notify, setNotify] = useState(true);
  const [biometric, setBiometric] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!userId) return;
    try {
      const profile = await getProfile(userId);
      if (profile) {
        setNotify(profile.notify_enabled);
        setBiometric(profile.biometric_enabled);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your settings.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const persist = async (patch: { notify_enabled?: boolean; biometric_enabled?: boolean }) => {
    if (!userId) return;
    try {
      await updateProfile(userId, patch);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save this setting.');
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Settings" showBack />
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" className="text-primary" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 40 }}
          contentInsetAdjustmentBehavior="automatic"
        >
          <Text className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Appearance
          </Text>
          <View className="rounded-2xl border border-border bg-card p-4">
            <Text className="text-sm font-medium text-foreground">Theme</Text>
            <View className="mt-3 flex-row rounded-xl bg-secondary p-1">
              {THEME_OPTIONS.map((option) => {
                const active = preference === option.value;
                return (
                  <Pressable
                    key={option.value}
                    onPress={() => setPreference(option.value)}
                    className={
                      active
                        ? 'flex-1 items-center rounded-lg bg-card py-2 active:opacity-80'
                        : 'flex-1 items-center rounded-lg py-2 active:opacity-80'
                    }
                  >
                    <Text
                      className={
                        active
                          ? 'text-xs font-semibold text-foreground'
                          : 'text-xs font-medium text-muted-foreground'
                      }
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Text className="mb-2 mt-6 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Notifications
          </Text>
          <View className="rounded-2xl border border-border bg-card">
            <View className="flex-row items-center justify-between px-4 py-4">
              <View className="flex-1 pr-4">
                <Text className="text-sm font-medium text-foreground">Offer alerts</Text>
                <Text className="mt-0.5 text-xs text-muted-foreground">
                  Get notified about new deals and expiring cards.
                </Text>
              </View>
              <Switch
                value={notify}
                onValueChange={(value) => {
                  setNotify(value);
                  persist({ notify_enabled: value });
                }}
                trackColor={{ false: '#C9D1D5', true: '#00C48C' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          <Text className="mb-2 mt-6 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Security
          </Text>
          <View className="rounded-2xl border border-border bg-card">
            <View className="flex-row items-center justify-between px-4 py-4">
              <View className="flex-1 pr-4">
                <Text className="text-sm font-medium text-foreground">Require unlock</Text>
                <Text className="mt-0.5 text-xs text-muted-foreground">
                  Ask for device authentication before revealing card numbers.
                </Text>
              </View>
              <Switch
                value={biometric}
                onValueChange={(value) => {
                  setBiometric(value);
                  persist({ biometric_enabled: value });
                }}
                trackColor={{ false: '#C9D1D5', true: '#00C48C' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          {error ? <Text className="mt-4 text-sm text-destructive">{error}</Text> : null}

          <View className="mt-8 items-center gap-1">
            <Text className="text-xs font-semibold text-foreground">Pocket Wallet</Text>
            <Text className="text-[11px] text-muted-foreground">Version 1.0.0</Text>
          </View>
        </ScrollView>
      )}
    </Screen>
  );
}
