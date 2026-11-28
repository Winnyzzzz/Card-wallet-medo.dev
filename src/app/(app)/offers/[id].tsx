import * as Clipboard from 'expo-clipboard';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Bookmark, BookmarkCheck, Check, Copy } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { getOffer, listSavedOffers, saveOffer, unsaveOffer } from '@/db/api';
import { formatDate } from '@/lib/format';
import type { Offer } from '@/types/types';

export default function OfferDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [offer, setOffer] = useState<Offer | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const [row, savedRows] = await Promise.all([getOffer(id), listSavedOffers()]);
      setOffer(row);
      setSaved(savedRows.some((item) => item.offer_id === id));
      setError(row ? '' : 'Ưu đãi này không còn khả dụng.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải ưu đãi này.');
    }
  }, [id]);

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

  const toggleSave = async () => {
    if (!offer) return;
    setBusy(true);
    try {
      if (saved) {
        await unsaveOffer(offer.id);
        setSaved(false);
      } else {
        await saveOffer(offer.id);
        setSaved(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể cập nhật ưu đãi đã lưu.');
    } finally {
      setBusy(false);
    }
  };

  const copyCode = async () => {
    if (!offer) return;
    await Clipboard.setStringAsync(offer.promo_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" className="text-primary" />
      </View>
    );
  }

  if (!offer) {
    return (
      <Screen>
        <ScreenHeader title="Ưu đãi" showBack />
        <View className="items-center px-6 py-16">
          <Text className="text-center text-sm text-destructive">
            {error || 'Ưu đãi này không còn khả dụng.'}
          </Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="Ưu đãi" showBack />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 40 }}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View
          className="items-center justify-center gap-2 rounded-2xl p-8"
          style={{ backgroundColor: offer.accent_color }}
        >
          <Text className="text-3xl font-extrabold text-white">{offer.discount_label}</Text>
          <Text className="text-sm font-medium text-white/85">{offer.brand}</Text>
        </View>

        <Text className="mt-5 text-xl font-bold tracking-tight text-foreground">{offer.title}</Text>
        <Text className="mt-2 text-sm leading-6 text-muted-foreground">{offer.description}</Text>

        <View className="mt-5 rounded-2xl border border-border bg-card p-4">
          <Text className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Mã giảm giá
          </Text>
          <View className="mt-2 flex-row items-center justify-between gap-3">
            <Text className="text-lg font-bold tracking-[2px] text-foreground">
              {offer.promo_code}
            </Text>
            <Pressable
              onPress={copyCode}
              className="flex-row items-center gap-1.5 rounded-lg bg-secondary px-3 py-2 active:opacity-70"
            >
              {copied ? (
                <Check size={14} className="text-accent" />
              ) : (
                <Copy size={14} className="text-foreground" />
              )}
              <Text className="text-xs font-semibold text-foreground">
                {copied ? 'Đã sao chép' : 'Sao chép'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View className="mt-4 rounded-2xl border border-border bg-card p-4">
          <Text className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Điều kiện áp dụng
          </Text>
          <Text className="mt-2 text-sm leading-6 text-foreground">{offer.terms || '—'}</Text>
          <Text className="mt-3 text-xs text-muted-foreground">
            Có hiệu lực đến {formatDate(offer.valid_until)}
          </Text>
        </View>

        {error ? <Text className="mt-4 text-sm text-destructive">{error}</Text> : null}

        <Pressable
          onPress={toggleSave}
          disabled={busy}
          className={
            saved
              ? 'mt-6 h-12 flex-row items-center justify-center gap-2 rounded-xl border border-border bg-card active:opacity-80'
              : 'mt-6 h-12 flex-row items-center justify-center gap-2 rounded-xl bg-primary active:opacity-80'
          }
          style={busy ? { opacity: 0.6 } : undefined}
        >
          {saved ? (
            <BookmarkCheck size={16} className="text-accent" />
          ) : (
            <Bookmark size={16} className="text-primary-foreground" />
          )}
          <Text
            className={
              saved
                ? 'text-base font-semibold text-foreground'
                : 'text-base font-semibold text-primary-foreground'
            }
          >
            {saved ? 'Đã lưu vào ví' : 'Lưu ưu đãi này'}
          </Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
