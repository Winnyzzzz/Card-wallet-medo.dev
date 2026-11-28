import { Text, View } from 'react-native';

import { TX_CATEGORY_META } from '@/lib/cardMeta';
import { formatCurrency, formatMonthShort } from '@/lib/format';
import type { TxCategory } from '@/types/types';

export type CategoryTotal = { category: TxCategory; total: number };

type CategoryBreakdownProps = {
  data: CategoryTotal[];
  total: number;
};

export function CategoryBreakdown({ data, total }: CategoryBreakdownProps) {
  if (data.length === 0) {
    return (
      <View className="items-center py-8">
        <Text className="text-sm text-muted-foreground">Chưa ghi nhận chi tiêu trong tháng này.</Text>
      </View>
    );
  }

  return (
    <View className="gap-4">
      {data.map((item) => {
        const meta = TX_CATEGORY_META[item.category];
        const Icon = meta.icon;
        const share = total > 0 ? item.total / total : 0;
        return (
          <View key={item.category} className="gap-2">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <Icon size={15} className="text-muted-foreground" />
                <Text className="text-sm font-medium text-foreground">{meta.label}</Text>
              </View>
              <Text className="text-sm font-semibold text-foreground">
                {formatCurrency(item.total)}
              </Text>
            </View>
            <View className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <View
                className="h-full rounded-full bg-accent"
                style={{ width: `${Math.max(share * 100, 2)}%` }}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

export type MonthlyTotal = { month: Date; total: number };

type MonthlyBarsProps = {
  data: MonthlyTotal[];
  activeIndex: number;
};

export function MonthlyBars({ data, activeIndex }: MonthlyBarsProps) {
  const max = Math.max(...data.map((item) => item.total), 1);

  return (
    <View className="flex-row items-end justify-between gap-2">
      {data.map((item, index) => {
        const ratio = item.total / max;
        const isActive = index === activeIndex;
        const heightPercent = `${Math.max(ratio * 100, 4)}%` as const;
        return (
          <View key={item.month.toISOString()} className="flex-1 items-center gap-2">
            <View className="h-24 w-full justify-end">
              <View
                className={isActive ? 'w-full rounded-t-md bg-accent' : 'w-full rounded-t-md bg-muted'}
                style={{ height: heightPercent }}
              />
            </View>
            <Text
              className={
                isActive
                  ? 'text-[11px] font-semibold text-foreground'
                  : 'text-[11px] text-muted-foreground'
              }
            >
              {formatMonthShort(item.month)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
