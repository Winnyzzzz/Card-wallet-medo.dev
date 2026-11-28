import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Eye, EyeOff, Pencil, Pin, PinOff, Trash2 } from 'lucide-react-native';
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
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const row = await getCard(id);
      setCard(row);
      setError(row ? '' : 'This card is no longer in your wallet.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load this card.');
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
      setError(err instanceof Error ? err.message : 'Could not update this card.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!card) return;
    setBusy(true);
    try {
      await deleteCard(card.id);
      setConfirmOpen(false);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete this card.');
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
        <ScreenHeader title="Card details" showBack />
        <View className="items-center gap-3 px-6 py-16">
          <Text className="text-center text-sm text-destructive">
            {error || 'This card is no longer in your wallet.'}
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
        title="Card details"
        showBack
        right={
          <Pressable
            onPress={() => router.push(`/(app)/cards/edit/${card.id}`)}
            className="h-10 w-10 items-center justify-center rounded-full bg-secondary active:opacity-70"
            accessibilityLabel="Edit card"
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
            {revealed ? 'Hide card number' : 'Show card number'}
          </Text>
        </Pressable>

        <View className="mt-6 items-center gap-4 rounded-2xl border border-border bg-card p-5">
          <Text className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Scan to use
          </Text>
          <View className="rounded-xl bg-white p-3">
            <QRCode value={codeValue} size={168} color="#0B1220" backgroundColor="#FFFFFF" />
          </View>
          <View className="w-full rounded-xl bg-white px-3 py-3">
            <Barcode value={codeValue} height={56} />
          </View>
          <Text className="text-center text-xs text-muted-foreground">
            Show this code at the checkout or entrance to be scanned.
          </Text>
        </View>

        <View className="mt-6 rounded-2xl border border-border bg-card">
          <InfoRow label="Type" value={meta.label} icon={Icon} />
          <InfoRow label="Issuer" value={card.issuer || '—'} />
          <InfoRow
            label="Card number"
            value={revealed ? groupCardNumber(card.card_number) || '—' : maskCardNumber(card.card_number)}
          />
          <InfoRow label="Holder" value={card.holder_name || '—'} />
          <InfoRow label="Expires" value={card.expiry_date || '—'} />
          <InfoRow label="Balance" value={formatCurrency(Number(card.balance))} />
          <InfoRow label="Added" value={formatDate(card.created_at)} last />
        </View>

        {card.notes ? (
          <View className="mt-4 rounded-2xl border border-border bg-card p-4">
            <Text className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              Notes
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
            {card.is_pinned ? 'Unpin from top of wallet' : 'Pin to top of wallet'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setConfirmOpen(true)}
          className="mt-3 flex-row items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 py-3 active:opacity-70"
        >
          <Trash2 size={15} className="text-destructive" />
          <Text className="text-sm font-semibold text-destructive">Remove card</Text>
        </Pressable>
      </ScrollView>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this card?</AlertDialogTitle>
            <AlertDialogDescription>
              {card.name} will be removed from your wallet. Past transactions stay in your history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>
              <Text>Cancel</Text>
            </AlertDialogCancel>
            <AlertDialogAction onPress={handleDelete} disabled={busy}>
              <Text>Remove</Text>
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
}: {
  label: string;
  value: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  last?: boolean;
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
      <Text className="max-w-[60%] text-right text-sm font-medium text-foreground" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}
