import { supabase } from '@/client/supabase';
import type {
  Card,
  CardType,
  Offer,
  Profile,
  SavedOffer,
  Transaction,
  TxCategory,
  TxType,
} from '@/types/types';

const PAGE_SIZE = 100;

function fail(message: string): never {
  throw new Error(message);
}

/* ------------------------------- profile ------------------------------- */

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) fail(error.message);
  return data ?? null;
}

export async function updateProfile(
  userId: string,
  patch: {
    full_name?: string;
    notify_enabled?: boolean;
    biometric_enabled?: boolean;
    theme_preference?: string;
  }
): Promise<void> {
  const { error } = await supabase.from('profiles').update(patch).eq('id', userId);
  if (error) fail(error.message);
}

/* -------------------------------- cards -------------------------------- */

export async function listCards(): Promise<Card[]> {
  const { data, error } = await supabase
    .from('cards')
    .select('*')
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(PAGE_SIZE);
  if (error) fail(error.message);
  return Array.isArray(data) ? data : [];
}

export async function getCard(id: string): Promise<Card | null> {
  const { data, error } = await supabase.from('cards').select('*').eq('id', id).maybeSingle();
  if (error) fail(error.message);
  return data ?? null;
}

export type CardInput = {
  name: string;
  card_type: CardType;
  issuer: string;
  card_number: string;
  cvv: string;
  holder_name: string;
  expiry_date: string;
  balance: number;
  color_start: string;
  color_end: string;
  notes: string;
};

export async function createCard(input: CardInput): Promise<void> {
  const { error } = await supabase.from('cards').insert(input);
  if (error) fail(error.message);
}

export async function updateCard(id: string, input: Partial<CardInput>): Promise<void> {
  const { error } = await supabase.from('cards').update(input).eq('id', id);
  if (error) fail(error.message);
}

export async function setCardPinned(id: string, isPinned: boolean): Promise<void> {
  const { error } = await supabase.from('cards').update({ is_pinned: isPinned }).eq('id', id);
  if (error) fail(error.message);
}

export async function deleteCard(id: string): Promise<void> {
  const { error } = await supabase.from('cards').delete().eq('id', id);
  if (error) fail(error.message);
}

/* ----------------------------- transactions ---------------------------- */

export async function listTransactions(limit = PAGE_SIZE): Promise<Transaction[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .order('occurred_at', { ascending: false })
    .limit(limit);
  if (error) fail(error.message);
  return Array.isArray(data) ? data : [];
}

export type TransactionInput = {
  card_id: string | null;
  card_name: string;
  tx_type: TxType;
  amount: number;
  category: TxCategory;
  merchant: string;
  note: string;
  occurred_at: string;
};

export async function createTransaction(input: TransactionInput): Promise<void> {
  const { error } = await supabase.from('transactions').insert(input);
  if (error) fail(error.message);
}

export async function deleteTransaction(id: string): Promise<void> {
  const { error } = await supabase.from('transactions').delete().eq('id', id);
  if (error) fail(error.message);
}

/* -------------------------------- offers ------------------------------- */

export async function listOffers(): Promise<Offer[]> {
  const { data, error } = await supabase
    .from('offers')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .limit(PAGE_SIZE);
  if (error) fail(error.message);
  return Array.isArray(data) ? data : [];
}

export async function getOffer(id: string): Promise<Offer | null> {
  const { data, error } = await supabase.from('offers').select('*').eq('id', id).maybeSingle();
  if (error) fail(error.message);
  return data ?? null;
}

export async function listSavedOffers(): Promise<SavedOffer[]> {
  const { data, error } = await supabase
    .from('saved_offers')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(PAGE_SIZE);
  if (error) fail(error.message);
  return Array.isArray(data) ? data : [];
}

export async function saveOffer(offerId: string): Promise<void> {
  const { error } = await supabase.from('saved_offers').insert({ offer_id: offerId });
  if (error) fail(error.message);
}

export async function unsaveOffer(offerId: string): Promise<void> {
  const { error } = await supabase.from('saved_offers').delete().eq('offer_id', offerId);
  if (error) fail(error.message);
}
