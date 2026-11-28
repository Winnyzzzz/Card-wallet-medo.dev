import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { CreditCard, Plus, Search, TrendingDown, X } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { WalletCard } from '@/components/WalletCard';
import { listCards, listTransactions } from '@/db/api';
import { CARD_TYPE_META, CARD_TYPE_ORDER } from '@/lib/cardMeta';
import { formatCurrency, startOfMonth } from '@/lib/format';
import type { Card, CardType, Transaction } from '@/types/types';

export default function WalletScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const cardWidth = width - 32;

  const [cards, setCards] = useState<Card[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [activeType, setActiveType] = useState<CardType | 'all'>('all');

  const load = useCallback(async () => {
    try {
      const [cardRows, txRows] = await Promise.all([listCards(), listTransactions(200)]);
      setCards(cardRows);
      setTransactions(txRows);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải ví của bạn.');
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

  const totalBalance = useMemo(
    () => cards.reduce((sum, card) => sum + Number(card.balance), 0),
    [cards]
  );

  const monthSpent = useMemo(() => {
    const from = startOfMonth(new Date()).getTime();
    return transactions.reduce((sum, tx) => {
      if (new Date(tx.occurred_at).getTime() < from) return sum;
      const amount = Number(tx.amount);
      if (tx.tx_type === 'payment') return sum - amount;
      if (tx.tx_type === 'refund') return sum + amount;
      return sum;
    }, 0);
  }, [transactions]);

  const visibleCards = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return cards.filter((card) => {
      if (activeType !== 'all' && card.card_type !== activeType) return false;
      if (!needle) return true;
      return [card.name, card.issuer, card.holder_name, card.card_number]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [cards, query, activeType]);

  const header = (
    <View className="gap-5 pb-4">
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="text-2xl font-bold tracking-tight text-foreground">Ví</Text>
          <Text className="text-sm text-muted-foreground">
            {cards.length} thẻ đã lưu
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/(app)/cards/new')}
          className="h-11 w-11 items-center justify-center rounded-full bg-primary active:opacity-80"
          accessibilityLabel="Thêm thẻ mới"
        >
          <Plus size={20} className="text-primary-foreground" />
        </Pressable>
      </View>

      <LinearGradient
        colors={['#0D2818', '#12503A'] as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 20, padding: 20 }}
      >
        <Text className="text-[11px] font-semibold uppercase tracking-widest text-white/60">
          Tổng số dư
        </Text>
        <Text className="mt-1 text-3xl font-bold text-white">{formatCurrency(totalBalance)}</Text>
        <View className="mt-4 flex-row items-center gap-2">
          <View className="flex-row items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1">
            <TrendingDown size={12} color="#00C48C" />
            <Text className="text-[11px] font-medium text-white/85">
              Đã chi {formatCurrency(monthSpent)} trong tháng này
            </Text>
          </View>
        </View>
      </LinearGradient>

      <View className="flex-row items-center gap-2 rounded-xl border border-input bg-card px-3">
        <Search size={16} className="text-muted-foreground" />
        <TextInput
          className="h-11 flex-1 text-base text-foreground"
          placeholder="Tìm thẻ"
          placeholderTextColor="#8A9499"
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityLabel="Xóa tìm kiếm">
            <X size={16} className="text-muted-foreground" />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingRight: 4 }}
      >
        <FilterChip
          label="Tất cả"
          active={activeType === 'all'}
          onPress={() => setActiveType('all')}
        />
        {CARD_TYPE_ORDER.map((type) => (
          <FilterChip
            key={type}
            label={CARD_TYPE_META[type].label}
            active={activeType === type}
            onPress={() => setActiveType(type)}
          />
        ))}
      </ScrollView>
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
      data={visibleCards}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 16,
        paddingBottom: insets.bottom + 32,
      }}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListHeaderComponent={header}
      ItemSeparatorComponent={() => <View className="h-4" />}
      renderItem={({ item }) => (
        <WalletCard
          card={item}
          width={cardWidth}
          onPress={() => router.push(`/(app)/cards/${item.id}`)}
        />
      )}
      ListEmptyComponent={
        error ? (
          <View className="items-center gap-3 py-12">
            <Text className="text-center text-sm text-destructive">{error}</Text>
            <Pressable onPress={onRefresh} className="rounded-lg bg-primary px-5 py-2.5">
              <Text className="text-sm font-semibold text-primary-foreground">Thử lại</Text>
            </Pressable>
          </View>
        ) : (
          <EmptyState
            icon={CreditCard}
            title={cards.length === 0 ? 'Ví của bạn đang trống' : 'Không có thẻ nào phù hợp'}
            description={
              cards.length === 0
                ? 'Thêm thẻ đầu tiên để bắt đầu thanh toán, tích điểm và lưu vé.'
                : 'Hãy thử từ khóa hoặc loại thẻ khác.'
            }
            action={
              cards.length === 0 ? (
                <Pressable
                  onPress={() => router.push('/(app)/cards/new')}
                  className="mt-2 flex-row items-center gap-2 rounded-xl bg-primary px-5 py-3 active:opacity-80"
                >
                  <Plus size={16} className="text-primary-foreground" />
                  <Text className="text-sm font-semibold text-primary-foreground">Thêm thẻ</Text>
                </Pressable>
              ) : null
            }
          />
        )
      }
    />
  );
}

function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={
        active
          ? 'rounded-full bg-primary px-3.5 py-2 active:opacity-80'
          : 'rounded-full border border-border bg-card px-3.5 py-2 active:opacity-80'
      }
    >
      <Text
        className={
          active
            ? 'text-xs font-semibold text-primary-foreground'
            : 'text-xs font-medium text-muted-foreground'
        }
      >
        {label}
      </Text>
    </Pressable>
  );
}
