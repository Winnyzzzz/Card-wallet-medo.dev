import { useFocusEffect, useRouter } from 'expo-router';
import { Bookmark, BookmarkCheck, Tag } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { listOffers, listSavedOffers, saveOffer, unsaveOffer } from '@/db/api';
import { formatDate } from '@/lib/format';
import type { Offer } from '@/types/types';

export default function OffersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'all' | 'saved'>('all');
  const [pendingId, setPendingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [offerRows, savedRows] = await Promise.all([listOffers(), listSavedOffers()]);
      setOffers(offerRows);
      setSavedIds(savedRows.map((row) => row.offer_id));
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load offers.');
    }
  }, []);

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

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  }, [load]);

  const toggleSave = useCallback(
    async (offerId: string) => {
      const isSaved = savedIds.includes(offerId);
      setPendingId(offerId);
      try {
        if (isSaved) {
          await unsaveOffer(offerId);
          setSavedIds((prev) => prev.filter((id) => id !== offerId));
        } else {
          await saveOffer(offerId);
          setSavedIds((prev) => [...prev, offerId]);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not update your saved offers.');
      } finally {
        setPendingId(null);
      }
    },
    [savedIds]
  );

  const visible = useMemo(
    () => (tab === 'saved' ? offers.filter((offer) => savedIds.includes(offer.id)) : offers),
    [offers, savedIds, tab]
  );

  const header = (
    <View className="gap-5 pb-4">
      <View>
        <Text className="text-2xl font-bold tracking-tight text-foreground">Offers</Text>
        <Text className="text-sm text-muted-foreground">
          {savedIds.length} saved {savedIds.length === 1 ? 'offer' : 'offers'}
        </Text>
      </View>

      <View className="flex-row rounded-xl bg-secondary p-1">
        <Pressable
          onPress={() => setTab('all')}
          className={
            tab === 'all'
              ? 'flex-1 items-center rounded-lg bg-card py-2 active:opacity-80'
              : 'flex-1 items-center rounded-lg py-2 active:opacity-80'
          }
        >
          <Text
            className={
              tab === 'all'
                ? 'text-sm font-semibold text-foreground'
                : 'text-sm font-medium text-muted-foreground'
            }
          >
            All offers
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('saved')}
          className={
            tab === 'saved'
              ? 'flex-1 items-center rounded-lg bg-card py-2 active:opacity-80'
              : 'flex-1 items-center rounded-lg py-2 active:opacity-80'
          }
        >
          <Text
            className={
              tab === 'saved'
                ? 'text-sm font-semibold text-foreground'
                : 'text-sm font-medium text-muted-foreground'
            }
          >
            Saved
          </Text>
        </Pressable>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" className="text-primary" />
      </View>
    );
  }

  return (
    <FlatList
      className="flex-1 bg-background"
      data={visible}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 16,
        paddingBottom: insets.bottom + 32,
      }}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListHeaderComponent={header}
      ItemSeparatorComponent={() => <View className="h-3" />}
      renderItem={({ item }) => (
        <OfferRow
          offer={item}
          saved={savedIds.includes(item.id)}
          pending={pendingId === item.id}
          onPress={() => router.push(`/(app)/offers/${item.id}`)}
          onToggleSave={() => toggleSave(item.id)}
        />
      )}
      ListEmptyComponent={
        error ? (
          <View className="items-center gap-3 py-10">
            <Text className="text-center text-sm text-destructive">{error}</Text>
            <Pressable onPress={onRefresh} className="rounded-lg bg-primary px-5 py-2.5">
              <Text className="text-sm font-semibold text-primary-foreground">Retry</Text>
            </Pressable>
          </View>
        ) : (
          <EmptyState
            icon={Tag}
            title={tab === 'saved' ? 'No saved offers yet' : 'No offers available'}
            description={
              tab === 'saved'
                ? 'Tap the bookmark on any offer to keep it in your wallet.'
                : 'Check back soon for new deals and promo codes.'
            }
          />
        )
      }
    />
  );
}

function OfferRow({
  offer,
  saved,
  pending,
  onPress,
  onToggleSave,
}: {
  offer: Offer;
  saved: boolean;
  pending: boolean;
  onPress: () => void;
  onToggleSave: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-2xl border border-border bg-card p-3 active:opacity-80"
    >
      <View
        className="h-16 w-16 items-center justify-center rounded-xl"
        style={{ backgroundColor: offer.accent_color }}
      >
        <Text className="px-1 text-center text-[11px] font-bold leading-3 text-white">
          {offer.discount_label}
        </Text>
      </View>
      <View className="flex-1">
        <Text className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {offer.brand}
        </Text>
        <Text className="mt-0.5 text-sm font-semibold text-foreground" numberOfLines={2}>
          {offer.title}
        </Text>
        <Text className="mt-1 text-[11px] text-muted-foreground">
          Valid until {formatDate(offer.valid_until)}
        </Text>
      </View>
      <Pressable
        onPress={onToggleSave}
        disabled={pending}
        hitSlop={10}
        className="h-9 w-9 items-center justify-center rounded-full bg-secondary active:opacity-70"
        accessibilityLabel={saved ? 'Remove from saved offers' : 'Save offer'}
      >
        {pending ? (
          <ActivityIndicator size="small" className="text-muted-foreground" />
        ) : saved ? (
          <BookmarkCheck size={16} className="text-accent" />
        ) : (
          <Bookmark size={16} className="text-muted-foreground" />
        )}
      </Pressable>
    </Pressable>
  );
}
