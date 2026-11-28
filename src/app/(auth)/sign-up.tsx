import { useRouter } from 'expo-router';
import { Check, Eye, EyeOff, Lock, User, UserRound } from 'lucide-react-native';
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

const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;

export default function SignUpScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSignUp = async () => {
    const trimmedName = fullName.trim();
    const trimmedUsername = username.trim().toLowerCase();

    if (!trimmedName) {
      setError('Vui lòng nhập họ và tên.');
      return;
    }
    if (!USERNAME_PATTERN.test(trimmedUsername)) {
      setError('Tên đăng nhập phải từ 3-20 ký tự, chỉ gồm chữ, số hoặc dấu gạch dưới.');
      return;
    }
    if (password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu nhập lại không khớp.');
      return;
    }
    if (!agreed) {
      setError('Vui lòng đồng ý với Điều khoản sử dụng và Chính sách bảo mật.');
      return;
    }

    setLoading(true);
    setError('');
    setNotice('');
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: `${trimmedUsername}@miaoda.com`,
        password,
        options: { data: { full_name: trimmedName } },
      });

      if (signUpError) {
        setError(
          signUpError.message.toLowerCase().includes('already')
            ? 'Tên đăng nhập này đã được sử dụng. Hãy chọn tên khác.'
            : signUpError.message
        );
        return;
      }

      if (data.session) {
        router.replace('/');
      } else {
        setNotice('Đã tạo tài khoản. Hãy kiểm tra email để xác nhận, sau đó đăng nhập.');
      }
    } catch {
      setError('Đã có lỗi xảy ra. Vui lòng thử lại.');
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
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }}
        contentContainerClassName="px-6"
        keyboardShouldPersistTaps="handled"
      >
        <View className="mb-8 gap-2">
          <Text className="text-3xl font-extrabold tracking-tight text-foreground">
            Tạo ví của bạn
          </Text>
          <Text className="text-base text-muted-foreground">
            Một tài khoản cho mọi thẻ, vé và giấy tờ của bạn.
          </Text>
        </View>

        <View className="gap-4">
          <View className="gap-2">
            <Text className="text-sm font-medium text-foreground">Họ và tên</Text>
            <View className="flex-row items-center gap-2 rounded-xl border border-input bg-card px-3">
              <UserRound size={16} className="text-muted-foreground" />
              <TextInput
                className="h-12 flex-1 text-base text-foreground"
                placeholder="Nguyễn Văn A"
                placeholderTextColor="#8A9499"
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
                returnKeyType="next"
              />
            </View>
          </View>

          <View className="gap-2">
            <Text className="text-sm font-medium text-foreground">Tên đăng nhập</Text>
            <View className="flex-row items-center gap-2 rounded-xl border border-input bg-card px-3">
              <User size={16} className="text-muted-foreground" />
              <TextInput
                className="h-12 flex-1 text-base text-foreground"
                placeholder="nguyen_van_a"
                placeholderTextColor="#8A9499"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />
            </View>
            <Text className="text-xs text-muted-foreground">
              3-20 characters, letters, numbers and underscore only.
            </Text>
          </View>

          <View className="gap-2">
            <Text className="text-sm font-medium text-foreground">Mật khẩu</Text>
            <View className="flex-row items-center gap-2 rounded-xl border border-input bg-card px-3">
              <Lock size={16} className="text-muted-foreground" />
              <TextInput
                className="h-12 flex-1 text-base text-foreground"
                placeholder="Ít nhất 6 ký tự"
                placeholderTextColor="#8A9499"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={12}
                accessibilityLabel={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                {showPassword ? (
                  <EyeOff size={17} className="text-muted-foreground" />
                ) : (
                  <Eye size={17} className="text-muted-foreground" />
                )}
              </Pressable>
            </View>
          </View>

          <View className="gap-2">
            <Text className="text-sm font-medium text-foreground">Xác nhận mật khẩu</Text>
            <View className="flex-row items-center gap-2 rounded-xl border border-input bg-card px-3">
              <Lock size={16} className="text-muted-foreground" />
              <TextInput
                className="h-12 flex-1 text-base text-foreground"
                placeholder="Nhập lại mật khẩu"
                placeholderTextColor="#8A9499"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={handleSignUp}
              />
            </View>
          </View>

          <Pressable
            onPress={() => setAgreed((prev) => !prev)}
            className="flex-row items-start gap-3 py-1"
            accessibilityRole="checkbox"
            accessibilityState={{ checked: agreed }}
          >
            <View
              className={
                agreed
                  ? 'mt-0.5 h-5 w-5 items-center justify-center rounded-md bg-primary'
                  : 'mt-0.5 h-5 w-5 items-center justify-center rounded-md border border-input bg-card'
              }
            >
              {agreed ? <Check size={13} color="#FFFFFF" /> : null}
            </View>
            <Text className="flex-1 text-xs leading-5 text-muted-foreground">
              Tôi đồng ý với Điều khoản sử dụng và Chính sách bảo mật. Thông tin thẻ của tôi được
              lưu trữ an toàn và chỉ mình tôi nhìn thấy.
            </Text>
          </Pressable>

          {error ? <Text className="text-sm text-destructive">{error}</Text> : null}
          {notice ? <Text className="text-sm text-accent">{notice}</Text> : null}

          <Pressable
            onPress={handleSignUp}
            disabled={loading}
            className="mt-1 h-12 flex-row items-center justify-center rounded-xl bg-primary active:opacity-80"
            style={loading ? { opacity: 0.6 } : undefined}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text className="text-base font-semibold text-primary-foreground">Tạo tài khoản</Text>
            )}
          </Pressable>
        </View>

        <View className="mt-8 flex-row items-center justify-center gap-1">
          <Text className="text-sm text-muted-foreground">Đã có tài khoản?</Text>
          <Pressable hitSlop={8} onPress={() => router.push('/(auth)/sign-in')}>
            <Text className="text-sm font-semibold text-foreground">Đăng nhập</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
