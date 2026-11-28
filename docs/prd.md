# Tài liệu Yêu cầu Sản phẩm (PRD)

## 1. Tổng quan ứng dụng
- Tên ứng dụng: Pocket Wallet
- Mô tả: Ứng dụng di động giúp người dùng lưu trữ, quản lý tập trung các loại thẻ (thanh toán, thành viên, vé, thẻ quà tặng, giấy tờ, khóa số), theo dõi lịch sử giao dịch, thống kê chi tiêu cá nhân và lưu trữ các ưu đãi giảm giá.

## 2. Người dùng và bối cảnh sử dụng
- Người dùng mục tiêu: Cá nhân có nhu cầu số hóa các loại thẻ vật lý, quản lý giao dịch và theo dõi chi tiêu tập trung trên thiết bị di động.
- Bối cảnh sử dụng: Người dùng cần xuất trình mã thẻ/vé, sao chép nhanh số thẻ khi thanh toán trực tuyến, tra cứu mã bảo mật CVV an toàn, hoặc kiểm tra tình hình tài chính cá nhân.

## 3. Cấu trúc màn hình và tính năng

### 3.1 Cấu trúc màn hình
- Đăng nhập / Đăng ký
  - Màn hình Đăng nhập
  - Màn hình Đăng ký
- Ứng dụng chính (Thanh điều hướng Tab bar)
  - Tab Ví (Wallet)
    - Danh sách thẻ
    - Thêm thẻ mới
    - Chi tiết thẻ
    - Chỉnh sửa thẻ
  - Tab Giao dịch (Transactions)
    - Lịch sử giao dịch
    - Thêm giao dịch mới
    - Thống kê chi tiêu
  - Tab Ưu đãi (Offers)
    - Danh sách ưu đãi và mã giảm giá
    - Chi tiết ưu đãi
  - Tab Hồ sơ (Profile)
    - Thông tin cá nhân
    - Cài đặt hệ thống

### 3.2 Mô tả tính năng từng màn hình

#### 3.2.1 Xác thực tài khoản
- Đăng ký: Người dùng nhập số điện thoại, mật khẩu và họ tên để tạo tài khoản mới.
- Đăng nhập: Người dùng nhập số điện thoại và mật khẩu đã đăng ký để đăng nhập hệ thống.

#### 3.2.2 Tab Ví (Wallet)
- Danh sách thẻ:
  - Hiển thị danh sách các thẻ đã lưu dưới dạng thẻ trực quan.
  - Hiển thị tổng số dư và tổng chi tiêu trong tháng.
  - Lọc thẻ theo loại: Thẻ ngân hàng/thanh toán, thẻ thành viên, vé/boarding pass, thẻ quà tặng, giấy tờ tùy thân, chìa khóa điện tử.
  - Tìm kiếm thẻ theo tên hoặc thông tin liên quan.
  - Ghim thẻ yêu thích lên vị trí ưu tiên.
- Thêm thẻ mới:
  - Nhập thông tin thẻ bao gồm: Tên thẻ, loại thẻ, số thẻ, mã CVV/CVC (mã bảo mật), tên chủ thẻ, ngày hết hạn, ghi chú.
  - Lựa chọn màu sắc/gradient hiển thị cho thẻ.
  - Lưu thông tin thẻ vào ví.
- Chi tiết thẻ:
  - Hiển thị đầy đủ thông tin thẻ và màu sắc tương ứng.
  - Hiển thị số thẻ với tính năng ẩn/hiện để bảo mật.
  - Nút sao chép (copy) đặt cạnh số thẻ: cho phép sao chép nhanh số thẻ vào bộ nhớ tạm (clipboard) kèm thông báo phản hồi trực quan khi sao chép thành công.
  - Hiển thị mã CVV ở trạng thái ẩn mặc định (dạng dấu sao), kèm nút bật/tắt để ẩn hoặc hiện giá trị thực.
  - Hiển thị mã vạch/mã QR của thẻ phục vụ quét mã.
  - Nút chuyển đến màn hình Chỉnh sửa thẻ hoặc Xóa thẻ khỏi ví.
- Chỉnh sửa thẻ:
  - Cập nhật các thông tin của thẻ đã lưu (bao gồm số thẻ, mã CVV, ngày hết hạn, tên chủ thẻ, ghi chú, màu sắc) và lưu lại thay đổi.

#### 3.2.3 Tab Giao dịch (Transactions)
- Lịch sử giao dịch:
  - Danh sách các giao dịch đã ghi nhận (thanh toán, nhận tiền, hoàn tiền).
  - Hiển thị thông tin từng giao dịch: Số tiền, thẻ áp dụng, danh mục, ngày giờ, ghi chú.
- Thêm giao dịch:
  - Biểu mẫu ghi lại giao dịch mới: Chọn loại giao dịch, nhập số tiền, chọn thẻ liên quan, chọn danh mục, nhập ngày giờ và ghi chú.
