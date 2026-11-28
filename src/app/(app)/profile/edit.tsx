import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useSession } from '@/ctx';
import { getProfile, updateProfile } from '@/db/api';

export default function EditProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const userId = session?.user.id;

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!userId) return;
    try {
      const profile = await getProfile(userId);
      setFullName(profile?.full_name ?? '');
      setUsername((profile?.email ?? session?.user.email ?? '').replace('@miaoda.com', ''));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải hồ sơ của bạn.');
    } finally {
      setLoading(false);
    }
  }, [userId, session?.user.email]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async () => {
    if (!userId) return;
    const trimmed = fullName.trim();
    if (!trimmed) {
      setError('Vui lòng nhập họ và tên.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await updateProfile(userId, { full_name: trimmed });
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể lưu hồ sơ của bạn.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Sửa hồ sơ" showBack />
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" className="text-primary" />
        </View>
      ) : (
        <KeyboardAvoidingView
          behavior={process.env.EXPO_OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <ScrollView
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 40 }}
            keyboardShouldPersistTaps="handled"
            contentInsetAdjustmentBehavior="automatic"
          >
            <View className="gap-5">
              <View className="gap-2">
                <Text className="text-sm font-medium text-foreground">Họ và tên</Text>
                <TextInput
                  className="h-12 rounded-xl border border-input bg-card px-3 text-base text-foreground"
                  placeholder="Tên của bạn"
                  placeholderTextColor="#8A9499"
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                  returnKeyType="done"
                  onSubmitEditing={handleSave}
                />
              </View>

              <View className="gap-2">
                <Text className="text-sm font-medium text-foreground">Tên đăng nhập</Text>
                <View className="h-12 justify-center rounded-xl border border-border bg-secondary px-3">
                  <Text className="text-base text-muted-foreground">@{username || 'member'}</Text>
                </View>
                <Text className="text-xs text-muted-foreground">
                  Tên đăng nhập không thể thay đổi.
                </Text>
              </View>

              {error ? <Text className="text-sm text-destructive">{error}</Text> : null}

              <Pressable
                onPress={handleSave}
                disabled={saving}
                className="h-12 flex-row items-center justify-center rounded-xl bg-primary active:opacity-80"
                style={saving ? { opacity: 0.6 } : undefined}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text className="text-base font-semibold text-primary-foreground">
                    Lưu thay đổi
                  </Text>
                )}
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </Screen>
  );
}
