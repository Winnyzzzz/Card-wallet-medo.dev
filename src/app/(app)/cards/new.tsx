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
      <ScreenHeader title="Thêm thẻ" subtitle="Điền thông tin để lưu thẻ vào ví" showBack />
      <CardForm
        submitLabel="Lưu thẻ"
        onSubmit={async (values) => {
          await createCard(values);
          router.back();
        }}
      />
    </Screen>
  );
}
