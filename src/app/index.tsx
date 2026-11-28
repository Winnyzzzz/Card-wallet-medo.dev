import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ArrowRight, CreditCard, ShieldCheck, Sparkles } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const HIGHLIGHTS = [
  {
    icon: CreditCard,
    title: 'Mọi loại thẻ trong một nơi',
    description: 'Thẻ thanh toán, thẻ thành viên, vé, thẻ quà tặng và chìa khóa số.',
  },
  {
    icon: Sparkles,
    title: 'Theo dõi mọi giao dịch',
    description: 'Ghi lại chi tiêu và biết tiền của bạn đi đâu mỗi tháng.',
  },
  {
    icon: ShieldCheck,
    title: 'Riêng tư mặc định',
    description: 'Số thẻ luôn được ẩn cho đến khi bạn chọn hiển thị.',
  },
];

export default function LandingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 }}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View className="px-6">
        <View className="mb-10 flex-row items-center gap-3">
          <LinearGradient
            colors={['#0D2818', '#00C48C'] as [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ height: 44, width: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}
          >
            <CreditCard size={22} color="#FFFFFF" />
          </LinearGradient>
          <Text className="text-lg font-semibold tracking-tight text-foreground">Pocket Wallet</Text>
        </View>

        <Text className="text-4xl font-extrabold leading-[44px] tracking-tight text-foreground">
          Your wallet,{'\n'}beautifully digital.
        </Text>
        <Text className="mt-4 text-base leading-6 text-muted-foreground">
          Store your cards, tickets and passes in one secure place — and keep your spending in view.
        </Text>

        <View className="mt-10 gap-5">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <View key={item.title} className="flex-row gap-3">
                <View className="h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                  <Icon size={18} className="text-foreground" />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-semibold text-foreground">{item.title}</Text>
                  <Text className="mt-0.5 text-sm leading-5 text-muted-foreground">
                    {item.description}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <View className="mt-12 gap-3">
          <Pressable
            onPress={() => router.push('/(auth)/sign-up')}
            className="h-12 flex-row items-center justify-center gap-2 rounded-xl bg-primary active:opacity-80"
          >
            <Text className="text-base font-semibold text-primary-foreground">Tạo tài khoản</Text>
            <ArrowRight size={17} className="text-primary-foreground" />
          </Pressable>
          <Pressable
            onPress={() => router.push('/(auth)/sign-in')}
            className="h-12 items-center justify-center rounded-xl border border-border bg-card active:opacity-80"
          >
            <Text className="text-base font-semibold text-foreground">Tôi đã có tài khoản</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}
