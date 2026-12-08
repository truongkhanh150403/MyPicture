# Kế hoạch Dự án: MyPicture (MyPictureApp)

> Tài liệu tổng hợp từ 4 file kế hoạch: `MyPictureApp_Flow_Design.pdf`, `TechStack.pdf`, `WorkFlow.pdf`, và `Idea_Note.pdf`.

---

## 1. Giới thiệu & Bối cảnh

- **Tên dự án:** MyPicture — Web chia sẻ ảnh cho người thích chụp ảnh.
- **Mô tả:** Web mạng xã hội chia sẻ ảnh (dạng thu nhỏ của Instagram/Flickr) dành cho cá nhân và cộng đồng người thích chụp ảnh.
- **Mục tiêu:** Vừa tạo ra sản phẩm hoàn chỉnh, vừa luyện tập kỹ năng Java Spring Boot qua dự án thực tế.

### Bối cảnh & Vai trò hỗ trợ AI
- **Trình độ hiện tại:**
  - Vừa học xong Java Backend + database MySQL/phpMyAdmin qua XAMPP, IntelliJ (chưa thành thạo, đang luyện tập qua project thực tế).
  - Chưa quen Frontend, cần được hỗ trợ nhiều ở phần này.
  - Mới làm quen với các dịch vụ cloud/managed service (TiDB Cloud, Supabase, Render, Vercel...).
- **Vai trò mong muốn của AI:**
  - Hướng dẫn từng bước cụ thể, giải thích rõ khi dùng công nghệ mới (TiDB, deploy service...).
  - Hỗ trợ chính ở phần Frontend.
  - Review/góp ý code Java Spring Boot.
  - Giúp tránh các lỗi/bẫy thường gặp khi kết hợp Spring Boot với dịch vụ cloud (CORS, connection pooling, biến môi trường...).

---

## 2. Tech Stack & Kiến trúc triển khai

| Thành phần | Công nghệ | Ghi chú |
| :--- | :--- | :--- |
| **Frontend** | React (Vite) | Chưa cần Next.js ở giai đoạn đầu; có thể nâng cấp lên Next.js sau nếu muốn tối ưu SEO khi app ổn định. |
| **Backend** | Java Spring Boot (Maven) | - Spring Web (REST API)<br>- Spring Security + JWT (`jjwt` hoặc `java-jwt`)<br>- Spring Data JPA (ORM làm việc với TiDB qua giao thức MySQL)<br>- Maven làm build tool (phổ biến, nhiều tài liệu). |
| **Database** | TiDB Cloud | Tương thích giao thức MySQL; dùng driver `com.mysql.cj.jdbc.Driver` như MySQL bình thường, không cần driver riêng. |
| **Lưu trữ ảnh** | Cloudinary | Tự động resize/optimize ảnh, có sẵn CDN riêng. |

### Dự kiến Deploy
- **Frontend:** Vercel (hoặc Netlify)
- **Backend:** Koyeb (1–2 "nano service" free, kèm 2GB SSD; hoặc Render/Railway)
- **Database:** TiDB Cloud

---

## 3. Lộ trình thực hiện (8 bước)

1. **Gom & chốt Scope + thiết kế DB**
2. **Chọn tech stack chi tiết** (storage ảnh, frontend framework)
3. **Setup TiDB Cloud + test kết nối JDBC từ IntelliJ**
4. **Xây Backend:** entity, CRUD API, JWT auth
5. **Tích hợp upload ảnh lên storage**
6. **Xây Frontend** (AI hỗ trợ chính)
7. **Deploy:** Backend lên Koyeb / Render / Railway, Frontend lên Vercel / Netlify
8. **Polish:** pagination, lazy load, responsive, theo dõi lỗi/traffic sau launch

---

## 4. Phạm vi tính năng (Scope)

### A. Tính năng MVP (Bắt buộc có ở bản đầu)

#### 1. Auth
- **Đăng ký:**
  - Họ, tên → Tên hiển thị (`displayName`)
  - `username` (bắt buộc, duy nhất)
  - `password` (bắt buộc, kèm `confirmPassword`)
  - `email` (không bắt buộc)
- **Đăng nhập (JWT):**
  - `username` + `password` (hash password)
  - Cấp JWT: `accessToken` (15 phút) + `refreshToken` (3 ngày — lưu ở DB) để giữ trạng thái đăng nhập trong một khoảng thời gian nhất định.
- **Đăng xuất (Logout):**
  - Có cơ chế revoke/logout (xóa/thu hồi refresh token khỏi DB).

#### 2. User & Kết bạn
- **Edit profile (Tên, avatar, bio):**
  - Mặc định khi đăng ký: họ tên lúc đăng ký + 1 avatar mặc định quy định sẵn + bio trống.
  - Cho phép đổi tên hiển thị, avatar, bio.
- **Tìm kiếm user:**
  - Tìm kiếm người dùng khác theo họ tên (tên hiển thị) → trả về tên, avatar + phân trang.
- **Kết bạn (Friendship):**
  - Gửi lời mời kết bạn (`request`) → `accept` / `declined`.
  - Hủy lời mời đã gửi (`cancel request`).
  - Hủy kết bạn (`unfriend`) sau khi đã là bạn.
  - Trạng thái quan hệ giữa 2 user: chưa gửi / đã gửi / đã nhận / bạn bè.
- **Danh sách bạn bè:**
  - Hiển thị danh sách bạn bè có phân trang (có thể làm sau trong quá trình hoàn thiện).
- **Xem trang cá nhân (Profile) của user khác:**
  - Hiển thị profile cá nhân của người được xem (lưu ý thiết kế API response phù hợp).

#### 3. Post (Ảnh)
- **Đăng ảnh (Upload):**
  - Đăng 1 ảnh mỗi lần.
  - Định dạng `jpg`/`png`, kích thước tối đa `10MB`.
  - Ảnh lưu trên Cloudinary.
- **Xóa ảnh (Delete):**
  - Chỉ chủ sở hữu ảnh mới được xóa (authorization check).

---

### B. Tính năng nâng cao (Extra — làm sau MVP)

- Xem feed (danh sách ảnh mới nhất hoặc theo người follow).
- Xem chi tiết 1 ảnh, like ảnh + comment.
- Follow/Unfollow user khác.
- Album / bộ sưu tập (nhóm nhiều ảnh).
- Thông báo (khi có người like/comment ảnh của mình).
- Chỉnh sửa ảnh cơ bản trước khi đăng (crop, filter).
- Quên mật khẩu / đổi mật khẩu.
