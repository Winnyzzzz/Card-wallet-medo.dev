import { useFocusEffect, useRouter } from 'expo-router';
import { Calendar } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker from 'react-native-ui-datepicker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { createTransaction, listCards } from '@/db/api';
import { TX_CATEGORY_META, TX_CATEGORY_ORDER, TX_TYPE_META, TX_TYPE_ORDER } from '@/lib/cardMeta';
import { formatAmountInput, formatDate } from '@/lib/format';
import type { Card, TxCategory, TxType } from '@/types/types';

export default function NewTransactionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [cards, setCards] = useState<Card[]>([]);
  const [txType, setTxType] = useState<TxType>('payment');
  const [amount, setAmount] = useState('');
  const [cardId, setCardId] = useState<string | null>(null);
  const [category, setCategory] = useState<TxCategory>('food');
  const [merchant, setMerchant] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      listCards()
        .then((rows) => {
          if (active) setCards(rows);
        })
        .catch(() => {
          if (active) setCards([]);
        });
      return () => {
        active = false;
      };
    }, [])
  );

  const handleSubmit = async () => {
    const value = Number(amount);
    if (!amount || Number.isNaN(value) || value <= 0) {
      setError('Vui lòng nhập số tiền lớn hơn 0.');
      return;
    }

    const selectedCard = cards.find((card) => card.id === cardId) ?? null;

    setSaving(true);
    setError('');
    try {
      await createTransaction({
        card_id: selectedCard?.id ?? null,
        card_name: selectedCard?.name ?? '',
        tx_type: txType,
        amount: value,
        category,
        merchant: merchant.trim(),
        note: note.trim(),
        occurred_at: date.toISOString(),
      });
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể lưu giao dịch này.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Thêm giao dịch" subtitle="Ghi lại thanh toán, thu nhập hoặc hoàn tiền" showBack />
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
              <Text className="text-sm font-medium text-foreground">Loại giao dịch</Text>
              <View className="flex-row gap-2">
                {TX_TYPE_ORDER.map((type) => {
                  const active = txType === type;
                  return (
                    <Pressable
                      key={type}
                      onPress={() => setTxType(type)}
                      className={
                        active
                          ? 'flex-1 items-center rounded-xl bg-primary py-2.5 active:opacity-80'
                          : 'flex-1 items-center rounded-xl border border-border bg-card py-2.5 active:opacity-80'
                      }
                    >
                      <Text
                        className={
                          active
                            ? 'text-sm font-semibold text-primary-foreground'
                            : 'text-sm font-medium text-muted-foreground'
                        }
                      >
                        {TX_TYPE_META[type].label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">Số tiền</Text>
              <View className="flex-row items-center rounded-xl border border-input bg-card px-3">
                <Text className="text-xl font-semibold text-muted-foreground">$</Text>
                <TextInput
                  className="h-14 flex-1 px-2 text-2xl font-bold text-foreground"
                  placeholder="0.00"
                  placeholderTextColor="#8A9499"
                  value={amount}
                  onChangeText={(text) => setAmount(formatAmountInput(text))}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>

            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">Thẻ</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                <Pressable
                  onPress={() => setCardId(null)}
                  className={
                    cardId === null
                      ? 'rounded-full bg-primary px-3.5 py-2 active:opacity-80'
                      : 'rounded-full border border-border bg-card px-3.5 py-2 active:opacity-80'
                  }
                >
                  <Text
                    className={
                      cardId === null
                        ? 'text-xs font-semibold text-primary-foreground'
                        : 'text-xs font-medium text-muted-foreground'
                    }
                  >
                    Không dùng thẻ
                  </Text>
                </Pressable>
                {cards.map((card) => {
                  const active = cardId === card.id;
                  return (
                    <Pressable
                      key={card.id}
                      onPress={() => setCardId(card.id)}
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
                        {card.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">Danh mục</Text>
              <View className="flex-row flex-wrap gap-2">
                {TX_CATEGORY_ORDER.map((item) => {
                  const meta = TX_CATEGORY_META[item];
                  const Icon = meta.icon;
                  const active = category === item;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setCategory(item)}
                      className={
                        active
                          ? 'flex-row items-center gap-1.5 rounded-full bg-primary px-3 py-2 active:opacity-80'
                          : 'flex-row items-center gap-1.5 rounded-full border border-border bg-card px-3 py-2 active:opacity-80'
                      }
                    >
                      <Icon
                        size={13}
                        className={active ? 'text-primary-foreground' : 'text-muted-foreground'}
                      />
                      <Text
                        className={
                          active
                            ? 'text-xs font-semibold text-primary-foreground'
                            : 'text-xs font-medium text-muted-foreground'
                        }
                      >
                        {meta.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">Nơi giao dịch</Text>
              <TextInput
                className="h-12 rounded-xl border border-input bg-card px-3 text-base text-foreground"
                placeholder="Giao dịch ở đâu?"
                placeholderTextColor="#8A9499"
                value={merchant}
                onChangeText={setMerchant}
                returnKeyType="next"
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">Ngày</Text>
              <Pressable
                onPress={() => setShowPicker((prev) => !prev)}
                className="h-12 flex-row items-center justify-between rounded-xl border border-input bg-card px-3 active:opacity-80"
              >
                <Text className="text-base text-foreground">{formatDate(date.toISOString())}</Text>
                <Calendar size={16} className="text-muted-foreground" />
              </Pressable>
              {showPicker ? (
                <View className="rounded-xl border border-border bg-card p-2">
                  <DateTimePicker
                    mode="single"
                    date={date}
                    onChange={(params) => {
                      if (params.date) setDate(new Date(params.date as unknown as string));
                    }}
                  />
                </View>
              ) : null}
            </View>

            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">Ghi chú</Text>
              <TextInput
                className="min-h-[80px] rounded-xl border border-input bg-card px-3 py-3 text-base text-foreground"
                placeholder="Ghi chú (không bắt buộc)"
                placeholderTextColor="#8A9499"
                value={note}
                onChangeText={setNote}
                multiline
                textAlignVertical="top"
              />
            </View>

            {error ? <Text className="text-sm text-destructive">{error}</Text> : null}

            <Pressable
              onPress={handleSubmit}
              disabled={saving}
              className="h-12 flex-row items-center justify-center rounded-xl bg-primary active:opacity-80"
              style={saving ? { opacity: 0.6 } : undefined}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text className="text-base font-semibold text-primary-foreground">
                  Lưu giao dịch
                </Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
