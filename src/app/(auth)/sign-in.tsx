import { useRouter } from 'expo-router';
import { Eye, EyeOff, Lock, User } from 'lucide-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { supabase } from '@/client/supabase';

export default function SignInScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignIn = async () => {
    const trimmed = username.trim().toLowerCase();
    if (!trimmed || !password) {
      setError('Enter your username and password.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: `${trimmed}@miaoda.com`,
        password,
      });
      if (signInError) {
        setError('Incorrect username or password.');
        return;
      }
      router.replace('/');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={process.env.EXPO_OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-background"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }}
        contentContainerClassName="px-6"
        keyboardShouldPersistTaps="handled"
      >
        <View className="mb-8 gap-2">
          <Text className="text-3xl font-extrabold tracking-tight text-foreground">Welcome back</Text>
          <Text className="text-base text-muted-foreground">
            Sign in to open your wallet and your saved cards.
          </Text>
        </View>

        <View className="gap-4">
          <View className="gap-2">
            <Text className="text-sm font-medium text-foreground">Username</Text>
            <View className="flex-row items-center gap-2 rounded-xl border border-input bg-card px-3">
              <User size={16} className="text-muted-foreground" />
              <TextInput
                className="h-12 flex-1 text-base text-foreground"
                placeholder="your_username"
                placeholderTextColor="#8A9499"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />
            </View>
          </View>

          <View className="gap-2">
            <Text className="text-sm font-medium text-foreground">Password</Text>
            <View className="flex-row items-center gap-2 rounded-xl border border-input bg-card px-3">
              <Lock size={16} className="text-muted-foreground" />
              <TextInput
                className="h-12 flex-1 text-base text-foreground"
                placeholder="Your password"
                placeholderTextColor="#8A9499"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={handleSignIn}
              />
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={12}
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff size={17} className="text-muted-foreground" />
                ) : (
                  <Eye size={17} className="text-muted-foreground" />
                )}
              </Pressable>
            </View>
          </View>

          {error ? <Text className="text-sm text-destructive">{error}</Text> : null}

          <Pressable
            onPress={handleSignIn}
            disabled={loading}
            className="mt-2 h-12 flex-row items-center justify-center rounded-xl bg-primary active:opacity-80"
            style={loading ? { opacity: 0.6 } : undefined}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text className="text-base font-semibold text-primary-foreground">Sign in</Text>
            )}
          </Pressable>
        </View>

        <View className="mt-8 flex-row items-center justify-center gap-1">
          <Text className="text-sm text-muted-foreground">New to Pocket Wallet?</Text>
          <Pressable hitSlop={8} onPress={() => router.push('/(auth)/sign-up')}>
            <Text className="text-sm font-semibold text-foreground">Create an account</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
