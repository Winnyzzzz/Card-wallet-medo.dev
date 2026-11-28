import { PortalHost } from '@rn-primitives/portal';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { SessionProvider, useSession } from '@/ctx';
import { ThemeProvider } from '@/lib/theme-provider';
import '../global.css';

function RootLayoutNav() {
  const { session, isLoading } = useSession();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" className="text-primary" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} backgroundColor={isDark ? '#111418' : '#F8F9FA'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!session}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

const RootLayout: React.FC = () => {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SessionProvider>
        <ThemeProvider>
          <RootLayoutNav />
          <PortalHost />
        </ThemeProvider>
      </SessionProvider>
    </GestureHandlerRootView>
  );
};

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        backgroundColor: '#F8F9FA',
      }}
    >
      <Text style={{ fontSize: 17, fontWeight: '700', color: '#0D2818', marginBottom: 8 }}>
        Đã có lỗi xảy ra
      </Text>
      <Text
        style={{
          fontSize: 13,
          lineHeight: 19,
          color: '#5A6B63',
          textAlign: 'center',
          marginBottom: 20,
        }}
      >
        {error.message}
      </Text>
      <Pressable
        onPress={retry}
        style={{
          backgroundColor: '#0D2818',
          paddingHorizontal: 22,
          paddingVertical: 11,
          borderRadius: 12,
        }}
      >
        <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '600' }}>Thử lại</Text>
      </Pressable>
    </View>
  );
}

export default RootLayout;
