# Pocket Wallet

Ứng dụng ví kỹ thuật số kiểu Google Wallet, xây dựng bằng **Expo + React Native**. Lưu trữ và quản lý tập trung các loại thẻ (thanh toán, thành viên, vé, quà tặng, giấy tờ, chìa khóa), ghi lại giao dịch, thống kê chi tiêu và lưu ưu đãi.

## Tính năng

- **Ví (Wallet)** — tổng số dư, tổng chi tiêu tháng, tìm kiếm, lọc theo loại thẻ, ghim thẻ yêu thích
- **Quản lý thẻ** — thêm / sửa / xóa thẻ với 6 loại thẻ, chọn màu gradient, ghi chú
- **Chi tiết thẻ** — mã QR và mã vạch Code 39 để quét, ẩn/hiện số thẻ, sao chép số thẻ
- **Giao dịch** — ghi thanh toán / thu nhập / hoàn tiền, chọn thẻ, danh mục, ngày giờ, ghi chú
- **Thống kê** — biểu đồ chi tiêu theo tháng, phân bổ theo danh mục
- **Ưu đãi** — danh sách khuyến mãi, lưu ưu đãi, sao chép mã giảm giá
- **Hồ sơ** — thông tin cá nhân, cài đặt thông báo, bảo mật, giao diện sáng/tối, đăng xuất

## Công nghệ

| Thành phần | Công nghệ |
| --- | --- |
| Framework | Expo SDK 55 + React Native |
| Điều hướng | expo-router (Stack.Protected + Tabs) |
| Giao diện | NativeWind v4 (Tailwind CSS) |
| Biểu tượng | lucide-react-native |
| Backend | Supabase (Auth, Postgres, RLS) |
| Mã QR / vạch | react-native-qrcode-svg, react-native-svg |
| Ngôn ngữ | TypeScript |

## Cấu trúc dự án

```
src/
├── app/                    # Định tuyến (expo-router)
│   ├── _layout.tsx         # Root layout + route guard
│   ├── index.tsx           # Trang chào mừng
│   ├── (auth)/             # Đăng nhập / Đăng ký
│   └── (app)/
│       ├── (tabs)/         # Wallet, Activity, Offers, Profile
│       ├── cards/          # Tạo / chi tiết / sửa thẻ
│       ├── transactions/   # Thêm giao dịch
│       ├── offers/         # Chi tiết ưu đãi
│       └── profile/        # Sửa hồ sơ, cài đặt
├── components/             # UI dùng chung
├── db/api.ts               # Lớp truy vấn Supabase
├── lib/                    # Theme, format, metadata
├── types/                  # Kiểu dữ liệu
└── ctx.tsx                 # SessionProvider
supabase/
└── migrations/             # Migration schema + RLS
```

## Cài đặt

```bash
# 1. Cài dependencies
pnpm install

# 2. Tạo file môi trường
cp .env.example .env
# rồi điền EXPO_PUBLIC_SUPABASE_URL và EXPO_PUBLIC_SUPABASE_ANON_KEY

# 3. Chạy ứng dụng
pnpm start
```

## Cơ sở dữ liệu

Schema gồm 5 bảng, tất cả đều bật Row Level Security:

| Bảng | Mô tả |
| --- | --- |
| `profiles` | Hồ sơ người dùng, vai trò, tùy chọn cài đặt |
| `cards` | Thẻ trong ví (6 loại), màu gradient, trạng thái ghim |
| `transactions` | Giao dịch thanh toán / thu nhập / hoàn tiền |
| `offers` | Danh mục ưu đãi dùng chung |
| `saved_offers` | Ưu đãi người dùng đã lưu |

Áp dụng migration:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

## Kiểm tra chất lượng

```bash
pnpm lint
```

## Giấy phép

MIT