- Thống kê chi tiêu:
  - Biểu đồ phân bổ chi tiêu theo danh mục.
  - Thống kê tổng quan chi tiêu theo tháng.

#### 3.2.4 Tab Ưu đãi (Offers)
- Danh sách ưu đãi:
  - Hiển thị các chương trình khuyến mãi, voucher và mã giảm giá.
  - Chức năng lưu ưu đãi vào danh sách ưu đãi của tôi.
- Chi tiết ưu đãi:
  - Xem nội dung chi tiết ưu đãi, điều kiện áp dụng và mã giảm giá.

#### 3.2.5 Tab Hồ sơ (Profile)
- Thông tin người dùng: Xem và chỉnh sửa thông tin cá nhân cơ bản.
- Cài đặt:
  - Bật/tắt thông báo.
  - Cài đặt bảo mật ứng dụng.
  - Chuyển đổi giao diện Sáng/Tối (Light/Dark mode).
- Đăng xuất: Đăng xuất khỏi tài khoản trên thiết bị.

## 4. Quy tắc nghiệp vụ và logic cốt lõi
- Dữ liệu thẻ (bao gồm mã CVV) và giao dịch được liên kết trực tiếp với tài khoản người dùng và lưu trữ phía máy chủ an toàn.
- Số thẻ và mã CVV mặc định hiển thị ở trạng thái che giấu tại màn hình chi tiết, chỉ hiển thị đầy đủ khi người dùng chủ động nhấn nút hiển thị.
- Nút sao chép số thẻ sao chép toàn bộ chuỗi số thẻ đầy đủ vào clipboard và hiển thị thông báo phản hồi (toast/thông báo nhanh).
- Khi xóa một thẻ khỏi ví, các bản ghi giao dịch lịch sử đã gắn với thẻ đó vẫn được giữ nguyên dữ liệu số tiền và thời gian nhưng cập nhật trạng thái thẻ tương ứng.
- Thẻ được ghim yêu thích luôn hiển thị ở đầu danh sách thẻ trong Tab Ví.
- Thống kê chi tiêu tháng tự động tổng hợp dựa trên tất cả các giao dịch phát sinh trong khoảng thời gian của tháng được chọn.

## 5. Xử lý ngoại lệ và trường hợp biên

| Tình huống ngoại lệ | Mô tả hành vi hệ thống |
| :--- | :--- |
| Đăng ký với số điện thoại đã tồn tại | Hệ thống từ chối đăng ký và hiển thị thông báo số điện thoại đã được sử dụng |
| Nhập sai thông tin đăng nhập | Thông báo lỗi không chính xác thông tin tài khoản hoặc mật khẩu |
| Bỏ trống các trường bắt buộc khi thêm thẻ/giao dịch | Hệ thống báo lỗi tại các trường bắt buộc và không cho phép lưu |
| Sao chép số thẻ khi chưa tải xong dữ liệu | Vô hiệu hóa nút sao chép đến khi dữ liệu thẻ được tải thành công |
| Danh sách thẻ hoặc giao dịch rỗng | Hiển thị trạng thái trống và gợi ý người dùng thêm thẻ/giao dịch mới |
| Xóa thẻ đang có giao dịch liên kết | Hiển thị xác nhận cảnh báo trước khi tiến hành xóa thẻ khỏi ví |

## 6. Tiêu chuẩn nghiệm thu (Acceptance Criteria)
1. Người dùng có thể đăng ký tài khoản mới bằng số điện thoại và đăng nhập thành công vào ứng dụng.
2. Người dùng có thể tạo mới thẻ với đầy đủ thông tin (bao gồm mã CVV), chọn màu sắc và lưu trữ thành công.
3. Người dùng có thể xem chi tiết thẻ, chuyển đổi trạng thái ẩn/hiện số thẻ, ẩn/hiện mã CVV và sử dụng nút sao chép số thẻ với phản hồi thông báo thành công.
4. Người dùng có thể lọc danh sách thẻ theo loại và ghim thẻ yêu thích lên đầu danh sách.
5. Người dùng có thể chỉnh sửa thông tin thẻ (bao gồm CVV) và xóa thẻ khỏi ví thành công.
6. Người dùng có thể tạo bản ghi giao dịch mới và xem lại lịch sử giao dịch trong Tab Giao dịch.
7. Người dùng có thể xem biểu đồ thống kê chi tiêu theo danh mục và tổng chi tiêu theo tháng.
8. Người dùng có thể duyệt danh sách ưu đãi và lưu ưu đãi vào danh sách cá nhân.
9. Người dùng có thể chuyển đổi chế độ giao diện sáng/tối trong phần cài đặt và thực hiện đăng xuất thành công.

## 7. Các tính năng chưa phát triển trong giai đoạn này
- Tích hợp thanh toán chạm không tiếp xúc qua chip NFC.
- Tự động đồng bộ số dư trực tiếp qua cổng API của các ngân hàng.
- Tính năng chia sẻ thẻ hoặc vé cho tài khoản người dùng khác.