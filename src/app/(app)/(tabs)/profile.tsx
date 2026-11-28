import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronRight, CreditCard, LogOut, Pencil, Receipt, Settings, ShieldCheck } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { supabase } from '@/client/supabase';
import { useSession } from '@/ctx';
import { getProfile, listCards, listTransactions } from '@/db/api';
import type { Profile } from '@/types/types';

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const userId = session?.user.id;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [cardCount, setCardCount] = useState(0);
  const [txCount, setTxCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    try {
      const [profileRow, cards, transactions] = await Promise.all([
        getProfile(userId),
        listCards(),
        listTransactions(300),
      ]);
      setProfile(profileRow);
      setCardCount(cards.length);
      setTxCount(transactions.length);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải hồ sơ của bạn.');
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        await load();
        if (active) setLoading(false);
      })();
      return () => {
        active = false;
      };
    }, [load])
  );

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await supabase.auth.signOut();
      setConfirmOpen(false);
      router.replace('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể đăng xuất.');
      setConfirmOpen(false);
    } finally {
      setSigningOut(false);
    }
  };

  const displayName = profile?.full_name?.trim() || 'Thành viên ví';
  const username = (profile?.email ?? session?.user.email ?? '').replace('@miaoda.com', '');
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" className="text-primary" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 32,
        }}
        contentInsetAdjustmentBehavior="automatic"
      >
        <Text className="text-2xl font-bold tracking-tight text-foreground">Hồ sơ</Text>

        <View className="mt-5 items-center gap-3 rounded-2xl border border-border bg-card p-6">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-primary">
            <Text className="text-2xl font-bold text-primary-foreground">{initials || 'W'}</Text>
          </View>
          <View className="items-center gap-1">
            <Text className="text-lg font-semibold text-foreground">{displayName}</Text>
            <Text className="text-sm text-muted-foreground">@{username || 'member'}</Text>
          </View>
          {profile?.role === 'admin' ? (
            <View className="flex-row items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1">
              <ShieldCheck size={12} className="text-accent" />
              <Text className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                Quản trị viên
              </Text>
            </View>
          ) : null}
        </View>

        <View className="mt-4 flex-row gap-3">
          <View className="flex-1 items-center gap-1 rounded-xl border border-border bg-card py-4">
            <CreditCard size={16} className="text-muted-foreground" />
            <Text className="text-lg font-bold text-foreground">{cardCount}</Text>
            <Text className="text-[11px] text-muted-foreground">Thẻ</Text>
          </View>
          <View className="flex-1 items-center gap-1 rounded-xl border border-border bg-card py-4">
            <Receipt size={16} className="text-muted-foreground" />
            <Text className="text-lg font-bold text-foreground">{txCount}</Text>
            <Text className="text-[11px] text-muted-foreground">Giao dịch</Text>
          </View>
        </View>

        <View className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
          <MenuRow
            icon={Pencil}
            label="Sửa hồ sơ"
            onPress={() => router.push('/(app)/profile/edit')}
          />
          <MenuRow
            icon={Settings}
            label="Cài đặt"
            onPress={() => router.push('/(app)/profile/settings')}
            last
          />
        </View>

        {error ? <Text className="mt-4 text-sm text-destructive">{error}</Text> : null}

        <Pressable
          onPress={() => setConfirmOpen(true)}
          className="mt-6 flex-row items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 py-3 active:opacity-70"
        >
          <LogOut size={15} className="text-destructive" />
          <Text className="text-sm font-semibold text-destructive">Đăng xuất</Text>
        </Pressable>
      </ScrollView>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Đăng xuất khỏi Pocket Wallet?</AlertDialogTitle>
            <AlertDialogDescription>
              Thẻ và giao dịch của bạn vẫn được giữ an toàn. Bạn có thể đăng nhập lại bất cứ lúc nào.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={signingOut}>
              <Text>Hủy</Text>
            </AlertDialogCancel>
            <AlertDialogAction onPress={handleSignOut} disabled={signingOut}>
              <Text>Đăng xuất</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}

function MenuRow({
  icon: Icon,
  label,
  onPress,
  last,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={
        last
          ? 'flex-row items-center gap-3 px-4 py-4 active:opacity-70'
          : 'flex-row items-center gap-3 border-b border-border px-4 py-4 active:opacity-70'
      }
    >
      <View className="h-9 w-9 items-center justify-center rounded-lg bg-secondary">
        <Icon size={16} className="text-foreground" />
      </View>
      <Text className="flex-1 text-sm font-medium text-foreground">{label}</Text>
      <ChevronRight size={16} className="text-muted-foreground" />
    </Pressable>
  );
}
