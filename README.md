# MyPictureApp (Backend)

Web mạng xã hội chia sẻ ảnh cá nhân dành cho người thích chụp ảnh — Backend REST API xây dựng bằng **Java 17 + Spring Boot**.

---

## Tech Stack

- **Backend:** Java 17, Spring Boot, Spring Web, Spring Security (JWT `jjwt`), Spring Data JPA, Jakarta Validation, Lombok
- **Database:** TiDB Cloud (MySQL-compatible) + Flyway Migration
- **Build tool:** Maven (`mvnw`)
- **Image Storage (phía Client):** Cloudinary (FE upload trực tiếp và gửi `imageUrl`/`imageId` về BE)

---

## Tài liệu dự án

- **Kế hoạch & Lộ trình:** [plan/MyPictureApp_Plan.md](plan/MyPictureApp_Plan.md)
- **Thiết kế API (18 endpoints):** [plan/API_Design.md](plan/API_Design.md)
- **Postman Collection:** [postman/MyPicture_API.postman_collection.json](postman/MyPicture_API.postman_collection.json)
- **Database Migration:** [src/main/resources/db/migration/V1__init_schema.sql](src/main/resources/db/migration/V1__init_schema.sql)

---

## Cấu trúc thư mục

```text
mypicture/
├── .agents/skills/          # Skills tùy biến cho Antigravity / agy CLI
├── AGENTS.md                # Quy tắc dự án cho AI Agent
├── plan/                    # Tài liệu kế hoạch & API Design (.md) và archive/
├── postman/                 # Postman collection để test API
└── src/
    ├── main/java/com/mypictureapp/mypicture/
    │   ├── config/          # ConfigurationProperties (JWT, CORS)
    │   ├── controller/      # REST Controllers (/api/**)
    │   ├── dto/             # Java record Request & Response DTOs
    │   ├── entity/          # JPA Entities
    │   ├── exception/       # ApiException, ErrorResponse, GlobalExceptionHandler
    │   ├── repository/      # Spring Data JPA Repositories
    │   ├── security/        # JWT filter, token provider, SecurityConfig
    │   └── service/         # Business logic
    └── main/resources/
        ├── db/migration/    # Flyway SQL scripts
        └── application*.yml
```

---

## Chạy dự án ở Local

1. Tạo file `src/main/resources/application-local.yml` từ mẫu [application-local.example.yml](src/main/resources/application-local.example.yml) và điền thông tin TiDB Cloud + `jwt.secret` (>= 32 ký tự).
2. Chạy ứng dụng:
   ```powershell
   .\mvnw.cmd spring-boot:run
   ```
3. Chạy bộ test:
   ```powershell
   .\mvnw.cmd test
   ```
