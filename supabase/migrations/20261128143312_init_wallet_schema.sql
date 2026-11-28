-- ============================================================
-- Digital Wallet schema
-- ============================================================

CREATE TYPE public.user_role AS ENUM ('user', 'admin');
CREATE TYPE public.card_type AS ENUM ('payment', 'loyalty', 'ticket', 'gift', 'id', 'key');
CREATE TYPE public.tx_type AS ENUM ('payment', 'income', 'refund');
CREATE TYPE public.tx_category AS ENUM ('food', 'shopping', 'transport', 'bills', 'entertainment', 'health', 'education', 'travel', 'other');

-- ------------------------------------------------------------
-- profiles
-- ------------------------------------------------------------
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  phone text,
  full_name text NOT NULL DEFAULT '',
  role public.user_role NOT NULL DEFAULT 'user',
  notify_enabled boolean NOT NULL DEFAULT true,
  biometric_enabled boolean NOT NULL DEFAULT false,
  theme_preference text NOT NULL DEFAULT 'system',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
INSERT INTO public.profiles (id, email, phone, full_name, role)
VALUES (
  NEW.id,
  NEW.email,
  NEW.phone,
  COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
  'user'::public.user_role
);
RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

CREATE OR REPLACE FUNCTION get_user_role(uid uuid)
RETURNS user_role
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM profiles WHERE id = uid;
$$;

CREATE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins have full access to profiles" ON public.profiles
  FOR ALL TO authenticated USING (get_user_role(auth.uid()) = 'admin'::public.user_role);

CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id)
  WITH CHECK (role IS NOT DISTINCT FROM get_user_role(auth.uid()));

CREATE VIEW public.public_profiles AS
  SELECT id, role FROM public.profiles;

-- ------------------------------------------------------------
-- cards
-- ------------------------------------------------------------
CREATE TABLE public.cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  card_type public.card_type NOT NULL DEFAULT 'payment',
  issuer text NOT NULL DEFAULT '',
  card_number text NOT NULL DEFAULT '',
  holder_name text NOT NULL DEFAULT '',
  expiry_date text NOT NULL DEFAULT '',
  balance numeric(14,2) NOT NULL DEFAULT 0,
  color_start text NOT NULL DEFAULT '#0D2818',
  color_end text NOT NULL DEFAULT '#00C48C',
  notes text NOT NULL DEFAULT '',
  is_pinned boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX cards_owner_idx ON public.cards (owner_id, is_pinned DESC, created_at DESC);

CREATE TRIGGER cards_set_updated_at
  BEFORE UPDATE ON public.cards
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

ALTER TABLE public.cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins have full access to cards" ON public.cards
  FOR ALL TO authenticated USING (get_user_role(auth.uid()) = 'admin'::public.user_role);

CREATE POLICY "Users can view their own cards" ON public.cards
  FOR SELECT TO authenticated USING (auth.uid() = owner_id);

CREATE POLICY "Users can insert their own cards" ON public.cards
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own cards" ON public.cards
  FOR UPDATE TO authenticated USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can delete their own cards" ON public.cards
  FOR DELETE TO authenticated USING (auth.uid() = owner_id);

-- ------------------------------------------------------------
-- transactions
-- ------------------------------------------------------------
CREATE TABLE public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  card_id uuid REFERENCES public.cards(id) ON DELETE SET NULL,
  card_name text NOT NULL DEFAULT '',
  tx_type public.tx_type NOT NULL DEFAULT 'payment',
  amount numeric(14,2) NOT NULL CHECK (amount > 0),
  category public.tx_category NOT NULL DEFAULT 'other',
  merchant text NOT NULL DEFAULT '',
  note text NOT NULL DEFAULT '',
  occurred_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX transactions_owner_idx ON public.transactions (owner_id, occurred_at DESC);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins have full access to transactions" ON public.transactions
  FOR ALL TO authenticated USING (get_user_role(auth.uid()) = 'admin'::public.user_role);

CREATE POLICY "Users can view their own transactions" ON public.transactions
  FOR SELECT TO authenticated USING (auth.uid() = owner_id);

CREATE POLICY "Users can insert their own transactions" ON public.transactions
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own transactions" ON public.transactions
  FOR UPDATE TO authenticated USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can delete their own transactions" ON public.transactions
  FOR DELETE TO authenticated USING (auth.uid() = owner_id);

-- ------------------------------------------------------------
-- offers (global catalog) + saved_offers
-- ------------------------------------------------------------
CREATE TABLE public.offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  brand text NOT NULL,
  description text NOT NULL,
  discount_label text NOT NULL,
  promo_code text NOT NULL,
  terms text NOT NULL DEFAULT '',
  accent_color text NOT NULL DEFAULT '#00C48C',
  category text NOT NULL DEFAULT 'other',
  valid_until date,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.saved_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  offer_id uuid NOT NULL REFERENCES public.offers(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT saved_offers_owner_offer_key UNIQUE (owner_id, offer_id)
);

