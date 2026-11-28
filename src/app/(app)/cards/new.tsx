import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { CardForm } from '@/components/CardForm';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { createCard } from '@/db/api';

export default function NewCardScreen() {
  const router = useRouter();

  return (
    <Screen>
      <ScreenHeader title="Add a card" subtitle="Fill in the details to save it to your wallet" showBack />
      <CardForm
        submitLabel="Save card"
        onSubmit={async (values) => {
          await createCard(values);
          router.back();
        }}
      />
    </Screen>
  );
}
