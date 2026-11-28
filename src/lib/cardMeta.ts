import {
  Car,
  CreditCard,
  Film,
  Gift,
  GraduationCap,
  HeartPulse,
  IdCard,
  KeyRound,
  Plane,
  Receipt,
  ShoppingBag,
  Star,
  Tag,
  Ticket,
  Utensils,
  type LucideIcon,
} from 'lucide-react-native';

import type { CardType, TxCategory, TxType } from '@/types/types';

export const CARD_TYPE_META: Record<CardType, { label: string; icon: LucideIcon }> = {
  payment: { label: 'Payment', icon: CreditCard },
  loyalty: { label: 'Loyalty', icon: Star },
  ticket: { label: 'Ticket', icon: Ticket },
  gift: { label: 'Gift card', icon: Gift },
  id: { label: 'ID card', icon: IdCard },
  key: { label: 'Digital key', icon: KeyRound },
};

export const CARD_TYPE_ORDER: CardType[] = ['payment', 'loyalty', 'ticket', 'gift', 'id', 'key'];

export type CardColorPreset = { id: string; label: string; start: string; end: string };

export const CARD_COLOR_PRESETS: CardColorPreset[] = [
  { id: 'emerald', label: 'Emerald', start: '#0D2818', end: '#00C48C' },
  { id: 'midnight', label: 'Midnight', start: '#0B1220', end: '#2F4A6D' },
  { id: 'graphite', label: 'Graphite', start: '#1A1D21', end: '#4A5058' },
  { id: 'ocean', label: 'Ocean', start: '#062A3A', end: '#0E7C9B' },
  { id: 'plum', label: 'Plum', start: '#2A0E2E', end: '#7B2D8E' },
  { id: 'amber', label: 'Amber', start: '#3A2405', end: '#C98A16' },
  { id: 'crimson', label: 'Crimson', start: '#3A0A12', end: '#B23A4A' },
  { id: 'slate', label: 'Slate', start: '#101820', end: '#3E5C6B' },
];

export const TX_TYPE_META: Record<TxType, { label: string; sign: 1 | -1 }> = {
  payment: { label: 'Payment', sign: -1 },
  income: { label: 'Income', sign: 1 },
  refund: { label: 'Refund', sign: 1 },
};

export const TX_TYPE_ORDER: TxType[] = ['payment', 'income', 'refund'];

export const TX_CATEGORY_META: Record<TxCategory, { label: string; icon: LucideIcon }> = {
  food: { label: 'Food & Drink', icon: Utensils },
  shopping: { label: 'Shopping', icon: ShoppingBag },
  transport: { label: 'Transport', icon: Car },
  bills: { label: 'Bills', icon: Receipt },
  entertainment: { label: 'Entertainment', icon: Film },
  health: { label: 'Health', icon: HeartPulse },
  education: { label: 'Education', icon: GraduationCap },
  travel: { label: 'Travel', icon: Plane },
  other: { label: 'Other', icon: Tag },
};

export const TX_CATEGORY_ORDER: TxCategory[] = [
  'food',
  'shopping',
  'transport',
  'bills',
  'entertainment',
  'health',
  'education',
  'travel',
  'other',
];
