import { LinearGradient } from 'expo-linear-gradient';
import { Pin } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { CARD_TYPE_META } from '@/lib/cardMeta';
import { formatCurrency, groupCardNumber, maskCardNumber } from '@/lib/format';
import type { Card } from '@/types/types';

type WalletCardProps = {
  card: Card;
  width: number;
  onPress?: () => void;
  masked?: boolean;
};

export function WalletCard({ card, width, onPress, masked = true }: WalletCardProps) {
  const meta = CARD_TYPE_META[card.card_type];
  const Icon = meta.icon;
  const height = Math.round(width / 1.586);
  const number = masked ? maskCardNumber(card.card_number) : groupCardNumber(card.card_number) || '—';

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={{ width, height }}
    >
      <LinearGradient
        colors={[card.color_start, card.color_end] as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1, borderRadius: 16, padding: 18, justifyContent: 'space-between' }}
      >
        <View className="flex-row items-start justify-between">
          <View className="flex-row items-center gap-2">
            <View className="h-7 w-7 items-center justify-center rounded-full bg-white/15">
              <Icon size={15} color="#FFFFFF" />
            </View>
            <Text className="text-[11px] font-semibold uppercase tracking-widest text-white/80">
              {meta.label}
            </Text>
          </View>
          {card.is_pinned ? (
            <View className="h-7 w-7 items-center justify-center rounded-full bg-white/15">
              <Pin size={13} color="#FFFFFF" />
            </View>
          ) : null}
        </View>

        <View className="gap-1">
          <Text className="text-[17px] font-semibold text-white" numberOfLines={1}>
            {card.name}
          </Text>
          {card.issuer ? (
            <Text className="text-[11px] text-white/70" numberOfLines={1}>
              {card.issuer}
            </Text>
          ) : null}
        </View>

        <View className="gap-2">
          <Text className="text-[15px] font-medium tracking-[2px] text-white/95">{number}</Text>
          <View className="flex-row items-end justify-between">
            <View className="flex-1 pr-3">
              <Text className="text-[9px] uppercase tracking-wider text-white/55">Holder</Text>
              <Text className="text-[12px] font-medium text-white/90" numberOfLines={1}>
                {card.holder_name || '—'}
              </Text>
            </View>
            <View className="pr-3">
              <Text className="text-[9px] uppercase tracking-wider text-white/55">Expires</Text>
              <Text className="text-[12px] font-medium text-white/90">{card.expiry_date || '—'}</Text>
            </View>
            <View className="items-end">
              <Text className="text-[9px] uppercase tracking-wider text-white/55">Balance</Text>
              <Text className="text-[12px] font-semibold text-white">
                {formatCurrency(card.balance)}
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
}
