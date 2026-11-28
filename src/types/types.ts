import type { Database } from '@/types/database.types';

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
export type TablesInsert<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T];

export type Profile = Tables<'profiles'>;
export type Card = Tables<'cards'>;
export type Transaction = Tables<'transactions'>;
export type Offer = Tables<'offers'>;
export type SavedOffer = Tables<'saved_offers'>;

export type CardType = Enums<'card_type'>;
export type TxType = Enums<'tx_type'>;
export type TxCategory = Enums<'tx_category'>;
export type UserRole = Enums<'user_role'>;
