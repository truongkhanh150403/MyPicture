# AGENTS.md — Quy tắc dự án MyPicture (Backend)

> File này cung cấp ngữ cảnh và quy tắc bắt buộc cho AI Agent (`agy` CLI / Antigravity) khi làm việc trong workspace `mypicture`.

## 1. Tổng quan & Tài liệu nguồn

- **Dự án:** MyPictureApp — Web mạng xã hội chia sẻ ảnh cá nhân.
- **Kế hoạch & Lộ trình:** `plan/MyPictureApp_Plan.md`
- **API Contract (18 endpoints):** `plan/API_Design.md`
- **Postman Collection:** `postman/MyPicture_API.postman_collection.json`
- **Database Schema:** `src/main/resources/db/migration/V1__init_schema.sql`

## 2. Tech Stack

- **Ngôn ngữ & Framework:** Java 17, Spring Boot (Maven `./mvnw.cmd`), Spring Web, Spring Security (JWT `jjwt`), Spring Data JPA, Jakarta Validation, Lombok.
- **Database:** TiDB Cloud (MySQL-compatible, `com.mysql.cj.jdbc.Driver`), Flyway migration, `spring.jpa.hibernate.ddl-auto: validate`.
- **Upload ảnh:** Frontend (React + Vite) upload trực tiếp lên Cloudinary và gửi `imageUrl` + `imageId` về Backend dạng JSON. Backend **không** nhận `multipart/form-data` và **không** gọi Cloudinary SDK.

## 3. Quy ước Code bắt buộc

- **DTOs:** Dùng **Java `record`** trong `dto/request/` và `dto/response/`. Không trả trực tiếp JPA Entity ra Controller.
- **Phân trang:** Trả về `PageResponse<T>` (`content`, `page`, `size`, `totalElements`) bằng `PageResponse.from(page)`.
- **Security Principal:** Trong Controller, lấy thông tin người dùng hiện tại qua `@AuthenticationPrincipal AuthUser authUser` (chứa `userId` và `username`).
- **Xử lý lỗi:** Ném các subclass của `ApiException` (`BadRequestException`, `UnauthorizedException`, `ForbiddenException`, `NotFoundException`, `ConflictException`) để `GlobalExceptionHandler` trả về `ErrorResponse(status, message, timestamp)`.
- **Quan hệ bạn bè (`Friend`):** Luôn khởi tạo bằng `Friend.of(userA, userB)` để tự động chuẩn hóa thứ tự `userA`/`userB` theo ID nhỏ hơn, khớp với `UNIQUE (user_a_id, user_b_id)`.
- **TiDB Compatibility:** Các Entity dùng UUID `CHAR(36)` (`String id`), `DATETIME(3)` (`LocalDateTime`). Không dùng tính năng đặc thù ngoài MySQL/TiDB.
- **Bảo mật cấu hình:** Không sửa hoặc commit `src/main/resources/application-local.yml` (chứa secret). Nếu cần thêm config mẫu, cập nhật `application-local.example.yml`.

## 4. Quy trình làm việc & Kiểm chứng

- Trước khi code Controller hoặc sửa DTO, luôn đối chiếu `plan/API_Design.md`.
- Không tự ý thêm tính năng nằm ngoài MVP trong `plan/MyPictureApp_Plan.md` (như feed tổng hợp, like/comment, `GET /api/friends/requests/outgoing`) trừ khi người dùng yêu cầu.
- Sau khi hoàn thành thay đổi code Java, luôn chạy kiểm tra build & test bằng:
  ```powershell
  .\mvnw.cmd test
  ```
- Giữ ngôn ngữ giao tiếp với người dùng bằng **tiếng Việt** rõ ràng, giải thích ngắn gọn lý do kỹ thuật khi cần (người dùng đang luyện tập Spring Boot & Cloud).
