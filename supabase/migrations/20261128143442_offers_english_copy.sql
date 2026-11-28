UPDATE public.offers SET
  title = '30% off your first order',
  brand = 'Bean & Brew Coffee',
  description = 'Save 30% on any large drink at every Bean & Brew Coffee store nationwide.',
  discount_label = '30% OFF',
  promo_code = 'BREW30',
  terms = 'Valid on your first order paid with the wallet. Cannot be combined with other offers. One use per customer.'
WHERE promo_code = 'HL30NEW';

UPDATE public.offers SET
  title = 'Free nationwide shipping',
  brand = 'ShopHub',
  description = 'Free shipping on every order over $25, delivered anywhere in the country.',
  discount_label = 'FREE SHIP',
  promo_code = 'SHIPFREE',
  terms = 'Applies to orders paid with the wallet. Excludes oversized items.'
WHERE promo_code = 'SPFREESHIP';

UPDATE public.offers SET
  title = 'Buy 1 get 1 free movie ticket',
  brand = 'Starlight Cinemas',
  description = 'Buy any 2D ticket and get a second one free on weekdays.',
  discount_label = 'BUY 1 GET 1',
  promo_code = 'STAR2FOR1',
  terms = 'Valid Monday to Thursday. Not valid on public holidays.'
WHERE promo_code = 'CGV2FOR1';

UPDATE public.offers SET
  title = '$5 off orders over $25',
  brand = 'QuickBite Delivery',
  description = 'Order your favourite meals and get $5 off instantly at checkout.',
  discount_label = '$5 OFF',
  promo_code = 'BITE5',
  terms = 'Valid on orders over $25. Two uses per account.'
WHERE promo_code = 'GRAB50K';

UPDATE public.offers SET
  title = '15% off grocery shopping',
  brand = 'FreshMart',
  description = 'Take 15% off your grocery bill at every FreshMart supermarket.',
  discount_label = '15% OFF',
  promo_code = 'FRESH15',
  terms = 'Valid on bills over $40. Excludes alcohol and tobacco.'
WHERE promo_code = 'WIN15';

UPDATE public.offers SET
  title = '$20 off domestic flights',
  brand = 'SkyWings Airlines',
  description = 'Instant $20 discount when you book a domestic flight in the app.',
  discount_label = '$20 OFF',
  promo_code = 'SKY20',
  terms = 'Valid on domestic routes. Not valid during peak holiday periods.'
WHERE promo_code = 'VNA200K';

UPDATE public.offers SET
  title = '20% off a full health checkup',
  brand = 'CarePlus Pharmacy',
  description = 'Save 20% on the full health checkup package and online pharmacist advice.',
  discount_label = '20% OFF',
  promo_code = 'CARE20',
  terms = 'Valid in store. Show the code before payment.'
WHERE promo_code = 'PHARMA20';

UPDATE public.offers SET
  title = '10% cashback on utility bills',
  brand = 'CityPower Utilities',
  description = 'Get 10% cashback on your electricity bill when you pay with the wallet.',
  discount_label = '10% BACK',
  promo_code = 'POWER10',
  terms = 'Cashback capped at $20 per bill. One use per month.'
WHERE promo_code = 'EVN10';
