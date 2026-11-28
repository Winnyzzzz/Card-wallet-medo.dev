import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Check, Copy, Eye, EyeOff, Pencil, Pin, PinOff, Trash2 } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Barcode } from '@/components/Barcode';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { WalletCard } from '@/components/WalletCard';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { deleteCard, getCard, setCardPinned } from '@/db/api';
import { CARD_TYPE_META } from '@/lib/cardMeta';
import { copyToClipboard } from '@/lib/clipboard';
import { formatCurrency, formatDate, groupCardNumber, maskCardNumber } from '@/lib/format';
import type { Card } from '@/types/types';

export default function CardDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const [card, setCard] = useState<Card | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [cvvRevealed, setCvvRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const row = await getCard(id);
      setCard(row);
      setError(row ? '' : 'Thẻ này không còn trong ví của bạn.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải thẻ này.');
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        await load();
        if (active) setLoading(false);
      })();
      return () => {
        active = false;
      };
    }, [load])
  );

  const handleTogglePin = async () => {
    if (!card) return;
    setBusy(true);
    try {
      await setCardPinned(card.id, !card.is_pinned);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể cập nhật thẻ này.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyNumber = async () => {
    if (!card?.card_number) return;
    const ok = await copyToClipboard(card.card_number);
    if (!ok) {
      setError('Không thể sao chép số thẻ.');
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDelete = async () => {
    if (!card) return;
    setBusy(true);
    try {
      await deleteCard(card.id);
      setConfirmOpen(false);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể xóa thẻ này.');
      setConfirmOpen(false);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" className="text-primary" />
      </View>
    );
  }

  if (!card) {
    return (
      <Screen>
        <ScreenHeader title="Chi tiết thẻ" showBack />
        <View className="items-center gap-3 px-6 py-16">
          <Text className="text-center text-sm text-destructive">
            {error || 'Thẻ này không còn trong ví của bạn.'}
          </Text>
        </View>
      </Screen>
    );
  }

  const meta = CARD_TYPE_META[card.card_type];
  const Icon = meta.icon;
  const codeValue = card.card_number || card.id;

  return (
    <Screen>
      <ScreenHeader
        title="Chi tiết thẻ"
        showBack
        right={
          <Pressable
            onPress={() => router.push(`/(app)/cards/edit/${card.id}`)}
            className="h-10 w-10 items-center justify-center rounded-full bg-secondary active:opacity-70"
            accessibilityLabel="Sửa thẻ"
          >
            <Pencil size={17} className="text-foreground" />
          </Pressable>
        }
      />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 40 }}
        contentInsetAdjustmentBehavior="automatic"
      >
        <WalletCard card={card} width={width - 32} masked={!revealed} />

        <Pressable
          onPress={() => setRevealed((prev) => !prev)}
          className="mt-3 flex-row items-center justify-center gap-2 rounded-xl border border-border bg-card py-3 active:opacity-70"
        >
          {revealed ? (
            <EyeOff size={15} className="text-muted-foreground" />
          ) : (
            <Eye size={15} className="text-muted-foreground" />
          )}
          <Text className="text-sm font-medium text-foreground">
            {revealed ? 'Ẩn số thẻ' : 'Hiện số thẻ'}
          </Text>
        </Pressable>

        <View className="mt-6 items-center gap-4 rounded-2xl border border-border bg-card p-5">
          <Text className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Quét để sử dụng
          </Text>
          <View className="rounded-xl bg-white p-3">
            <QRCode value={codeValue} size={168} color="#0B1220" backgroundColor="#FFFFFF" />
          </View>
          <View className="w-full rounded-xl bg-white px-3 py-3">
            <Barcode value={codeValue} height={56} />
          </View>
          <Text className="text-center text-xs text-muted-foreground">
            Đưa mã này cho nhân viên quét khi thanh toán hoặc vào cổng.
          </Text>
        </View>

        <View className="mt-6 rounded-2xl border border-border bg-card">
          <InfoRow label="Loại thẻ" value={meta.label} icon={Icon} />
          <InfoRow label="Nhà phát hành" value={card.issuer || '—'} />
          <InfoRow
            label="Số thẻ"
            value={revealed ? groupCardNumber(card.card_number) || '—' : maskCardNumber(card.card_number)}
            action={
              <View className="flex-row items-center gap-1.5">
                {copied ? (
                  <Text className="text-[11px] font-medium text-primary">Đã sao chép</Text>
                ) : null}
                <Pressable
                  onPress={handleCopyNumber}
                  disabled={!card.card_number}
                  className="h-8 w-8 items-center justify-center rounded-full bg-secondary active:opacity-70"
                  accessibilityLabel="Sao chép số thẻ"
                >
                  {copied ? (
                    <Check size={14} className="text-primary" />
                  ) : (
                    <Copy size={14} className="text-muted-foreground" />
                  )}
                </Pressable>
              </View>
            }
          />
          <InfoRow
            label="CVV/CVC"
            value={card.cvv ? (cvvRevealed ? card.cvv : '•••') : '—'}
            action={
              card.cvv ? (
                <Pressable
                  onPress={() => setCvvRevealed((prev) => !prev)}
                  className="h-8 w-8 items-center justify-center rounded-full bg-secondary active:opacity-70"
                  accessibilityLabel={cvvRevealed ? 'Ẩn CVV' : 'Hiện CVV'}
                >
                  {cvvRevealed ? (
                    <EyeOff size={14} className="text-muted-foreground" />
                  ) : (
                    <Eye size={14} className="text-muted-foreground" />
                  )}
                </Pressable>
              ) : null
            }
          />
          <InfoRow label="Chủ thẻ" value={card.holder_name || '—'} />
          <InfoRow label="Hết hạn" value={card.expiry_date || '—'} />
          <InfoRow label="Số dư" value={formatCurrency(Number(card.balance))} />
          <InfoRow label="Ngày thêm" value={formatDate(card.created_at)} last />
        </View>

        {card.notes ? (
          <View className="mt-4 rounded-2xl border border-border bg-card p-4">
            <Text className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              Ghi chú
            </Text>
            <Text className="mt-2 text-sm leading-5 text-foreground">{card.notes}</Text>
          </View>
        ) : null}

        {error ? <Text className="mt-4 text-sm text-destructive">{error}</Text> : null}

        <Pressable
          onPress={handleTogglePin}
          disabled={busy}
          className="mt-6 flex-row items-center justify-center gap-2 rounded-xl border border-border bg-card py-3 active:opacity-70"
        >
          {card.is_pinned ? (
            <PinOff size={15} className="text-muted-foreground" />
          ) : (
            <Pin size={15} className="text-muted-foreground" />
          )}
          <Text className="text-sm font-medium text-foreground">
            {card.is_pinned ? 'Bỏ ghim khỏi đầu ví' : 'Ghim lên đầu ví'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setConfirmOpen(true)}
          className="mt-3 flex-row items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 py-3 active:opacity-70"
        >
          <Trash2 size={15} className="text-destructive" />
          <Text className="text-sm font-semibold text-destructive">Xóa thẻ</Text>
        </Pressable>
      </ScrollView>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa thẻ này?</AlertDialogTitle>
            <AlertDialogDescription>
              {card.name} sẽ bị xóa khỏi ví. Các giao dịch trước đây vẫn được giữ trong lịch sử.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>
              <Text>Hủy</Text>
            </AlertDialogCancel>
            <AlertDialogAction onPress={handleDelete} disabled={busy}>
              <Text>Xóa</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Screen>
  );
}

function InfoRow({
  label,
  value,
  icon: Icon,
  last,
  action,
}: {
  label: string;
  value: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  last?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <View
      className={
        last
          ? 'flex-row items-center justify-between px-4 py-3.5'
          : 'flex-row items-center justify-between border-b border-border px-4 py-3.5'
      }
    >
      <View className="flex-row items-center gap-2">
        {Icon ? <Icon size={14} className="text-muted-foreground" /> : null}
        <Text className="text-sm text-muted-foreground">{label}</Text>
      </View>
      <View className="flex-1 flex-row items-center justify-end gap-2">
        <Text className="shrink text-right text-sm font-medium text-foreground" numberOfLines={1}>
          {value}
        </Text>
        {action}
      </View>
    </View>
  );
}
