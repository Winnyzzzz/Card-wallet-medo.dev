import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { CardForm, EMPTY_CARD_FORM, type CardFormValues } from '@/components/CardForm';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { getCard, updateCard } from '@/db/api';

export default function EditCardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [values, setValues] = useState<CardFormValues | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const card = await getCard(id);
      if (!card) {
        setError('This card is no longer in your wallet.');
        return;
      }
      setValues({
        name: card.name,
        card_type: card.card_type,
        issuer: card.issuer,
        card_number: card.card_number,
        holder_name: card.holder_name,
        expiry_date: card.expiry_date,
        balance: card.balance ? String(Number(card.balance)) : '',
        color_start: card.color_start,
        color_end: card.color_end,
        notes: card.notes,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load this card.');
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Screen>
      <ScreenHeader title="Edit card" subtitle="Update the details and save your changes" showBack />
      {values ? (
        <CardForm
          initialValues={values}
          submitLabel="Save changes"
          onSubmit={async (input) => {
            if (!id) return;
            await updateCard(id, input);
            router.back();
          }}
        />
      ) : error ? (
        <View className="items-center px-6 py-16">
          <Text className="text-center text-sm text-destructive">{error}</Text>
        </View>
      ) : (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" className="text-primary" />
        </View>
      )}
    </Screen>
  );
}
