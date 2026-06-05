# 🏸 DGLN Badminton - Hệ Thống Quản Lý Và Đặt Sân Cầu Lông Trực Tuyến

DGLN Badminton là một giải pháp Full-Stack toàn diện (Mobile App & RESTful API) hỗ trợ người chơi cầu lông tìm kiếm, đặt lịch sân bãi, mua sắm phụ kiện thể thao, đồng thời cung cấp bộ công cụ quản trị mạnh mẽ cho chủ sân và quản trị viên hệ thống.

---

## 🚀 Công Nghệ Sử Dụng (Tech Stack)

### 📱 Frontend (Mobile Application)
* **Framework:** React Native (Expo SDK 54) với kiến trúc định tuyến file-based `Expo Router`.
* **Giao diện & Tiện ích:** `React Native Maps` (Định vị GPS), `Expo Image Picker` (Chọn ảnh đại diện), `React Native Webview`.
* **Giao tiếp API:** `Axios` làm HTTP Client, quản lý phiên và bộ nhớ cục bộ bằng `AsyncStorage`.

### 💻 Backend (RESTful API Server)
* **Runtime:** Node.js với framework **Express.js** (Kiến trúc chuẩn Controller - Middleware - Routes).
* **Cơ sở dữ liệu:** MongoDB (Sử dụng **Mongoose ODM**) tích hợp chỉ mục Compound Index tối ưu hóa hiệu năng.
* **Bảo mật & Xác thực:** Mã hóa mật khẩu `Bcrypt.js`, phân quyền người dùng dạng RBAC thông qua mã băm `JSON Web Token (JWT)`.
* **Cổng Thanh Toán:** Tích hợp SDK Sandbox Cổng thanh toán quốc gia **VNPAY** (Mã hóa SHA512) và Ví điện tử **MoMo** (Hmac SHA256).
* **Xử lý ngầm:** Thư viện `node-cron` thiết lập Scheduler tuần tra hệ thống tự động.

---

## ✅ Các Tính Năng Đã Hoàn Thành (Completed Features)

### 👤 Phân Hệ Khách Hàng (Customer System)
1.  **Xác Thực Tài Khoản:** Đăng ký, đăng nhập bảo mật, đổi mật khẩu và luồng khôi phục mật khẩu thông qua mã xác thực **OTP gửi về Email** (`Nodemailer`).
2.  **Khám Phá Cơ Sở (Explore):** Tìm kiếm sân theo tên, địa chỉ bằng regex không phân biệt chữ hoa/thường. Tích hợp bản đồ trực quan ghim tọa độ các sân quanh dải vị trí Bình Dương.
3.  **Đặt Sân Ca Lẻ (Booking Engine):** Chọn sân con, cấu hình ngày đặt, giờ bắt đầu và thời lượng thuê sân tính tiền tự động. 
4.  **Chống Trùng Lịch Tuyệt Đối:** Thuật toán chặn đặt trùng giờ sử dụng cơ chế độc quyền **Mongoose Session ACID Transaction** ngăn chặn hoàn toàn hiện tượng tranh chấp tài nguyên (Double-booking).
5.  **Cửa Hàng Thể Thao (DGLN Store):** Duyệt phụ kiện (vợt, cầu, giày, nước uống) theo bộ lọc danh mục, tính năng giỏ hàng tự động, liên kết WebView gọi cổng thanh toán tạo hóa đơn đơn hàng.
6.  **Cổng Thanh Toán Quốc Tế:** Tạo link kết nối an toàn kèm **Mã QR Code thanh toán** tự sinh động cho từng mã hóa đơn sân bãi/store qua VNPAY và MoMo. Xử lý đồng bộ Webhook (IPN/Return URL) đổi trạng thái đơn sang `confirmed`.
7.  **Lịch Sử Cá Nhân:** Trang quản lý danh sách vé đặt sân và hóa đơn mua sắm độc lập, hỗ trợ nút bấm "Thanh toán lại" cho các đơn chờ hoặc "Hủy đơn" đối với các lịch chưa nạp tiền.

