import { LinearGradient } from 'expo-linear-gradient';
import { Check, Eye, EyeOff } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

import type { CardInput } from '@/db/api';
import { CARD_COLOR_PRESETS, CARD_TYPE_META, CARD_TYPE_ORDER } from '@/lib/cardMeta';
import { formatAmountInput, formatCurrency, groupCardNumber, maskCardNumber } from '@/lib/format';
import type { CardType } from '@/types/types';

export type CardFormValues = {
  name: string;
  card_type: CardType;
  issuer: string;
  card_number: string;
  cvv: string;
  holder_name: string;
  expiry_date: string;
  balance: string;
  color_start: string;
  color_end: string;
  notes: string;
};

export const EMPTY_CARD_FORM: CardFormValues = {
  name: '',
  card_type: 'payment',
  issuer: '',
  card_number: '',
  cvv: '',
  holder_name: '',
  expiry_date: '',
  balance: '',
  color_start: CARD_COLOR_PRESETS[0].start,
  color_end: CARD_COLOR_PRESETS[0].end,
  notes: '',
};

type CardFormProps = {
  initialValues?: CardFormValues;
  submitLabel: string;
  onSubmit: (values: CardInput) => Promise<void>;
};

function formatExpiry(raw: string) {
  const digits = raw.replace(/[^0-9]/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function CardForm({ initialValues, submitLabel, onSubmit }: CardFormProps) {
  const { width } = useWindowDimensions();
  const [values, setValues] = useState<CardFormValues>(initialValues ?? EMPTY_CARD_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [cvvVisible, setCvvVisible] = useState(false);

  const previewWidth = width - 32;
  const previewHeight = Math.round(previewWidth / 1.586);
  const meta = CARD_TYPE_META[values.card_type];
  const PreviewIcon = meta.icon;

  const set = <K extends keyof CardFormValues>(key: K, value: CardFormValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const previewNumber = useMemo(() => {
    const digits = values.card_number.replace(/\s+/g, '');
    if (!digits) return '•••• •••• •••• ••••';
    return digits.length > 4 ? maskCardNumber(digits) : groupCardNumber(digits);
  }, [values.card_number]);

  const handleSubmit = async () => {
    const name = values.name.trim();
    if (!name) {
      setError('Đặt tên cho thẻ để bạn dễ nhận biết.');
      return;
    }
    const digits = values.card_number.replace(/\s+/g, '');
    if (digits && digits.length < 4) {
      setError('Số thẻ phải có ít nhất 4 chữ số.');
      return;
    }
    if (values.expiry_date && !/^\d{2}\/\d{2}$/.test(values.expiry_date)) {
      setError('Ngày hết hạn phải theo định dạng MM/YY.');
      return;
    }
    const balance = values.balance ? Number(values.balance) : 0;
    if (Number.isNaN(balance) || balance < 0) {
      setError('Số dư phải là số không âm.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSubmit({
        name,
        card_type: values.card_type,
        issuer: values.issuer.trim(),
        card_number: digits,
        cvv: values.cvv.replace(/[^0-9]/g, '').slice(0, 4),
        holder_name: values.holder_name.trim(),
        expiry_date: values.expiry_date,
        balance,
        color_start: values.color_start,
        color_end: values.color_end,
        notes: values.notes.trim(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể lưu thẻ này.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={process.env.EXPO_OS === 'ios' ? 'padding' : 'height'}
      className="flex-1"
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
      >
        <View className="px-4">
          <LinearGradient
            colors={[values.color_start, values.color_end] as [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              width: previewWidth,
              height: previewHeight,
              borderRadius: 16,
              padding: 18,
              justifyContent: 'space-between',
            }}
          >
            <View className="flex-row items-center gap-2">
              <View className="h-7 w-7 items-center justify-center rounded-full bg-white/15">
                <PreviewIcon size={15} color="#FFFFFF" />
              </View>
              <Text className="text-[11px] font-semibold uppercase tracking-widest text-white/80">
                {meta.label}
              </Text>
            </View>
            <View>
              <Text className="text-[17px] font-semibold text-white" numberOfLines={1}>
                {values.name || 'Tên thẻ'}
              </Text>
              <Text className="text-[11px] text-white/70" numberOfLines={1}>
                {values.issuer || 'Nhà phát hành'}
              </Text>
            </View>
            <View className="gap-2">
              <Text className="text-[15px] font-medium tracking-[2px] text-white/95">
                {previewNumber}
              </Text>
              <View className="flex-row items-end justify-between">
                <View className="flex-1 pr-3">
                  <Text className="text-[9px] uppercase tracking-wider text-white/55">Chủ thẻ</Text>
                  <Text className="text-[12px] font-medium text-white/90" numberOfLines={1}>
                    {values.holder_name || '—'}
                  </Text>
                </View>
                <View className="pr-3">
                  <Text className="text-[9px] uppercase tracking-wider text-white/55">Hết hạn</Text>
                  <Text className="text-[12px] font-medium text-white/90">
                    {values.expiry_date || '—'}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-[9px] uppercase tracking-wider text-white/55">Số dư</Text>
                  <Text className="text-[12px] font-semibold text-white">
                    {formatCurrency(values.balance ? Number(values.balance) : 0)}
                  </Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </View>

        <View className="mt-6 gap-5 px-4">
          <Field label="Tên thẻ" required>
            <TextInput
              className="h-12 rounded-xl border border-input bg-card px-3 text-base text-foreground"
              placeholder="Visa hàng ngày"
              placeholderTextColor="#8A9499"
              value={values.name}
              onChangeText={(text) => set('name', text)}
              returnKeyType="next"
            />
          </Field>

          <Field label="Loại thẻ">
            <View className="flex-row flex-wrap gap-2">
              {CARD_TYPE_ORDER.map((type) => {
                const typeMeta = CARD_TYPE_META[type];
                const Icon = typeMeta.icon;
                const active = values.card_type === type;
                return (
                  <Pressable
                    key={type}
                    onPress={() => set('card_type', type)}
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
                      {typeMeta.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Field>

          <Field label="Nhà phát hành">
            <TextInput
              className="h-12 rounded-xl border border-input bg-card px-3 text-base text-foreground"
              placeholder="Ngân hàng, hãng bay hoặc cửa hàng"
              placeholderTextColor="#8A9499"
              value={values.issuer}
              onChangeText={(text) => set('issuer', text)}
              returnKeyType="next"
            />
          </Field>

          <Field label="Số thẻ">
            <TextInput
              className="h-12 rounded-xl border border-input bg-card px-3 text-base tracking-widest text-foreground"
              placeholder="0000 0000 0000 0000"
              placeholderTextColor="#8A9499"
              value={groupCardNumber(values.card_number)}
              onChangeText={(text) => set('card_number', text.replace(/[^0-9]/g, '').slice(0, 19))}
              keyboardType="number-pad"
              returnKeyType="next"
            />
          </Field>

          <View className="flex-row gap-3">
            <View className="w-32">
              <Field label="CVV/CVC">
                <View className="h-12 flex-row items-center rounded-xl border border-input bg-card">
                  <TextInput
                    className="h-12 flex-1 px-3 text-base text-foreground"
                    placeholder="123"
                    placeholderTextColor="#8A9499"
                    value={values.cvv}
                    onChangeText={(text) => set('cvv', text.replace(/[^0-9]/g, '').slice(0, 4))}
                    keyboardType="number-pad"
                    secureTextEntry={!cvvVisible}
                    maxLength={4}
                    returnKeyType="next"
                  />
                  <Pressable
                    onPress={() => setCvvVisible((prev) => !prev)}
                    className="h-12 w-10 items-center justify-center active:opacity-70"
                    accessibilityLabel={cvvVisible ? 'Ẩn CVV' : 'Hiện CVV'}
                  >
                    {cvvVisible ? (
                      <EyeOff size={15} className="text-muted-foreground" />
                    ) : (
                      <Eye size={15} className="text-muted-foreground" />
                    )}
                  </Pressable>
                </View>
              </Field>
            </View>
            <View className="flex-1 justify-center pt-6">
              <Text className="text-xs leading-4 text-muted-foreground">
                3-4 chữ số ở mặt sau thẻ
              </Text>
            </View>
          </View>

          <View className="flex-row gap-3">
            <View className="flex-1">
              <Field label="Tên chủ thẻ">
                <TextInput
                  className="h-12 rounded-xl border border-input bg-card px-3 text-base text-foreground"
                  placeholder="NGUYEN VAN A"
                  placeholderTextColor="#8A9499"
                  value={values.holder_name}
                  onChangeText={(text) => set('holder_name', text)}
                  autoCapitalize="characters"
                  returnKeyType="next"
                />
              </Field>
            </View>
            <View className="w-28">
              <Field label="Hết hạn">
                <TextInput
                  className="h-12 rounded-xl border border-input bg-card px-3 text-base text-foreground"
                  placeholder="MM/YY"
                  placeholderTextColor="#8A9499"
                  value={values.expiry_date}
                  onChangeText={(text) => set('expiry_date', formatExpiry(text))}
                  keyboardType="number-pad"
                  returnKeyType="next"
                />
              </Field>
            </View>
          </View>

          <Field label="Số dư">
            <TextInput
              className="h-12 rounded-xl border border-input bg-card px-3 text-base text-foreground"
              placeholder="0.00"
              placeholderTextColor="#8A9499"
              value={values.balance}
              onChangeText={(text) => set('balance', formatAmountInput(text))}
              keyboardType="decimal-pad"
              returnKeyType="next"
            />
          </Field>

          <Field label="Màu thẻ">
            <View className="flex-row flex-wrap gap-3">
              {CARD_COLOR_PRESETS.map((preset) => {
                const active = values.color_start === preset.start;
                return (
                  <Pressable
                    key={preset.id}
                    onPress={() => {
                      set('color_start', preset.start);
                      set('color_end', preset.end);
                    }}
                    accessibilityLabel={preset.label}
                    className="items-center gap-1"
                  >
                    <LinearGradient
                      colors={[preset.start, preset.end] as [string, string]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={{
                        height: 40,
                        width: 40,
                        borderRadius: 12,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {active ? <Check size={16} color="#FFFFFF" /> : null}
                    </LinearGradient>
                    <Text className="text-[10px] text-muted-foreground">{preset.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Field>

          <Field label="Ghi chú">
            <TextInput
              className="min-h-[88px] rounded-xl border border-input bg-card px-3 py-3 text-base text-foreground"
              placeholder="Ghi chú bất kỳ về thẻ này"
              placeholderTextColor="#8A9499"
              value={values.notes}
              onChangeText={(text) => set('notes', text)}
              multiline
              textAlignVertical="top"
            />
          </Field>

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
              <Text className="text-base font-semibold text-primary-foreground">{submitLabel}</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <View className="gap-2">
      <Text className="text-sm font-medium text-foreground">
        {label}
        {required ? <Text className="text-destructive"> *</Text> : null}
      </Text>
      {children}
    </View>
  );
}
