import { useFocusEffect, useRouter } from 'expo-router';
import { ArrowDownLeft, ArrowUpRight, ChevronLeft, ChevronRight, Plus, Receipt } from 'lucide-react-native';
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
import { CategoryBreakdown, MonthlyBars, type CategoryTotal, type MonthlyTotal } from '@/components/SpendingChart';
import { listTransactions } from '@/db/api';
import { TX_CATEGORY_META, TX_CATEGORY_ORDER, TX_TYPE_META } from '@/lib/cardMeta';
import {
  addMonths,
  endOfMonth,
  formatCurrency,
  formatMonthLabel,
  formatTime,
  relativeDayLabel,
  startOfMonth,
} from '@/lib/format';
import type { Transaction, TxCategory } from '@/types/types';

export default function TransactionsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [month, setMonth] = useState(() => startOfMonth(new Date()));

  const load = useCallback(async () => {
    try {
      const rows = await listTransactions(300);
      setTransactions(rows);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải lịch sử giao dịch.');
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

  const monthTransactions = useMemo(() => {
    const from = month.getTime();
    const to = endOfMonth(month).getTime();
    return transactions.filter((tx) => {
      const at = new Date(tx.occurred_at).getTime();
      return at >= from && at <= to;
    });
  }, [transactions, month]);

  const totals = useMemo(() => {
    let spent = 0;
    let income = 0;
    for (const tx of monthTransactions) {
      const amount = Number(tx.amount);
      if (tx.tx_type === 'payment') spent += amount;
      else income += amount;
    }
    return { spent, income, net: income - spent };
  }, [monthTransactions]);

  const categoryTotals = useMemo<CategoryTotal[]>(() => {
    const map = new Map<TxCategory, number>();
    for (const tx of monthTransactions) {
      if (tx.tx_type !== 'payment') continue;
      map.set(tx.category, (map.get(tx.category) ?? 0) + Number(tx.amount));
    }
    return TX_CATEGORY_ORDER.filter((category) => map.has(category))
      .map((category) => ({ category, total: map.get(category) ?? 0 }))
      .sort((a, b) => b.total - a.total);
  }, [monthTransactions]);

  const monthlyTotals = useMemo<MonthlyTotal[]>(() => {
    const base = startOfMonth(new Date());
    return Array.from({ length: 6 }, (_, index) => {
      const target = addMonths(base, index - 5);
      const from = target.getTime();
      const to = endOfMonth(target).getTime();
      const total = transactions.reduce((sum, tx) => {
        if (tx.tx_type !== 'payment') return sum;
        const at = new Date(tx.occurred_at).getTime();
        return at >= from && at <= to ? sum + Number(tx.amount) : sum;
      }, 0);
      return { month: target, total };
    });
  }, [transactions]);

  const header = (
    <View className="gap-5 pb-4">
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="text-2xl font-bold tracking-tight text-foreground">Giao dịch</Text>
          <Text className="text-sm text-muted-foreground">Tổng quan chi tiêu của bạn</Text>
        </View>
        <Pressable
          onPress={() => router.push('/(app)/transactions/new')}
          className="h-11 w-11 items-center justify-center rounded-full bg-primary active:opacity-80"
          accessibilityLabel="Thêm giao dịch"
        >
          <Plus size={20} className="text-primary-foreground" />
        </Pressable>
      </View>

      <View className="flex-row items-center justify-between rounded-xl border border-border bg-card px-2 py-2">
        <Pressable
          onPress={() => setMonth((prev) => addMonths(prev, -1))}
          className="h-9 w-9 items-center justify-center rounded-lg active:opacity-60"
          accessibilityLabel="Tháng trước"
        >
          <ChevronLeft size={18} className="text-foreground" />
        </Pressable>
        <Text className="text-sm font-semibold text-foreground">{formatMonthLabel(month)}</Text>
        <Pressable
          onPress={() => setMonth((prev) => addMonths(prev, 1))}
          className="h-9 w-9 items-center justify-center rounded-lg active:opacity-60"
          accessibilityLabel="Tháng sau"
        >
          <ChevronRight size={18} className="text-foreground" />
        </Pressable>
      </View>

      <View className="flex-row gap-3">
        <StatTile label="Đã chi" value={formatCurrency(totals.spent)} tone="default" />
        <StatTile label="Đã nhận" value={formatCurrency(totals.income)} tone="accent" />
        <StatTile label="Chênh lệch" value={formatCurrency(totals.net, { signed: true })} tone="default" />
      </View>

      <View className="rounded-2xl border border-border bg-card p-4">
        <Text className="mb-4 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          6 tháng gần đây
        </Text>
        <MonthlyBars data={monthlyTotals} activeIndex={5} />
      </View>

      <View className="rounded-2xl border border-border bg-card p-4">
        <Text className="mb-4 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
          Chi tiêu theo danh mục
        </Text>
        <CategoryBreakdown data={categoryTotals} total={totals.spent} />
      </View>

      <Text className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
        Giao dịch
      </Text>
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
      data={monthTransactions}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 16,
        paddingBottom: insets.bottom + 32,
      }}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListHeaderComponent={header}
      ItemSeparatorComponent={() => <View className="h-2" />}
      renderItem={({ item }) => <TransactionRow transaction={item} />}
      ListEmptyComponent={
        error ? (
          <View className="items-center gap-3 py-10">
            <Text className="text-center text-sm text-destructive">{error}</Text>
            <Pressable onPress={onRefresh} className="rounded-lg bg-primary px-5 py-2.5">
              <Text className="text-sm font-semibold text-primary-foreground">Thử lại</Text>
            </Pressable>
          </View>
        ) : (
          <EmptyState
            icon={Receipt}
            title="Chưa có giao dịch trong tháng này"
            description="Ghi lại một khoản thanh toán, thu nhập hoặc hoàn tiền để bắt đầu theo dõi chi tiêu."
            action={
              <Pressable
                onPress={() => router.push('/(app)/transactions/new')}
                className="mt-2 flex-row items-center gap-2 rounded-xl bg-primary px-5 py-3 active:opacity-80"
              >
                <Plus size={16} className="text-primary-foreground" />
                <Text className="text-sm font-semibold text-primary-foreground">
                  Thêm giao dịch
                </Text>
              </Pressable>
            }
          />
        )
      }
    />
  );
}

function StatTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: 'default' | 'accent';
}) {
  return (
    <View className="flex-1 rounded-xl border border-border bg-card p-3">
      <Text className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </Text>
      <Text
        className={
          tone === 'accent'
            ? 'mt-1 text-base font-bold text-accent'
            : 'mt-1 text-base font-bold text-foreground'
        }
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}

function TransactionRow({ transaction }: { transaction: Transaction }) {
  const meta = TX_CATEGORY_META[transaction.category];
  const Icon = meta.icon;
  const isOutgoing = transaction.tx_type === 'payment';
  const typeMeta = TX_TYPE_META[transaction.tx_type];

  return (
    <View className="flex-row items-center gap-3 rounded-xl border border-border bg-card px-3 py-3">
      <View className="h-10 w-10 items-center justify-center rounded-full bg-secondary">
        <Icon size={17} className="text-foreground" />
      </View>
      <View className="flex-1">
        <Text className="text-sm font-semibold text-foreground" numberOfLines={1}>
          {transaction.merchant || meta.label}
        </Text>
        <Text className="text-xs text-muted-foreground" numberOfLines={1}>
          {meta.label} · {relativeDayLabel(transaction.occurred_at)} ·{' '}
          {formatTime(transaction.occurred_at)}
        </Text>
        {transaction.card_name ? (
          <Text className="text-[11px] text-muted-foreground" numberOfLines={1}>
            {transaction.card_name}
          </Text>
        ) : null}
      </View>
      <View className="items-end">
        <View className="flex-row items-center gap-1">
          {isOutgoing ? (
            <ArrowUpRight size={12} className="text-muted-foreground" />
          ) : (
            <ArrowDownLeft size={12} className="text-accent" />
          )}
          <Text
            className={
              isOutgoing
                ? 'text-sm font-semibold text-foreground'
                : 'text-sm font-semibold text-accent'
            }
          >
            {isOutgoing ? '-' : '+'}
            {formatCurrency(Number(transaction.amount))}
          </Text>
        </View>
        <Text className="text-[10px] uppercase tracking-wider text-muted-foreground">
          {typeMeta.label}
        </Text>
      </View>
    </View>
  );
}
