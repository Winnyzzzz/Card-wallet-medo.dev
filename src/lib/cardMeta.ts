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
  payment: { label: 'Thanh toán', icon: CreditCard },
  loyalty: { label: 'Thành viên', icon: Star },
  ticket: { label: 'Vé', icon: Ticket },
  gift: { label: 'Thẻ quà tặng', icon: Gift },
  id: { label: 'Giấy tờ tùy thân', icon: IdCard },
  key: { label: 'Chìa khóa số', icon: KeyRound },
};

export const CARD_TYPE_ORDER: CardType[] = ['payment', 'loyalty', 'ticket', 'gift', 'id', 'key'];

export type CardColorPreset = { id: string; label: string; start: string; end: string };

export const CARD_COLOR_PRESETS: CardColorPreset[] = [
  { id: 'emerald', label: 'Ngọc lục bảo', start: '#0D2818', end: '#00C48C' },
  { id: 'midnight', label: 'Nửa đêm', start: '#0B1220', end: '#2F4A6D' },
  { id: 'graphite', label: 'Than chì', start: '#1A1D21', end: '#4A5058' },
  { id: 'ocean', label: 'Đại dương', start: '#062A3A', end: '#0E7C9B' },
  { id: 'plum', label: 'Mận', start: '#2A0E2E', end: '#7B2D8E' },
  { id: 'amber', label: 'Hổ phách', start: '#3A2405', end: '#C98A16' },
  { id: 'crimson', label: 'Đỏ thắm', start: '#3A0A12', end: '#B23A4A' },
  { id: 'slate', label: 'Xám đá', start: '#101820', end: '#3E5C6B' },
];

export const TX_TYPE_META: Record<TxType, { label: string; sign: 1 | -1 }> = {
  payment: { label: 'Thanh toán', sign: -1 },
  income: { label: 'Thu nhập', sign: 1 },
  refund: { label: 'Hoàn tiền', sign: 1 },
};

export const TX_TYPE_ORDER: TxType[] = ['payment', 'income', 'refund'];

export const TX_CATEGORY_META: Record<TxCategory, { label: string; icon: LucideIcon }> = {
  food: { label: 'Ăn uống', icon: Utensils },
  shopping: { label: 'Mua sắm', icon: ShoppingBag },
  transport: { label: 'Di chuyển', icon: Car },
  bills: { label: 'Hóa đơn', icon: Receipt },
  entertainment: { label: 'Giải trí', icon: Film },
  health: { label: 'Sức khỏe', icon: HeartPulse },
  education: { label: 'Giáo dục', icon: GraduationCap },
  travel: { label: 'Du lịch', icon: Plane },
  other: { label: 'Khác', icon: Tag },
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