CREATE INDEX saved_offers_owner_idx ON public.saved_offers (owner_id, created_at DESC);

ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins have full access to offers" ON public.offers
  FOR ALL TO authenticated USING (get_user_role(auth.uid()) = 'admin'::public.user_role);

CREATE POLICY "Anyone can view active offers" ON public.offers
  FOR SELECT TO anon, authenticated USING (is_active = true);

ALTER TABLE public.saved_offers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins have full access to saved offers" ON public.saved_offers
  FOR ALL TO authenticated USING (get_user_role(auth.uid()) = 'admin'::public.user_role);

CREATE POLICY "Users can view their saved offers" ON public.saved_offers
  FOR SELECT TO authenticated USING (auth.uid() = owner_id);

CREATE POLICY "Users can save offers" ON public.saved_offers
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can remove their saved offers" ON public.saved_offers
  FOR DELETE TO authenticated USING (auth.uid() = owner_id);

-- ------------------------------------------------------------
-- seed offer catalog
-- ------------------------------------------------------------
INSERT INTO public.offers (title, brand, description, discount_label, promo_code, terms, accent_color, category, valid_until, sort_order) VALUES
('Giảm 30% cho đơn hàng đầu tiên', 'Highlands Coffee', 'Áp dụng cho tất cả đồ uống cỡ lớn tại toàn bộ cửa hàng Highlands Coffee trên toàn quốc.', 'GIẢM 30%', 'HL30NEW', 'Áp dụng cho đơn hàng đầu tiên qua ví. Không áp dụng cùng ưu đãi khác. Mỗi khách hàng sử dụng 1 lần.', '#B23A2E', 'food', '2026-12-31', 1),
('Miễn phí vận chuyển toàn quốc', 'Shopee', 'Miễn phí vận chuyển cho mọi đơn hàng từ 99.000đ trên toàn quốc.', 'FREESHIP', 'SPFREESHIP', 'Áp dụng cho đơn hàng thanh toán qua ví. Không áp dụng cho hàng cồng kềnh.', '#EE4D2D', 'shopping', '2026-12-31', 2),
('Mua 1 tặng 1 vé xem phim', 'CGV Cinemas', 'Mua 1 vé 2D bất kỳ và nhận ngay 1 vé miễn phí vào các ngày trong tuần.', 'MUA 1 TẶNG 1', 'CGV2FOR1', 'Áp dụng từ thứ Hai đến thứ Năm. Không áp dụng ngày lễ, Tết.', '#C8102E', 'entertainment', '2026-12-15', 3),
('Giảm 50.000đ cho đơn từ 150.000đ', 'GrabFood', 'Đặt món yêu thích và nhận ưu đãi giảm giá trực tiếp trên hoá đơn.', 'GIẢM 50K', 'GRAB50K', 'Áp dụng cho đơn hàng từ 150.000đ. Mỗi tài khoản sử dụng 2 lần.', '#00B14F', 'food', '2026-12-20', 4),
('Giảm 15% khi mua sắm tại siêu thị', 'WinMart', 'Giảm 15% cho hoá đơn mua sắm tại tất cả siêu thị WinMart trên toàn quốc.', 'GIẢM 15%', 'WIN15', 'Áp dụng cho hoá đơn từ 200.000đ. Không áp dụng cho rượu, bia, thuốc lá.', '#0072BC', 'shopping', '2026-12-31', 5),
('Giảm 200.000đ cho vé máy bay nội địa', 'Vietnam Airlines', 'Ưu đãi giảm giá trực tiếp khi đặt vé máy bay nội địa trên ứng dụng.', 'GIẢM 200K', 'VNA200K', 'Áp dụng cho chặng bay nội địa. Không áp dụng giai đoạn cao điểm Tết.', '#1B6E4B', 'travel', '2026-12-31', 6),
('Giảm 20% gói khám sức khoẻ tổng quát', 'Pharmacity', 'Giảm 20% cho gói khám sức khoẻ tổng quát và tư vấn dược sĩ trực tuyến.', 'GIẢM 20%', 'PHARMA20', 'Áp dụng tại cửa hàng Pharmacity. Xuất trình mã trước khi thanh toán.', '#00A19A', 'health', '2026-12-31', 7),
('Hoàn 10% cho hoá đơn điện nước', 'EVN', 'Hoàn tiền 10% giá trị hoá đơn điện khi thanh toán qua ví điện tử.', 'HOÀN 10%', 'EVN10', 'Hoàn tiền tối đa 100.000đ mỗi hoá đơn. Áp dụng 1 lần mỗi tháng.', '#F5A623', 'bills', '2026-12-31', 8);
