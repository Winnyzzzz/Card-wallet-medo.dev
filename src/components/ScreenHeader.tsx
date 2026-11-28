import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  right?: React.ReactNode;
};

export function ScreenHeader({ title, subtitle, showBack = false, right }: ScreenHeaderProps) {
  const router = useRouter();

  return (
    <View className="flex-row items-center gap-3 px-4 pb-3 pt-2">
      {showBack ? (
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full bg-secondary active:opacity-70"
          accessibilityLabel="Quay lại"
        >
          <ArrowLeft size={18} className="text-foreground" />
        </Pressable>
      ) : null}
      <View className="flex-1">
        <Text className="text-2xl font-bold tracking-tight text-foreground">{title}</Text>
        {subtitle ? <Text className="text-sm text-muted-foreground">{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}