### 🏸 Phân Hệ Chủ Sân (Owner System)
1.  **Dashboard Thống Kê:** Biểu đồ hiển thị tổng doanh thu thực tế (đã thu tiền), tổng số đơn hàng, số lượt khách đặt trong ngày và bảng lịch trình các ca đá hôm nay.
2.  **Quản Lý Cơ Sở (Venue Management):** Đăng ký thêm tổ hợp sân bãi mới (Tên, địa chỉ, các tiện ích đi kèm như wifi, bãi đỗ xe) chờ Admin phê duyệt.
3.  **Quản Lý Vận Hành (Court Status Control):** Bật/Tắt trạng thái hoạt động của sân con (`status: 'active' / 'maintenance'`). Khi chuyển sang bảo trì, sân lập tức bị ẩn/khóa tự động bên phân hệ khách hàng.
4.  **Cấu Hình Bảng Giá Nâng Cao:** Điều chỉnh giá gốc theo giờ hoặc tạo mảng khung giờ vàng (Giờ cao điểm - Peak Hours) áp dụng giá riêng biệt cho sân.
5.  **Sổ Khách Hàng (Customer Logs):** Tự động tổng hợp danh sách khách hàng duy nhất (Unique) đã từng đặt đơn tại sân của mình kèm tính năng kích hoạt cuộc gọi nhanh liên hệ khách.

### ⚙️ Tiến Trình Chạy Ngầm Hệ Thống (Background Engine)
* **Tác vụ Cron Job tự động:** Tiến trình người gác cổng `node-cron` chạy ngầm tuần tra bộ nhớ Database **60 giây/lần**. Tự động giải phóng các ca giữ sân hoặc đơn hàng Store ở trạng thái `pending_payment` quá 5 phút chưa thanh toán sang trạng thái `cancelled`.

---

## 🛠️ Các Phần Còn Thiếu & Hướng Phát Triển (To-Do / Future Roadmap)

Dự án hiện tại đã hoàn thiện bộ khung lõi vững chắc, dưới đây là các module cần bổ sung để hệ thống đạt mức thương mại hóa hoàn chỉnh:

### 1. Phân Hệ Quản Trị Viên Hệ Thống (Admin Portal)
* [ ] Xây dựng hoàn chỉnh giao diện Web/App cho Admin để duyệt các cơ sở (`Venue`) mới đăng ký từ trạng thái `pending` sang `active`.
* [ ] Module khóa/mở khóa tài khoản người dùng vi phạm quy chế đặt sân ảo.

### 2. Tối Ưu Hóa Trải Nghiệm Người Dùng (UI/UX Optimization)
* [ ] Triển khai cơ chế tải lại dữ liệu dạng vuốt từ trên xuống (**Pull-to-Refresh**) ở tất cả các FlatList phía khách hàng để cập nhật trạng thái hoạt động của sân mà không cần mở lại app.
* [ ] Bổ sung hiệu ứng hiển thị **Skeleton Loader** (khung xương tải trang) thay cho icon xoay tròn `<ActivityIndicator />` truyền thống để tăng trải nghiệm mượt mà.

### 3. Tính Năng Nghiệp Vụ Mở Rộng
* [ ] **Hệ thống Đánh giá (Review & Rating):** Cho phép khách hàng chấm điểm từ 1-5 sao và viết bình luận về chất lượng bãi sân sau khi ca đá kết thúc (`status: 'completed'`).
* [ ] **Gửi Email Hóa Đơn Tự Động:** Tích hợp tính năng gửi thư tự động đính kèm thông tin sơ đồ sân, thời gian và mã đơn hàng về email khách ngay khi nhận tín hiệu IPN thành công từ MoMo/VNPAY.
* [ ] **Đặt Lịch Cố Định Cố Định (Fixed Schedule):** Phát triển luồng đặt lịch dài hạn (ví dụ: đặt cố định Thứ 2 - Thứ 4 hàng tuần theo tháng) dành cho các câu lạc bộ.
* [ ] **Tích hợp Bản đồ dẫn đường:** Liên kết API với Google Maps/Mapbox để bấm chỉ đường đi trực tiếp từ vị trí hiện tại của khách tới cơ sở bãi sân.

---

## 💻 Hướng Dẫn Cài Đặt Thực Nghiệm (Installation Guide)

### Cài đặt Backend Server
```bash
cd backend
npm install
# Tạo file .env và cấu hình các biến: MONGO_URI, JWT_SECRET, EMAIL_USER, EMAIL_PASS, VNP_TMNCODE, VNP_HASHSECRET...
npm start
