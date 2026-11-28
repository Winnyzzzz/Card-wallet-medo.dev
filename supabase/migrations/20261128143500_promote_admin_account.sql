UPDATE public.profiles
SET role = 'admin'::public.user_role, full_name = 'Wallet Admin'
WHERE email = 'admin@miaoda.com';
