# Clinic AI — Đặc tả Kỹ thuật & Nghiệp vụ Dự án (Single Source of Truth)

**Phiên bản:** 4.0 (Trải nghiệm nha khoa, tư vấn đặt lịch và chăm sóc sau khám)

**Cập nhật:** 01/12/2026

**Đề tài:** Xây dựng hệ thống quản lý phòng khám nha khoa Đức Tín, tích hợp AI tóm tắt và phân tích hồ sơ bệnh nhân.
**Đơn vị:** Khoa Công nghệ Số — Trường Đại học Sư phạm Kỹ thuật - ĐHĐN
**Sinh viên thực hiện:** Nguyễn Phúc Thiên (MSV: 22115053122343 — Lớp: 22T3)
**Giảng viên hướng dẫn:** TS. Hoàng Thị Mỹ Lệ
**Thời gian thực hiện:** 30/08/2026 – 20/12/2026

---

## 1. Tổng quan & Mục tiêu Hệ thống
Xây dựng ứng dụng web số hóa quy trình vận hành tại **Phòng khám Nha khoa Đức Tín**, bao gồm: quản lý tài khoản phân quyền, hồ sơ bệnh nhân & người thân, tiền sử bệnh nền, lịch làm việc bác sĩ, đặt lịch khám, tiếp nhận sinh hiệu và khám nha khoa lâm sàng.

Hệ thống tích hợp **Trợ lý AI** thực hiện 3 nhiệm vụ cốt lõi:
1. **Tóm tắt tiền sử bệnh án** qua các đợt điều trị.
2. **Phân tích dữ liệu lâm sàng nha khoa** (sinh hiệu, triệu chứng, tiền sử).
3. **Cảnh báo sớm dấu hiệu bất thường** hỗ trợ bác sĩ ra quyết định chuyên môn.

> **Nguyên tắc cốt lõi:** AI chỉ đóng vai trò hỗ trợ quyết định lâm sàng (Clinical Decision Support), không tự ý chẩn đoán chính thức và không thay thế bác sĩ.

---

## 2. Tác nhân (Actors) & Phạm vi Chức năng

Hệ thống gồm **7 tác nhân** với phân quyền chặt chẽ ở Backend:

1. **Khách / Bệnh nhân (`Bệnh nhân`):**
   - Xem trang chủ giới thiệu phòng khám, bảng giá dịch vụ (`DICHVU`) và chương trình ưu đãi/sự kiện (`SUKIEN`).
   - Đăng ký, đăng nhập, cập nhật thông tin cá nhân (`TAIKHOAN`), đăng xuất.
   - Quản lý danh sách hồ sơ bệnh nhân của bản thân (`LoaiThongTin = 0`) và người thân (`LoaiThongTin = 1`): thêm, sửa, xóa hồ sơ người thân (`THONGTINNGUOITHAN`).
   - Khai báo, chỉnh sửa, xóa tiền sử bệnh / bệnh nền (`TIENSUBENH`) cho từng hồ sơ.
   - Xem lịch làm việc của bác sĩ (`LICHLAMVIEC`), đặt lịch khám (`LICHDAT`, `CHITIETLICHDAT`), cập nhật hoặc hủy lịch đặt.
   - Xem lịch sử các lần khám bệnh tại phòng khám (triệu chứng, sinh hiệu, chẩn đoán, kết luận).
2. **Nhân viên (`Nhân viên`):**
   - Đăng nhập, cập nhật thông tin cá nhân, đăng xuất.
   - Quản lý lịch làm việc của bác sĩ (`LICHLAMVIEC`: tạo ca, cập nhật trạng thái/ghi chú).
   - Quản lý và cập nhật trạng thái lịch đặt của bệnh nhân (`LICHDAT`: Đã đặt, Đã xác nhận, Đang khám, Hoàn thành, Đã hủy).
3. **Y tá (`Y tá`):**
   - Đăng nhập, cập nhật thông tin cá nhân, đăng xuất.
   - Tiếp nhận bệnh nhân theo lịch hẹn, ghi nhận chỉ số sinh hiệu (`NhietDo`, `HuyetApTamThu`, `HuyetApTamTruong`, `NhipTim`, `NhipTho`, `CanNang`, `ChieuCao`) và triệu chứng lâm sàng ban đầu vào bản ghi khám (`HOSOBENHNHAN`).
4. **Bác sĩ (`Bác sĩ`):**
   - Đăng nhập, cập nhật thông tin cá nhân, đăng xuất.
   - Xem hồ sơ bệnh nhân, tiền sử bệnh nền và lịch sử các lần khám trước.
   - Tương tác với Trợ lý AI để xem tóm tắt tiền sử, phân tích lâm sàng và cảnh báo bất thường.
   - Cập nhật `ChuanDoan`, `KetLuan` và `ThoiDiemCapNhat` cho lượt khám hiện tại.
5. **Admin (`Admin`):**
   - Đăng nhập, cập nhật thông tin cá nhân, đăng xuất.
   - Quản lý tài khoản người dùng (`TAIKHOAN`: tạo tài khoản nhân sự, phân vai trò `VaiTro`, khóa/mở khóa `TrangThai`).
6. **Chủ phòng khám (`Chủ phòng khám`):**
   - Đăng nhập, cập nhật thông tin cá nhân, đăng xuất.
   - Cập nhật thông tin phòng khám (`PHONGKHAM`), quản lý danh mục dịch vụ nha khoa (`DICHVU`) và sự kiện/khuyến mãi (`SUKIEN`).
7. **Trợ lý AI (Internal Service):**
   - Tóm tắt tiền sử bệnh án (`TOMTAT`).
   - Phân tích dữ liệu lâm sàng nha khoa (`PHANTICH`).
   - Cảnh báo sớm dấu hiệu bất thường (`CANHBAO`).

---

## 3. Quy trình Nghiệp vụ Tổng quát

```text
[1. Bệnh nhân tạo hồ sơ bản thân/người thân & khai báo bệnh nền]
        │
        ▼
[2. Nhân viên / Chủ PK tạo lịch làm việc bác sĩ (LICHLAMVIEC)]
        │
        ▼
[3. Bệnh nhân đặt lịch khám (LICHDAT + CHITIETLICHDAT) -> Gắn 1 bản ghi HOSOBENHNHAN riêng cho lượt khám]
        │
        ▼
[4. Nhân viên xác nhận lịch -> Y tá đo sinh hiệu & ghi nhận triệu chứng ban đầu]
        │
        ▼
[5. Bác sĩ yêu cầu AI tóm tắt tiền sử, phân tích lâm sàng & cảnh báo (AIKETQUA)]
        │
        ▼
[6. Bác sĩ khám, đưa ra ChuanDoan & KetLuan -> Hoàn tất lượt khám (bảo toàn lịch sử)]
```

---

## 4. Kiến trúc & Công nghệ Hệ thống

```text
frontend (Vite :5173, TypeScript + Tailwind CSS v4)
       │ REST API (JSON + JWT)
       ▼
backend (Express :5000) ── HTTP ── ai-service (FastAPI :8000)
       │                                           │
       ▼                                           ▼
db (PostgreSQL 15 :5432)                      External AI API (cấu hình qua .env)
```

- **Frontend:** React 19, TypeScript 7 cho compiler (`@typescript/native` alias) và TypeScript 6 API cho ESLint (`typescript` alias sang `@typescript/typescript6`), Vite 8, React Router, Axios, Lucide React và **Tailwind CSS v4**. `@tailwindcss/vite` được đăng ký trong `frontend/vite.config.ts`; entry CSS là `frontend/src/index.css` với `@import "tailwindcss";`.
- **Backend:** Node.js, Express 5, `pg`, JWT (`jsonwebtoken`), bcrypt, dotenv và nodemon. Backend xử lý nghiệp vụ, kiểm tra quyền và truy cập PostgreSQL qua `backend/src/config/db.js`.
- **AI Service đã triển khai:** Python 3.11+ / FastAPI, Pydantic v2, httpx, python-dotenv; cổng 8000. Nhận JSON từ Backend, tính rule-based và gọi Gemini/OpenAI-compatible; không có driver DB, không truy cập PostgreSQL. Thiếu cấu hình trả HTTP 503; lỗi provider trả HTTP 502 kèm mã an toàn, không trả nội dung dự phòng.
- **Docker Compose:** Bốn service/container db, backend, frontend, ai-service trong docker-compose.yml; Dockerfile và .dockerignore nằm ở từng thư mục ứng dụng. Node dùng 22-alpine, Python dùng 3.12-slim. Chạy `docker compose up --build -d`. Backend đợi db healthy, kết nối db:5432 và ai-service:8000; frontend chạy Vite 0.0.0.0:5173. Trình duyệt host vẫn gọi localhost:5000/api.
- **Database:** PostgreSQL 15, service db publish 5432, tái sử dụng external volume `38f4822e157da812e7944c92878531210ee60ca166140bb67c891b8b62a63e67` từ datn tại `/var/lib/postgresql/data`. Không copy/reset schema; chỉ thay vỏ container. Không chạy hai PostgreSQL cùng volume, không xóa volume. Có pg_dump/checksum cục bộ trong .local-backups/ (Git ignore). env_file giữ credentials hiện tại; POSTGRES_* fallback không đổi password/role/database đã tồn tại. Không copy secrets vào image hoặc log cấu hình đã resolve.

### 4.1. Clean Code & phân lớp Frontend

- `services/`: các hàm HTTP qua Axios; không gọi API trực tiếp từ Page/Component khi tạo mới hoặc refactor.
- `hooks/`: state, side-effect và nghiệp vụ của tính năng.
- `utils/`: hàm thuần như format ngày lịch, validation và ánh xạ thông báo lỗi.
- `pages/`, `components/`: render JSX và nhận dữ liệu/hành động từ Hook. Dùng `import type` với TypeScript type/interface khi bật `verbatimModuleSyntax`.
- Tailwind CSS v4 utility classes trong JSX; không tạo CSS riêng cho Page/Component. Giữ `index.css` làm entry Tailwind. Hệ màu `sky-600`, `teal-600`, nền `slate-50`, viền `slate-200`, cảnh báo `amber`; sidebar `DashboardLayout` giữ `h-screen sticky top-0`.

### 4.2. MVC với Backend REST API

View nằm ở React; Express dùng luồng `Route -> Middleware -> Controller -> Service/pg -> PostgreSQL`. Routes đăng ký endpoint; Middleware xác thực, kiểm tra quyền; Controller điều phối HTTP và transaction; Services chứa nghiệp vụ dùng chung; `config/db.js` quản lý Pool; Utils chứa hàm thuần và sinh ID.

Workspace hiện **chưa có `backend/src/models/`**; SQL đang nằm trong Controller/Service. Đây là cách phân lớp theo MVC cho REST API tách Frontend, chưa phải MVC đã tách Model đầy đủ. Khi phát triển tiếp, tách nghiệp vụ dùng chung vào Service, giữ SQL parameterized, alias PascalCase và transaction; chỉ bổ sung tầng Model khi có thay đổi mã thực tế và cập nhật tài liệu cùng phiên. Các quy tắc này là chuẩn áp dụng cho thay đổi mới/refactor, không khẳng định toàn bộ mã cũ đã tuân thủ.

### 4.3. Cấu trúc workspace thực tế

Sơ đồ các thư mục nguồn và tệp cấu hình chính bên dưới đồng bộ với README; lược bỏ `.git/`, `node_modules/`, `dist/` và `backend/.env`.

```text
clinic-ai/
├── docker-compose.yml       # db, backend, frontend, ai-service
├── ai-service/               # FastAPI; không kết nối DB
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py           # /health, /analyze
│   │   ├── config.py
│   │   ├── schemas.py
│   │   ├── rules/            # __init__.py, vital_rules.py
│   │   ├── prompts/          # __init__.py, clinical_prompt.py
│   │   └── services/         # __init__.py, llm_service.py
│   ├── tests/                # Cục bộ, Git ignore
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   └── requirements.txt
├── backend/
│   ├── src/
│   │   ├── config/           # db.js: PostgreSQL Pool qua pg
│   │   ├── controllers/      # Controller REST API; hiện còn chứa SQL
│   │   ├── middlewares/     # JWT và quyền sở hữu dữ liệu
│   │   ├── routes/          # Đăng ký endpoint Express
│   │   ├── services/        # Nghiệp vụ dùng chung, tạo hồ sơ bản thân
│   │   ├── utils/           # Sinh ID CHAR(13)
│   │   └── server.js        # Entry point Backend
│   ├── migrations/          # SQL chạy thủ công, không gắn startup
│   ├── scripts/             # Seed DML ca tháng 12/2026 chạy thủ công
│   ├── tests/               # Test cục bộ, được .gitignore bỏ qua
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example         # Mẫu cấu hình Backend có nội dung
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── public/              # Tài nguyên tĩnh
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/           # admin, auth, doctor, home, nurse, owner, patient, staff
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css        # Entry CSS Tailwind v4
│   ├── tests/               # Test cục bộ, được .gitignore bỏ qua
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── README.md            # Tài liệu Frontend
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   ├── tsconfig.node.json
│   └── vite.config.ts
├── .env.example             # Tệp gốc hiện rỗng, chưa dùng để chạy Backend
├── .gitignore
├── AGENTS.md
├── PROJECT_SPEC.md
└── README.md
```

Không có `.ai-workflow/`, `database/` hoặc `docs/` trong workspace. `ai-service/` đã triển khai FastAPI, rule engine và adapter LLM. `.env.example` tại gốc hiện rỗng; mẫu cấu hình Backend có nội dung là `backend/.env.example`. Các thư mục `tests/` giữ cục bộ, được `.gitignore` bỏ qua và không còn trong Git tracking; clone mới không có bộ test. Đây là chính sách lưu trữ, không thay đổi yêu cầu kiểm thử nghiệp vụ.

### 4.4. Khởi tạo môi trường Development

1. Chuẩn bị Node.js **22.14+**, npm và Docker Desktop với Linux containers. Vite đang cài đặt chấp nhận Node.js `^20.19.0 || >=22.12.0`; mốc 22.14+ cũng đáp ứng utility test. Python 3.11+ cần cho AI Service (môi trường kiểm thử 3.13).
2. Với Compose 2.24+, chạy `docker compose up --build -d` từ gốc. Kiểm tra `docker compose ps` và `docker exec db pg_isready -U postgres -d clinic_duc_tin`. Volume external phải có sẵn; máy khác cần phục hồi volume/schema từ backup trước, không tự khởi tạo volume rỗng thay thế dữ liệu hiện tại. Hướng dẫn tại [README](./README.md#chạy-bằng-docker-compose).
3. Container mới chỉ tạo database rỗng, không tự tạo 11 bảng. Repo chưa có SQL bootstrap/seed đầy đủ; có migration thủ công riêng cho nội dung AI. Với môi trường mới, nhập schema/dump theo mục 5; ba cột ảnh và `ThoiDiemCapNhat` của 5 bảng TAIKHOAN/SUKIEN/DICHVU/LICHLAMVIEC/LICHDAT phải có sẵn. Backend khởi động bằng app.listen trực tiếp, không chạy ALTER TABLE, CREATE FUNCTION/TRIGGER hoặc sửa schema trong request. TIENSUBENH.IdChiTietLD phải nullable theo đặc tả; đã bỏ fallback tự DROP NOT NULL. Integration test clone schema hiện có và không gọi DDL từ mã ứng dụng.
4. Nếu chưa có backend/.env, sao chép backend/.env.example rồi điền credentials và JWT_SECRET. Không ghi đè .env hiện có. Compose dùng env_file.required=false nhưng nghiệp vụ vẫn cần credentials đúng; ghi đè PORT=5000, DB_HOST=db, DB_PORT=5432 và AI_SERVICE_URL=http://ai-service:8000. Host dùng DB_HOST=localhost. Không sửa schema hoặc logic nghiệp vụ để container hóa.
5. Tại `backend/`, chạy `npm ci` rồi `npm run dev` (Express `http://localhost:5000`). Tại terminal khác trong `frontend/`, chạy `npm ci` rồi `npm run dev` (Vite thường `http://localhost:5173`). Axios hiện dùng `http://localhost:5000/api`.
6. Trong `ai-service/`: `python -m venv .venv`, `.\.venv\Scripts\python.exe -m pip install -r requirements.txt`; nếu chưa có .env thì sao chép `.env.example`. Chạy `.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000`. Trên Linux/macOS dùng `.venv/bin/python`. Backend cần AI_SERVICE_URL (mặc định http://localhost:8000) và AI_SERVICE_TIMEOUT_MS (25000). Không ghi đè .env hiện có; trên PowerShell chặn npm.ps1 dùng npm.cmd.

---

## 5. Mô hình Cơ sở dữ liệu (PostgreSQL — Chuẩn `CHAR(13)`)

### 5.1 Quy ước Sinh mã ID (`CHAR(13)`)
Toàn bộ khóa chính (`PK`) và khóa ngoại (`FK`) tham chiếu ID đều dùng kiểu **`CHAR(13)`**, sinh tập trung qua `backend/src/utils/idGenerator.js`:
- `TK...`: `TAIKHOAN`
- `PK...`: `PHONGKHAM`
- `SK...`: `SUKIEN`
- `DV...`: `DICHVU`
- `LLV...`: `LICHLAMVIEC`
- `LD...`: `LICHDAT`
- `HS...`: `HOSOBENHNHAN`
- `NT...`: `THONGTINNGUOITHAN`
- `CT...`: `CHITIETLICHDAT`
- `TS...`: `TIENSUBENH`
- `AI...`: `AIKETQUA`

### 5.2 Quy tắc Dữ liệu Quan trọng (Bắt buộc tuân thủ)
1. **Không dùng bảng `BENHNHAN` riêng:** Thông tin bệnh nhân được quản lý qua `HOSOBENHNHAN` kết hợp `TAIKHOAN` (khi `LoaiThongTin = 0` — chủ tài khoản) hoặc `THONGTINNGUOITHAN` (khi `LoaiThongTin = 1` — người thân).
2. **Bảo toàn lịch sử khám (Không ghi đè dữ liệu cũ):**
   - Mỗi lượt khám (`CHITIETLICHDAT`) phải liên kết với **một bản ghi `HOSOBENHNHAN` riêng biệt**.
   - Khi bệnh nhân đặt lịch khám mới bằng một hồ sơ đã từng đặt lịch hoặc đã có `ChuanDoan`/`KetLuan`, Backend **bắt buộc tự động tạo một bản ghi `HOSOBENHNHAN` mới** (và nhân bản `THONGTINNGUOITHAN` tương ứng nếu `LoaiThongTin = 1`) để gắn vào `CHITIETLICHDAT` mới.
   - Khi hiển thị danh sách hồ sơ ở Frontend, gom nhóm theo từng cá nhân (`SELF` hoặc `HoTen + MoiQuanHe`) để không bị trùng thẻ hồ sơ, đồng thời gom toàn bộ lịch sử khám và tiền sử bệnh của cùng một người.
3. **Tiền sử bệnh độc lập với lượt khám:** `TIENSUBENH.IdChiTietLD` cho phép `NULL` để bệnh nhân có thể tự khai báo bệnh nền trước khi đặt lịch.

### 5.3 Chi tiết 11 Bảng Cơ sở dữ liệu

| Bảng | Cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| **TAIKHOAN** | `IdTaiKhoan` | `CHAR(13)` | `PK, NOT NULL` | Mã tài khoản (`TK...`) |
| | `TenTaiKhoan` | `VARCHAR(100)` | `UNIQUE, NOT NULL` | Tên đăng nhập |
| | `MatKhau` | `VARCHAR(255)` | `NOT NULL` | Mật khẩu đã mã hóa (bcrypt) |
| | `HoTen` | `VARCHAR(255)` | `NOT NULL` | Họ và tên |
| | `CCCD` | `CHAR(12)` | `UNIQUE, NOT NULL` | Số căn cước công dân |
| | `NgaySinh` | `TIMESTAMP` | `NULL` | Ngày sinh |
| | `GioiTinh` | `VARCHAR(20)` | `NULL` | Giới tính |
| | `Email` | `VARCHAR(100)` | `UNIQUE, NULL` | Email |
| | `SoDienThoai` | `CHAR(10)` | `UNIQUE, NOT NULL` | Số điện thoại |
| | `DiaChi` | `VARCHAR(255)` | `NULL` | Địa chỉ |
| | `TrangThai` | `VARCHAR(50)` | `NOT NULL` | Trạng thái (`Hoạt động`, `Khóa`) |
| | `VaiTro` | `VARCHAR(100)` | `NOT NULL` | `Bệnh nhân`, `Nhân viên`, `Y tá`, `Bác sĩ`, `Admin`, `Chủ phòng khám` |
| | `AnhDaiDien` | `VARCHAR(500)` | `NULL` | URL ảnh đại diện http/https; null khi chưa có/xóa ảnh |
| | `ThoiDiemCapNhat` | `TIMESTAMP` | `NULL`, default giờ Việt Nam hiện tại | SQL INSERT/UPDATE ghi khi tạo/cập nhật tài khoản để thông báo Admin có thời gian thực |
| **PHONGKHAM** | `IdPhongKham` | `CHAR(13)` | `PK, NOT NULL` | Mã phòng khám (`PK...`) |
| | `ChuPhongKham` | `CHAR(13)` | `FK -> TAIKHOAN, NOT NULL` | Mã tài khoản chủ phòng khám |
| | `TenPhongKham` | `VARCHAR(255)` | `NOT NULL` | Tên phòng khám |
| | `DiaChi` | `VARCHAR(255)` | `NOT NULL` | Địa chỉ phòng khám |
| | `SoDienThoai` | `CHAR(10)` | `NOT NULL` | Số điện thoại liên hệ |
| | `Email` | `VARCHAR(100)` | `NOT NULL` | Email phòng khám |
| | `GioiThieu` | `VARCHAR(255)` | `NULL` | Giới thiệu ngắn |
| | `GioMoCua` | `TIME` | `NULL` | Giờ mở cửa |
| | `GioDongCua` | `TIME` | `NULL` | Giờ đóng cửa |
| **SUKIEN** | `IdSuKien` | `CHAR(13)` | `PK, NOT NULL` | Mã sự kiện (`SK...`) |
| | `IdPhongKham` | `CHAR(13)` | `FK -> PHONGKHAM, NOT NULL` | Mã phòng khám |
| | `TieuDe` | `VARCHAR(255)` | `NOT NULL` | Tiêu đề sự kiện / ưu đãi |
| | `NoiDung` | `TEXT` | `NOT NULL` | Nội dung chi tiết |
| | `TrangThai` | `VARCHAR(50)` | `NOT NULL` | `Hiển thị`, `Ẩn` |
| | `ThoiGianBatDau` | `TIMESTAMP` | `NULL` | Ngày giờ bắt đầu áp dụng (khớp PostgreSQL hiện tại) |
| | `ThoiGianKetThuc` | `TIMESTAMP` | `NULL` | Ngày giờ kết thúc áp dụng (khớp PostgreSQL hiện tại) |
| | `HinhAnh` | `VARCHAR(500)` | `NULL` | URL ảnh sự kiện http/https |
| | `ThoiDiemCapNhat` | `TIMESTAMP` | `NULL`, default giờ Việt Nam hiện tại | Controller tự gán trong SQL INSERT/UPDATE sự kiện |
| **DICHVU** | `IdDichVu` | `CHAR(13)` | `PK, NOT NULL` | Mã dịch vụ (`DV...`) |
| | `IdPhongKham` | `CHAR(13)` | `FK -> PHONGKHAM, NOT NULL` | Mã phòng khám |
| | `TenDichVu` | `VARCHAR(255)` | `NOT NULL` | Tên dịch vụ nha khoa |
| | `MoTa` | `VARCHAR(255)` | `NULL` | Mô tả dịch vụ |
| | `Gia` | `DECIMAL(18,2)` | `NOT NULL` | Đơn giá dịch vụ (VNĐ) |
| | `TrangThai` | `VARCHAR(50)` | `NOT NULL` | `Hiển thị`, `Hoạt động`, `Ngừng cung cấp` |
| | `HinhAnh` | `VARCHAR(500)` | `NULL` | URL ảnh dịch vụ http/https |
| | `ThoiDiemCapNhat` | `TIMESTAMP` | `NULL`, default giờ Việt Nam hiện tại | Controller tự gán trong SQL INSERT/UPDATE dịch vụ |
| **LICHLAMVIEC** | `IdLichLamViec` | `CHAR(13)` | `PK, NOT NULL` | Mã ca làm việc (`LLV...`) |
| | `IdBacSi` | `CHAR(13)` | `FK -> TAIKHOAN, NOT NULL` | Mã bác sĩ phụ trách |
| | `IdPhongKham` | `CHAR(13)` | `FK -> PHONGKHAM, NOT NULL` | Mã phòng khám |
| | `NgayLamViec` | `DATE` | `NOT NULL` | Ngày làm việc |
| | `GioBatDau` | `TIME` | `NOT NULL` | Giờ bắt đầu ca |
| | `GioKetThuc` | `TIME` | `NOT NULL` | Giờ kết thúc ca |
| | `TrangThai` | `VARCHAR(30)` | `NOT NULL` | `Hoạt động`, `Tạm ngưng` |
| | `GhiChu` | `VARCHAR(255)` | `NULL` | Ghi chú ca khám |
| | `NguoiCapNhat` | `CHAR(13)` | `FK -> TAIKHOAN, NOT NULL` | Người tạo/cập nhật lịch |
| | `ThoiDiemCapNhat` | `TIMESTAMP` | `NULL`, default giờ Việt Nam hiện tại | Controller tự gán trong SQL INSERT/UPDATE ca làm việc |
| **LICHDAT** | `IdLichDat` | `CHAR(13)` | `PK, NOT NULL` | Mã lịch đặt (`LD...`) |
| | `IdTaiKhoan` | `CHAR(13)` | `FK -> TAIKHOAN, NOT NULL` | Tài khoản đặt lịch |
| | `TrangThai` | `VARCHAR(30)` | `NOT NULL` | `Đã đặt`, `Đã xác nhận`, `Đang khám`, `Hoàn thành`, `Đã hủy` |
| | `ThoiDiemCapNhat` | `TIMESTAMP` | `NULL`, default giờ Việt Nam hiện tại | Controller tự gán trong SQL INSERT/UPDATE lịch đặt; đổi chi tiết lịch cũng chạm cột này |
| **HOSOBENHNHAN** | `IdHoSoBenhNhan` | `CHAR(13)` | `PK, NOT NULL` | Mã phiếu hồ sơ / lượt khám (`HS...`) |
| | `IdTaiKhoan` | `CHAR(13)` | `FK -> TAIKHOAN, NOT NULL` | Chủ tài khoản quản lý |
| | `LoaiThongTin` | `SMALLINT` | `CHECK (0 hoặc 1)` | `0`: Chủ tài khoản, `1`: Người thân |
| | `NhietDo` | `NUMERIC(4,1)` | `NULL` | Nhiệt độ (°C) |
| | `HuyetApTamThu` | `SMALLINT` | `NULL` | Huyết áp tâm thu (mmHg) |
| | `HuyetApTamTruong` | `SMALLINT` | `NULL` | Huyết áp tâm trương (mmHg) |
| | `NhipTim` | `SMALLINT` | `NULL` | Nhịp tim (lần/phút) |
| | `NhipTho` | `SMALLINT` | `NULL` | Nhịp thở (lần/phút) |
| | `CanNang` | `NUMERIC(5,2)` | `NULL` | Cân nặng (kg) |
| | `ChieuCao` | `NUMERIC(5,2)` | `NULL` | Chiều cao (cm) |
| | `TrieuChung` | `VARCHAR(255)` | `NULL` | Triệu chứng lâm sàng |
| | `ThoiDiemKhoiPhat` | `TIMESTAMP` | `NULL` | Thời điểm khởi phát triệu chứng |
| | `MucDo` | `VARCHAR(50)` | `NULL` | Mức độ triệu chứng (`Nhẹ`, `Trung bình`, `Nặng`) |
| | `GhiChu` | `VARCHAR(255)` | `NULL` | Ghi chú lâm sàng |
| | `ChuanDoan` | `VARCHAR(255)` | `NULL` | Chẩn đoán của bác sĩ |
| | `KetLuan` | `VARCHAR(255)` | `NULL` | Kết luận & hướng điều trị |
| | `ThoiDiemCapNhat` | `TIMESTAMP` | `NULL` | Thời điểm cập nhật sinh hiệu hoặc chẩn đoán của lượt khám, theo giờ Việt Nam |
| | `NguoiDoSinhHieu` | `CHAR(13)` | `FK -> TAIKHOAN, NULL, ON DELETE SET NULL` | Tài khoản ghi nhận sinh hiệu; lấy từ JWT khi lưu sinh hiệu/triệu chứng, giữ nguyên khi bác sĩ kết luận |
| **THONGTINNGUOITHAN** | `IdThongTinNguoiThan` | `CHAR(13)` | `PK, NOT NULL` | Mã thông tin người thân (`NT...`) |
| | `IdHoSoBenhNhan` | `CHAR(13)` | `FK -> HOSOBENHNHAN, NOT NULL` | Hồ sơ bệnh nhân tương ứng |
| | `MoiQuanHe` | `VARCHAR(100)` | `NOT NULL` | `Cha`, `Mẹ`, `Con`, `Vợ/Chồng`, `Người thân` |
| | `HoTen` | `VARCHAR(255)` | `NULL` | Họ tên người thân |
| | `CCCD` | `CHAR(12)` | `NULL` | CCCD người thân |
| | `NgaySinh` | `TIMESTAMP` | `NULL` | Ngày sinh người thân |
| | `GioiTinh` | `VARCHAR(20)` | `NULL` | Giới tính người thân |
| | `SoDienThoai` | `CHAR(10)` | `NULL` | Số điện thoại người thân |
| | `DiaChi` | `VARCHAR(255)` | `NULL` | Địa chỉ người thân |
| **CHITIETLICHDAT** | `IdChiTietLD` | `CHAR(13)` | `PK, NOT NULL` | Mã chi tiết lượt khám (`CT...`) |
| | `IdHoSoBenhNhan` | `CHAR(13)` | `FK -> HOSOBENHNHAN, NOT NULL` | Phiếu hồ sơ khám riêng của lượt này |
| | `IdLichLamViec` | `CHAR(13)` | `FK -> LICHLAMVIEC, NOT NULL` | Ca làm việc bác sĩ |
| | `IdLichDat` | `CHAR(13)` | `FK -> LICHDAT, NOT NULL` | Lịch đặt tổng |
| | `LiDoKham` | `VARCHAR(255)` | `NULL` | Lý do khám |
| | `GhiChu` | `VARCHAR(255)` | `NULL` | Ghi chú đặt lịch |
| **TIENSUBENH** | `IdTienSuBenh` | `CHAR(13)` | `PK, NOT NULL` | Mã tiền sử bệnh (`TS...`) |
| | `IdHoSoBenhNhan` | `CHAR(13)` | `FK -> HOSOBENHNHAN, NOT NULL` | Hồ sơ bệnh nhân |
| | `IdChiTietLD` | `CHAR(13)` | `FK -> CHITIETLICHDAT, NULL` | Lượt khám phát hiện (Null nếu tự khai báo) |
| | `NguoiGhiNhan` | `CHAR(13)` | `FK -> TAIKHOAN, NOT NULL` | Tài khoản ghi nhận |
| | `TenBenh` | `VARCHAR(100)` | `NOT NULL` | Tên bệnh nền / dị ứng |
| | `MoTa` | `VARCHAR(255)` | `NULL` | Mô tả chi tiết |
| | `ThoiDiemMac` | `TIMESTAMP` | `NULL` | Thời điểm phát hiện/mắc bệnh |
| | `TrangThai` | `VARCHAR(50)` | `NULL` | `Đang điều trị`, `Ổn định`, `Đã khỏi` |
| **AIKETQUA** | `IdAIKetQua` | `CHAR(13)` | `PK, NOT NULL` | Mã kết quả AI (`AI...`) |
| | `IdChiTietLD` | `CHAR(13)` | `FK -> CHITIETLICHDAT, NOT NULL` | Lượt khám được phân tích |
| | `LoaiKetQua` | `VARCHAR(30)` | `NOT NULL` | `TOMTAT`, `PHANTICH`, `CANHBAO` |
| | `NoiDung` | `TEXT` | `NOT NULL` | Nội dung kết quả do AI tạo |
| | `ThoiDiemTao` | `TIMESTAMP` | `NOT NULL` | Thời điểm tạo kết quả |

---

## 6. Danh sách REST API Endpoints (Backend Port `5000`)

Các endpoint bên dưới, bao gồm `POST /api/ai/analyze`, đã được đăng ký trong mã nguồn. Phân tích AI đi qua Backend kiểm tra quyền, FastAPI xử lý và lưu 3 kết quả tham khảo vào AIKETQUA.

- **Auth (`/api/auth`):** `POST /register`, `POST /login`
  - Đăng ký công khai luôn tạo vai trò `Bệnh nhân`, bỏ qua `VaiTro` do client gửi. Tài khoản và hồ sơ bản thân (`LoaiThongTin = 0`) được tạo trong cùng transaction.
  - Đăng nhập chặn tài khoản không ở trạng thái `Hoạt động` (`403`). Bệnh nhân cũ chưa có hồ sơ bản thân được tự tạo hồ sơ trước khi nhận token; khóa dòng tài khoản tránh tạo trùng khi đăng nhập đồng thời.
  - `verifyToken` đọc lại vai trò/trạng thái từ DB sau khi kiểm tra JWT để thao tác khóa/đổi vai trò có hiệu lực với token đã cấp. Tài khoản bị khóa/không tồn tại trả `403`; DB không khả dụng khi xác thực trả `503`.
- **Profile (`/api/profile`):** `GET /`, `PUT /` (đường dẫn hiện tại; tài khoản lấy từ JWT, không có tham số `:idTaiKhoan`)
  - Trả PascalCase, ngày sinh `YYYY-MM-DD`, đọc/lưu `AnhDaiDien`. Bỏ qua trường ảnh khi không gửi, gửi `null`/chuỗi rỗng để xóa. Xóa avatar khóa dòng tài khoản trong transaction, xóa file Cloudinary thuộc thư mục của tài khoản trước khi cập nhật DB về NULL. Không được chọn URL Cloudinary của thư mục tài khoản khác. Đổi sang ảnh khác giữ ảnh cũ trong thư viện.
  - Profile không có card nhập ảnh riêng hoặc ô dán URL. Chỉ avatar đầu trang với lớp phủ Camera khi hover/focus, aria-label `Chỉnh sửa ảnh đại diện`, mở `AvatarManagerModal`; đã bỏ nút Pencil trùng chức năng cạnh vai trò. Logic ở Hooks, API ở Services, hình học cắt ảnh/Canvas ở `utils/avatarCrop.ts`.
  - Modal có thư viện avatar của tài khoản, chọn ảnh cũ làm avatar, xóa avatar/xóa ảnh thư viện với xác nhận. Chọn file mới chỉ tạo object URL xem trước; bước Crop có khung tròn 256px, pan bằng chuột/chạm/phím mũi tên và zoom 1–3. `Xác nhận & Lưu` mới xuất PNG vuông 512×512 bằng Canvas, upload một lần rồi PUT profile. Có khóa chống bấm lặp và giữ URL đã upload để thử lại lưu DB mà không upload trùng. Object URL được thu hồi khi hủy/đóng.
  - Sau khi đổi/xóa thành công, cập nhật user trong `sessionStorage` và phát `auth-user-updated`. `useCurrentUser` giúp Header/Sidebar cập nhật ngay, có ảnh tròn cạnh tên/vai trò và fallback icon khi chưa có ảnh/ảnh lỗi.
- **Patients (`/api/patients`):**
  - Tất cả endpoint yêu cầu Bearer JWT hợp lệ (`401` nếu thiếu/sai/hết hạn). Chỉ được truy cập hồ sơ, người thân, tiền sử và lịch sử khám thuộc `IdTaiKhoan` trong token; truy cập chéo tài khoản trả `403`, dữ liệu không tồn tại trả `404`.
  - `GET /profiles` mặc định lấy tài khoản trong token; tham số `idTaiKhoan` cũ chỉ được dùng khi trùng tài khoản đó. `POST /profiles` lấy chủ hồ sơ từ token; loại `0` trả hồ sơ bản thân sẵn có hoặc tạo mới, loại `1` yêu cầu họ tên/quan hệ người thân.
  - `POST /histories` lấy `NguoiGhiNhan` từ token; nếu có `IdChiTietLD`, lượt khám phải thuộc đúng hồ sơ và tài khoản hiện tại.
  - `GET /profiles?idTaiKhoan=...`, `POST /profiles`, `DELETE /profiles/:idHoSo`
  - `GET /relatives?idHoSoBenhNhan=...`, `PUT /relatives`
  - `GET /histories?idHoSoBenhNhan=...`, `POST /histories`, `PUT /histories/:idTienSu`, `DELETE /histories/:idTienSu`
  - `GET /exam-histories?idHoSoBenhNhan=...` (Lịch sử khám lâm sàng qua các đợt)
- **Schedules (`/api/schedules`):** `GET /` public; `GET /resources`, `POST /`, `PUT /:id` yêu cầu JWT và vai trò `Nhân viên`, `Admin` hoặc `Chủ phòng khám`.
  - `GET /resources` trả `{ doctors, clinics }`: bác sĩ đang `Hoạt động` và danh sách phòng khám, với alias PascalCase.
  - Tạo/sửa ca lấy `NguoiCapNhat` từ JWT, kiểm tra bác sĩ đúng vai trò, phòng khám tồn tại, ngày hợp lệ và `GioBatDau < GioKetThuc`. `TrangThai` chỉ là `Hoạt động`/`Tạm ngưng`. Ca hoạt động trùng khung giờ với ca hoạt động khác của cùng bác sĩ trong ngày trả `409`; hai ca tiếp giáp được phép. Khóa transaction để chống tạo ca trùng đồng thời.
  - Ca có lịch đặt chưa hủy chỉ được sửa `TrangThai`/`GhiChu`; đổi bác sĩ, phòng khám, ngày hoặc giờ trả `409`. Các bản ghi tạo mới dùng `generateId('LLV')`; ca không tồn tại khi sửa trả `404`.
  - `NgayLamViec` trong kết quả `GET /api/schedules` và `GET /api/appointments` là chuỗi ngày `YYYY-MM-DD`, không kèm múi giờ. Frontend giữ nguyên ngày lịch khi chọn/lọc/hiển thị, không chuyển ngày này qua UTC/Local.
- **Appointments (`/api/appointments`):** `GET /`, `GET /all`, `POST /`, `PUT /:id`, `PUT /:id/cancel`, `GET /manage`, `PUT /:id/status`
  - GET manage bổ sung ThoiDiemDat (chuỗi giờ Việt Nam YYYY-MM-DDTHH:mm:ss.ffffff hoặc null), ưu tiên Đã đặt rồi thời điểm giảm dần, IdChiTietLD giảm dần; Frontend dùng cùng thứ tự, không sắp theo ngày hẹn. Nguồn COALESCE là LICHDAT.ThoiDiemDat, LICHDAT.ThoiDiemCapNhat, CHITIETLICHDAT.ThoiDiemCapNhat. Hai cột tùy chọn chưa có trong schema cục bộ được đọc qua to_jsonb, không DDL. Vì chỉ có timestamp cập nhật ở DB hiện tại, thứ tự có thể thay đổi khi lịch được cập nhật; không khẳng định đây là thời điểm tạo gốc bất biến. Null ở cuối, ID giảm dần làm tiêu chí phụ.
  - Tab Quản lý ca làm việc dùng select Bác sĩ ngay cùng hàng ô tìm mã ca/ghi chú, mặc định Tất cả bác sĩ; hợp nhất bác sĩ hoạt động và bác sĩ đã có ca. Chọn một bác sĩ kết hợp AND với ngày/từ khóa; không còn mảng chọn nhiều, checkbox hoặc khối lọc tách rời. Thông báo ca làm việc xóa lựa chọn đang che mục tiêu. Phân trang duyệt lịch vẫn 10 mục/trang.
  - POST/PUT /api/schedules từ chối 400 nếu ngày/giờ bắt đầu không sau thời điểm hiện tại theo Asia/Ho_Chi_Minh, kể cả sửa ca cũ. Thông báo: Không thể tạo hoặc chuyển ca làm việc sang ngày/giờ trong quá khứ. GET vẫn xem/lọc ca lịch sử. Form ngày tạo/sửa có min=hôm nay, Hook kiểm tra trước gửi và Toast cảnh báo, kể cả invalid input bị trình duyệt chặn submit. Giữ kiểm tra ngày thực, giờ bắt đầu trước giờ kết thúc, bác sĩ/phòng khám và chống trùng ca Hoạt động (409); ca tương lai có lịch chưa hủy vẫn khóa đổi ngày/giờ/bác sĩ/phòng khám (409).
  - Bộ dữ liệu QA cục bộ ngày 01/12/2026 bổ sung 4 tài khoản Bệnh nhân giả lập, 51 ca và 26 lượt: 6 Hoàn thành (bốn lượt cùng một người với sinh hiệu biến thiên), 12 Đã đặt (hai cận giờ, tám tương lai, hai quá hạn), 3 Đã xác nhận chưa đo, 3 Đang khám đã đo và 2 Đã hủy. Có hồ sơ bản thân/người thân đã khám/người thân trống cùng một tài khoản, bệnh nền huyết áp/đái tháo đường/dị ứng Lidocaine, một kết luận legacy R1 và sáu bản ghi AI cho hai lượt. Nội dung AI ghi rõ GIẢ LẬP QA, không do LLM tạo. Ca phủ 17/11–15/12 cho toàn bộ bác sĩ hoạt động, có hai ca Tạm ngưng chưa đặt. Hai lịch cận giờ 23:00/23:30 ngày 01/12 là ca QA ngoài giờ (DB lúc nạp 22:xx), không phải giờ hoạt động thực tế và sẽ tự trở thành quá hạn theo đồng hồ. Tài khoản thứ tư không có dữ liệu phụ thuộc để kiểm thử xóa; DB có đủ sáu vai trò, trên 12 tài khoản và tài khoản khóa. Checksum bản ghi cũ của cả 11 bảng giữ nguyên; chỉ INSERT trong transaction, không DDL. Báo cáo ID/thông tin truy cập QA chỉ lưu cục bộ trong .local-backups/ bị Git ignore; script tạm được xóa sau khi hoàn tất.
  - Bước 2 khởi tạo selectedDate=getVietnamToday(); Xóa bộ lọc cũng về hôm nay. Danh sách khung giờ chỉ có ca của đúng ngày đang chọn, kể cả khi ngày đó không có ca phù hợp; không tự chuyển sang ngày khác hoặc hiển thị cả tháng. Khi trống, hiển thị ngày đang xem và nút Chuyển tới ngày có ca trống gần nhất nếu có availableDates; thao tác này đồng bộ Calendar/dải ngày nhanh.
  - Calendar Bước 2 rộng tối đa 260px, nền slate-50/60, padding 3, ô ngày 28×28px và chữ 11px. Lưới desktop 260px + phần còn lại; ba bộ lọc Tìm tên bác sĩ / Bác sĩ có ca trống / Dịch vụ khám nằm cùng hàng từ sm. Dịch vụ dùng select native với option Tất cả dịch vụ và danh mục đang hiển thị, không dùng datalist; giữ handler lọc GhiChu và tự điền lý do an toàn.
  - `backend/scripts/seed_month_schedules.sql` là seed DML thủ công riêng cho LICHLAMVIEC, không phải bootstrap toàn DB và không chạy trong startup/request. Sinh tối đa 124 ca từ 01–31/12/2026 ở 08:00, 09:30, 14:00, 16:00 (mỗi ca 30 phút), xoay vòng bác sĩ Hoạt động, phòng khám đầu tiên và tên dịch vụ Hiển thị/Hoạt động của phòng khám. Không có dịch vụ thì ghi Khám tổng quát; thiếu bác sĩ/phòng khám thì không chèn. NguoiCapNhat là ChuPhongKham, timestamp NOW theo giờ Việt Nam. Script chỉ INSERT ... ON CONFLICT (IdLichLamViec) DO NOTHING, bỏ ca trùng giờ đang hoạt động và không sửa dữ liệu cũ. ID seed xác định LLV2612DD000N đúng 13 ký tự theo yêu cầu kiểm thử; API vẫn sinh ID qua generateId. Hướng dẫn thực thi trong README.
  - Khu vực `Lịch Hẹn Đã Đặt` của Bệnh nhân có tab và số lượng trên toàn tài khoản: all, pending, overdue (Quá hạn), confirmed, inProgress, completed, cancelled. Pending chỉ gồm Đã đặt/Chờ duyệt còn ít nhất 6 giờ; overdue gồm các lịch chờ còn dưới 6 giờ (kể cả quá giờ khám) và Đã xác nhận đã qua giờ bắt đầu. Confirmed không đếm lại lịch đã overdue. Đây là trạng thái hiển thị, không ghi trạng thái Quá hạn vào DB.
  - CANCELLATION_CUTOFF_MS = 6 × 60 × 60 × 1000. Hook cập nhật đồng hồ mỗi giây và kiểm tra lại Date.now trước thao tác hủy/đổi; đúng mốc 6 giờ vẫn cho phép. Lịch chờ dưới 6 giờ có badge amber Quá hạn, ẩn Hủy lịch và Đổi lịch khi hết hạn; Đã xác nhận còn ít nhất 6 giờ vẫn có Hủy lịch, luôn có câu: `Không thể hủy lịch cận giờ khám. Vui lòng hủy trước giờ khám ít nhất 6 tiếng hoặc liên hệ phòng khám để được hỗ trợ.` Backend vẫn là nơi kiểm tra quyền/trạng thái/thời hạn quyết định.
  - Bước 2 tải thêm GET /api/clinic/services song song với ca khám, lịch hẹn, hồ sơ và danh sách ca kín. Lịch tháng + tối đa 10 nút ngày nhanh chỉ dùng ca Hoạt động, chưa bắt đầu và chưa kín chỗ, giữ chuỗi YYYY-MM-DD theo giờ Việt Nam. Lọc tên bác sĩ không phân biệt dấu/hoa thường, chọn nhanh bác sĩ đồng bộ doctorId query; select dịch vụ lọc GhiChu theo tên đã chuẩn hóa. Không giả định quan hệ dịch vụ–ca vì schema chưa có FK tương ứng. Không có ca khớp dịch vụ thì hướng dẫn ca tổng quát/liên hệ và cho xóa lọc dịch vụ. Dịch vụ cụ thể chỉ tự điền `Đăng ký dịch vụ: <TenDichVu>` khi lý do trống hoặc vẫn là lý do đã tự điền, giữ lý do riêng. Xóa bộ lọc đưa về ca trống của hôm nay; chọn ngày/đổi bộ lọc không cho đặt ca đã bị ẩn.
  - Tất cả endpoint yêu cầu JWT. Các endpoint Bệnh nhân giới hạn quyền sở hữu theo tài khoản trong token; không nhận tài khoản khác từ request. `GET /all` chỉ trả các `IdLichLamViec` đã kín chỗ, không trả ID lịch đặt, tài khoản hoặc hồ sơ của người khác.
  - `GET /manage` và `PUT /:id/status` yêu cầu vai trò `Nhân viên`, `Admin`, `Chủ phòng khám`, đặt trước Middleware `scopeAccount` để được quản lý lịch toàn phòng khám. `GET /manage` nhận tùy chọn `date=YYYY-MM-DD`, `status`, trả đủ thông tin lượt khám, bệnh nhân/người thân, người đặt, lịch/giờ/bác sĩ/phòng khám, lý do/ghi chú/trạng thái theo PascalCase.
  - Tab duyệt lịch của Nhân viên mặc định không lọc ngày, có nhãn Ngày khám và nút Hôm nay/Tất cả ngày. API và Frontend ưu tiên Đã đặt, sau đó thời điểm đặt dự phòng giảm dần và IdChiTietLD giảm dần, độc lập với ngày hẹn khám.
  - Trang Nhân viên mang tiêu đề `Quản lý lịch đặt & Ca làm việc`, đồng bộ Header/Sidebar. Xác nhận/hủy dùng icon Check tông teal và X tông đỏ, có title/aria-label. Tab ca làm việc có ngày chọn riêng (mặc định hôm nay), hàng thẻ ngày từ danh sách ca + hôm nay + ngày đang chọn, input chọn ngày tùy ý và nút Plus; tạo ca tự điền ngày đang chọn. Ca của ngày chọn được sắp theo giờ, hiển thị lưới 1/2/3 cột với giờ, bác sĩ, phòng khám, badge trạng thái, ghi chú và Pencil sửa ca. Lọc ngày lịch đặt không ảnh hưởng ngày ca làm việc.
  - `PUT /:id/status` dùng `IdChiTietLD`, body `{ TrangThai }`. Chỉ cho `Đã đặt -> Đã xác nhận/Đã hủy` và `Đã xác nhận -> Đã hủy`. Trạng thái đã xử lý, đang khám, hoàn thành hoặc đã hủy trả `409`; mã không tồn tại trả `404`. Khóa lượt khám/lịch đặt trong transaction để tránh chuyển trạng thái đồng thời.
  - API trạng thái chuẩn hóa khoảng trắng quanh mã CT + 11 ký tự chữ/số, sai định dạng trả 400 trước khi mở transaction. SQL khóa c/d, UPDATE có điều kiện theo trạng thái đã khóa và cập nhật ThoiDiemCapNhat theo giờ Việt Nam. Không ghi đè lượt đã xử lý; xung đột đồng thời/deadlock trả 409 với hướng dẫn tải lại. GET manage giữ đủ alias PascalCase, ngày YYYY-MM-DD và ưu tiên Đã đặt. Luồng Nhân viên không áp dụng giới hạn hủy 6 giờ của Bệnh nhân.
  - Tab Duyệt lịch của Nhân viên tải tập lịch quản lý rồi tìm kiếm/lọc ngày/trạng thái phía Frontend, pill trạng thái có số lượng trước khi áp dụng trạng thái (vẫn theo ngày/từ khóa). Có Hôm nay/Tất cả ngày cạnh ô ngày. usePagination hiển thị 10 mục/trang, reset trang 1 khi đổi ngày/trạng thái/tìm kiếm và tự kẹp trang sau cập nhật. Thông báo mở đúng trang chứa lịch. Hook chặn thao tác trạng thái trùng, giữ saving suốt cập nhật/tải lại và dùng requestId chống response cũ ghi đè; Axios phát notifications-updated sau PUT thành công. Lỗi đọc cả error/message của Backend và hiển thị tiếng Việt.
  - `POST /`: hồ sơ phải thuộc người đăng nhập; ca khám phải tồn tại, `Hoạt động`, chưa bắt đầu và chưa kín chỗ. Khóa dòng ca khám trong transaction trước khi kiểm tra chỗ trống để ngăn đặt trùng đồng thời. Ca quá hạn/tạm ngưng trả `400`; ca kín chỗ trả `409`.
  - `PUT /:id`: `id` là `IdChiTietLD`; cho phép cập nhật `IdLichLamViec`, `LiDoKham`, `GhiChu` khi trạng thái `Đã đặt` hoặc `Chờ duyệt` và lịch cũ còn ít nhất 6 tiếng. Ca mới cũng phải còn ít nhất 6 tiếng, đang hoạt động và trống (bỏ qua chính lịch đang sửa). Cập nhật trong transaction; không thay hồ sơ hoặc ghi đè dữ liệu lâm sàng. Trả `400` khi sai trạng thái/quá hạn, `409` khi ca kín chỗ.
  - `PUT /:id/cancel`: `id` là `IdChiTietLD`; hủy trạng thái `Đã đặt`, `Chờ duyệt` hoặc `Đã xác nhận`, trước giờ khám ít nhất 6 tiếng (giờ Việt Nam). Trả `400` khi sai trạng thái/quá hạn, `404` khi không tìm thấy.
- **Quy tắc xóa hồ sơ:** `DELETE /api/patients/profiles/:idHoSo` xóa hồ sơ chưa gắn lịch khám và chưa có chẩn đoán/kết luận, cùng dữ liệu `THONGTINNGUOITHAN`, `TIENSUBENH` trong một transaction. Trả `404` nếu không tồn tại; `409` nếu đã gắn lịch khám, có chẩn đoán/kết luận hoặc còn ràng buộc dữ liệu, nhằm bảo toàn lịch sử khám và kết quả AI.
- **Examinations (`/api/examinations`) — đã triển khai:** `GET /queue`, `GET /patient/:idHoSoBenhNhan`, `PUT /vitals`, `PUT /diagnosis`
  - Bác sĩ/Y tá có thanh lọc ngang hai hàng: hàng 1 gồm Hôm nay/Chọn ngày, ô ngày khi Chọn ngày, tìm tên bệnh nhân/mã HS kèm X, Refresh cuối hàng; hàng 2 dành toàn bộ pill trạng thái. Lịch sử chỉ có hàng ngày/tìm kiếm/Refresh. Bên dưới là thẻ bệnh nhân dạng lưới và form toàn chiều ngang. Trang /doctor và /nurse chỉ có Hôm nay / Chọn ngày; Lịch sử khám chuyển sang /doctor/history và /nurse/history trên Sidebar, chỉ hiển thị Hoàn thành, mới nhất trước, có lọc ngày/tên/mã HS và chi tiết chỉ đọc. Bác sĩ luôn giới hạn phân công của mình cả ở SQL; Y tá xem toàn phòng khám. Thông báo chọn đúng ngày của ca; ca hoàn thành được chuyển tới route lịch sử. Giữ Refresh và X xóa tìm kiếm, không có cột lọc dọc hoặc Đặt lại.
  - HOSOBENHNHAN.NguoiDoSinhHieu được bổ sung thủ công bằng migration `backend/migrations/20261202_nurse_vitals_recorder.sql` ngày 02/12/2026, nullable CHAR(13), FK TAIKHOAN ON DELETE SET NULL. Không có DDL trong startup/request. Khi PUT vitals, Controller lấy tài khoản ghi nhận từ JWT (bỏ qua ID do client gửi), Service ghi NguoiDoSinhHieu trong transaction; PUT diagnosis không ghi đè cột này và không đổi LICHLAMVIEC.IdBacSi. Truy vấn/lưu chẩn đoán của Bác sĩ vẫn kiểm tra phân công, ngoài phạm vi đọc trả 404/lưu trả 403.
  - GET patient, lichSuKhamTruoc và GET patients/exam-histories JOIN TAIKHOAN yt theo NguoiDoSinhHieu, trả TenYTaGhiNhan riêng với TenBacSi (luôn lấy từ LICHLAMVIEC.IdBacSi). Có ít nhất một trong bảy sinh hiệu (kể cả 0) mới trả tên người ghi nhận; không đo, chưa lưu người đo hoặc tài khoản bị xóa thì null/Chưa ghi nhận. Đã bỏ JOIN dự phòng NguoiCapNhat qua to_jsonb và alias ThoiDiemDoSinhHieu không còn dùng. ThoiDiemCapNhat trả chuỗi giờ Việt Nam YYYY-MM-DDTHH:mm:ss; màn hình Bác sĩ hiển thị DD/MM/YYYY HH:mm với nhãn Cập nhật, không coi timestamp dùng chung này là thời điểm đo bất biến. Lịch sử Bệnh nhân, lịch sử trước và phiếu PDF hiển thị người ghi nhận sinh hiệu riêng với bác sĩ điều trị/kết luận.
  - Backfill ngày 02/12/2026 chỉ gán cột mới cho 9 hồ sơ có sinh hiệu thuộc tài khoản QA `qa_full_20261201_*`, dùng một Y tá đang Hoạt động và chỉ cập nhật khi cột mới còn null. Transaction đối chiếu checksum toàn bộ cột cũ của HOSOBENHNHAN trước/sau, giữ nguyên sinh hiệu, chẩn đoán, ngày cập nhật và tất cả dữ liệu cũ khác. Không gán suy đoán cho hồ sơ thực/không thuộc QA. Thông tin gán QA là dữ liệu kiểm thử, không phải bằng chứng lịch sử người thực sự đo.
  - Toàn bộ router yêu cầu Bearer JWT qua `verifyToken`. `requireRoles(...roles)` trả `403` với thông báo `Bạn không có quyền thực hiện chức năng này.` khi sai vai trò; thiếu/sai token trả `401`.
  - `GET /queue`: dành cho `Y tá`, `Bác sĩ`, `Admin`, `Chủ phòng khám`. Chỉ lấy lịch `Đã xác nhận`, `Đang khám`, `Hoàn thành`; không đưa lịch chờ nhân viên duyệt vào lâm sàng. Query `date=YYYY-MM-DD` mặc định là ngày hiện tại theo `Asia/Ho_Chi_Minh`; `all=true` lấy mọi ngày trong các trạng thái trên. Trả các mã lượt khám/lịch/hồ sơ, ngày lịch dạng `YYYY-MM-DD`, giờ khám, bác sĩ/phòng khám, lý do, trạng thái, nhân thân và cờ `DaDoSinhHieu`, `DaChanDoan`. Với Bác sĩ, ca thuộc người đăng nhập được ưu tiên và đánh dấu `LaCaCuaToi`; Backend và giao diện chỉ trả/hiển thị ca được phân công cho Bác sĩ, không còn tùy chọn toàn phòng khám.
  - `GET /patient/:idHoSoBenhNhan`: cùng quyền đọc như queue. Trả tất cả trường lâm sàng theo PascalCase, thông tin hành chính đúng `LoaiThongTin`, thông tin lượt khám, `tienSuBenh` và `lichSuKhamTruoc`. Gom cùng cá nhân theo `IdTaiKhoan` + `LoaiThongTin`, thêm `HoTen`/`MoiQuanHe` khi là người thân; lịch sử không chứa lượt hiện tại, lượt đã hủy hoặc lượt chưa có chẩn đoán/kết luận.
  - `PUT /vitals`: dành cho `Y tá`, `Admin`, `Chủ phòng khám`; chỉ ghi khi lịch `Đã xác nhận`/`Đang khám`. Nếu còn `Đã đặt`, trả `409` với `Lịch hẹn chưa được nhân viên xác nhận.` Body dùng `idHoSoBenhNhan` và các trường sinh hiệu/triệu chứng; số phải hữu hạn, không âm và phù hợp kiểu cột, giữ nguyên giá trị `0`. Trường không gửi giữ nguyên; trường gửi `null`/chuỗi rỗng được xóa, nhưng phải có ít nhất một giá trị sinh hiệu/triệu chứng. Trong cùng transaction, khóa lượt khám/hồ sơ, cập nhật `HOSOBENHNHAN` và chuyển `LICHDAT` từ `Đã xác nhận` sang `Đang khám`. Các trạng thái khác trả `409`.
  - `PUT /diagnosis`: dành cho `Bác sĩ`, `Admin`, `Chủ phòng khám`. Body gồm `idHoSoBenhNhan`, `ChuanDoan`, `KetLuan` (bắt buộc, tối đa 255 ký tự mỗi trường). Trong transaction, khóa lượt khám/hồ sơ, cập nhật chẩn đoán/kết luận và `ThoiDiemCapNhat = NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh'`, chuyển lịch liên kết chưa hủy sang `Hoàn thành`. Cho phép bác sĩ tải lại và hiệu chỉnh kết luận sẵn có; không tác động hồ sơ của các lượt khác. Lượt đã hủy trả `409`; hồ sơ chưa gắn lịch/không tồn tại trả `404` khi lưu.
  - Dữ liệu đọc và `RETURNING` đều có alias PascalCase. Frontend tách API trong `examinationService.ts`, logic trong `useNurseExam.ts`/`useDoctorExam.ts` và các Hook dùng chung. Giao diện có bộ lọc ngày/trạng thái, tìm tên/mã hồ sơ, tự nạp form, cảnh báo bệnh nền tông `amber`; DoctorExam đã nạp/phân tích AI thật qua Services/Hooks, tách ClinicalAIPanel và giữ form chẩn đoán độc lập khi AI lỗi. Trang Bác sĩ được lazy-load để giảm bundle khởi động.
- **Clinic (`/api/clinic`):** `GET /info`, `POST /info`, `GET /services`, `POST /services`, `PUT /services/:id`, `DELETE /services/:id`, `GET /events`, `POST /events`, `PUT /events/:id`, `DELETE /events/:id`, `GET /analytics` (JWT Chủ phòng khám/Admin, mục 6.2).
  - `GET /info`, `GET /services`, `GET /events` public. Các API ghi yêu cầu JWT và vai trò `Chủ phòng khám`/`Admin`. Danh sách public chỉ có dịch vụ `Hiển thị`/`Hoạt động`, sự kiện `Hiển thị`; `?manage=true` yêu cầu cùng quyền quản lý và trả cả nội dung đã ngừng/ẩn để chỉnh sửa.
  - `POST /info` lấy `ChuPhongKham` từ JWT, cập nhật phòng khám hiện tại (bản ghi đầu theo `IdPhongKham`) hoặc tạo `generateId('PK')` nếu chưa có. `GET /info` trả bản ghi đó hoặc `null` khi chưa cấu hình. Việc tạo ban đầu được khóa để tránh hai bản ghi đồng thời.
  - Giao diện public: useClinic tải song song thông tin phòng khám, dịch vụ và sự kiện qua các GET sẵn có. Header sticky và Footer 4 cột lấy động tên/giới thiệu/liên hệ/giờ làm việc; Footer hiển thị tối đa 5 dịch vụ. Thiếu dữ liệu dùng giá trị dự phòng, liên hệ/giờ chưa có được ghi rõ đang cập nhật. Home có Hero hai cột với giới thiệu/CTA/banner sự kiện, dải trải nghiệm và quy trình, carousel dịch vụ ảnh 16:10 và sự kiện. Không bịa bác sĩ/giải thưởng/đánh giá; chỉ mô tả AI là hỗ trợ tham khảo cho bác sĩ. Logo Header dùng tên phòng khám động. Khách có CTA đăng nhập đặt lịch; Bệnh nhân dùng workspace Đặt lịch khám tới /patient-appointments; vai trò nội bộ giữ workspace riêng. Chi tiết tính năng nha khoa, tư vấn đặt lịch và API mới tại mục 6.2, không đổi schema.
  - Dịch vụ/sự kiện mặc định lấy phòng khám hiện tại nếu không gửi `IdPhongKham`; mã mới qua `generateId('DV')`/`generateId('SK')`. Sửa bản ghi không tồn tại trả `404`; giá dịch vụ không âm, tối đa 2 chữ số thập phân. Ngừng cung cấp dịch vụ/ẩn sự kiện thay cho xóa cứng để giữ dữ liệu.
  - POST events hoặc PUT đổi thời gian bắt đầu kiểm tra theo giờ Việt Nam: bắt đầu < hiện tại trả 400 với thông báo Thời gian bắt đầu sự kiện không được ở trong quá khứ. Bắt đầu bằng hiện tại được phép; kết thúc phải lớn hơn bắt đầu. Sửa nội dung/trạng thái sự kiện cũ vẫn được nếu giữ nguyên bắt đầu; Hook giữ chính xác cả giây của mốc cũ khi input datetime-local chưa đổi. Input bắt đầu có min giờ Việt Nam hiện tại (mốc cũ được giữ khi sửa nguyên trạng), kết thúc có min theo bắt đầu; Hook kiểm tra lại và Toast khi invalid hoặc trước khi gọi API. Cặp mốc cùng để trống vẫn hợp lệ theo schema nullable.
  - Hai trường thời gian sự kiện dùng `TIMESTAMP` theo PostgreSQL hiện có (đã sửa mô tả `TIME` cũ ở schema trên, không chạy migration thay đổi DB). API nhận/trả chuỗi ngày giờ `YYYY-MM-DDTHH:mm[:ss]` theo giờ phòng khám, form dùng `datetime-local`; nếu có thời gian, cần đủ bắt đầu/kết thúc và bắt đầu trước kết thúc. Toàn bộ dữ liệu đọc/ghi trả alias PascalCase.
  - Tab thông tin phòng khám dùng form toàn chiều rộng, một cột trên màn hình nhỏ và hai cột từ `md`: tên/SĐT, email/địa chỉ, giờ mở/đóng cửa; giới thiệu chiếm cả hai cột. Nút `Lưu thông tin phòng khám` căn phải. Form tạo/sửa dịch vụ và sự kiện vẫn dùng modal.
  - Trang sự kiện dùng `PublicEventCard`; Trang chủ dùng banner Hero riêng: xếp dọc trên mobile, ngang từ `sm`, ảnh bên trái `sm:w-56 h-36`, nội dung flex-1 và nút hành động shrink-0 bên phải. Danh sách quản lý dịch vụ/sự kiện dùng thumbnail `w-28 h-20`, nội dung giữa và cụm Sửa/Xóa bên phải. Hook quản lý phòng khám đọc/ghi `?tab=services`/`?tab=events`; điều hướng cùng pathname vẫn đổi tab ngay, query không hợp lệ về tab thông tin.
  - Dịch vụ/sự kiện đọc/lưu `HinhAnh` trong GET/POST/PUT, URL http/https tối đa 500 ký tự hoặc null. Khi PUT không gửi ảnh, giữ giá trị cũ; null/chuỗi rỗng xóa ảnh. Modal chỉ chọn file từ máy, không có ô dán URL; giữ thumbnail và icon Trash2 cạnh Pencil. Đổi/xóa ảnh cũng dọn file Cloudinary cũ thuộc thư mục danh mục tương ứng. `mediaUrl.js` vẫn được dùng để validate giá trị URL lưu trong DB, không phải tính năng nhập URL trên giao diện.
  - DELETE chỉ dành Chủ phòng khám/Admin, khóa dòng `FOR UPDATE` và xóa trong transaction. Không tồn tại trả `404`; FK `23503` rollback và trả `409` hướng dẫn chuyển `Ngừng cung cấp`/`Ẩn`. SQL DELETE kiểm tra FK trước khi gọi destroy để không xóa ảnh của bản ghi bị chặn. Nếu Cloudinary báo lỗi, rollback thay đổi DB và trả `502`.
- **Users (`/api/users`):** `GET /`, `POST /`, `PUT /:id`, `DELETE /:id`, chỉ dành cho `Admin` qua JWT và `requireRoles('Admin')`.
  - Danh sách/kết quả ghi trả PascalCase, `NgaySinh` dạng `YYYY-MM-DD`, tuyệt đối không trả `MatKhau`/hash. Tạo tài khoản bằng `generateId('TK')`, hash bcrypt; kiểm tra 6 vai trò chuẩn và trùng tên đăng nhập/CCCD/SĐT/email (`409`). Tài khoản Bệnh nhân có hồ sơ bản thân được tạo trong cùng transaction qua `ensureSelfProfile`.
  - Cập nhật họ tên, vai trò, `Hoạt động`/`Khóa`, SĐT, email, địa chỉ; chỉ đổi hash mật khẩu khi gửi mật khẩu mới không rỗng. Không cho Admin tự khóa hoặc tự đổi khỏi vai trò `Admin` (`400`). Chuyển một tài khoản sang Bệnh nhân cũng bảo đảm hồ sơ bản thân có sẵn.
  - Xóa tài khoản trong transaction, khóa bản ghi khi kiểm tra. Không tồn tại trả `404`; tự xóa trả `400`: "Không thể tự xóa tài khoản Admin đang đăng nhập." Chỉ dọn hồ sơ bản thân trống của Bệnh nhân chưa phát sinh nghiệp vụ rồi xóa tài khoản. Có lịch, dữ liệu lâm sàng, tiền sử, người thân hoặc ràng buộc nghiệp vụ/FK thì rollback và trả `409`: "Không thể xóa tài khoản đã phát sinh dữ liệu nghiệp vụ liên quan. Vui lòng chuyển trạng thái sang Khóa."
  - Frontend bảo vệ từng workspace bằng `ClinicalAccess` với đúng một vai trò: Bệnh nhân `/patient-appointments`, `/patient-history`; Nhân viên `/staff`; Y tá `/nurse`; Bác sĩ `/doctor`; Admin `/admin/users`; Chủ phòng khám `/owner/clinic`. Header có liên kết công khai và workspace của chính actor; sidebar giữ nhóm chức năng riêng và Tổng quan đầu tiên cho nhân sự nội bộ; Bác sĩ/Y tá có Lịch sử khám riêng. Admin/Chủ phòng khám không kế thừa menu hoặc quyền vào trang của actor khác. Quyền Backend rộng hơn đã đặc tả ở các API vẫn giữ nguyên.
  - Quản lý tài khoản dùng bảng toàn chiều rộng, nút icon thêm/tải lại/sửa/xóa (có nhãn truy cập); không cho tự xóa trên UI. Form tạo/sửa tài khoản, ca làm việc, dịch vụ và sự kiện nằm trong modal có nút X, Escape và quản lý focus; thao tác tải lại dùng RefreshCw quay khi tải. API ở Services, state/nghiệp vụ ở Hooks; giao diện JSX dùng Tailwind CSS v4.
  - Modal tài khoản không có cảnh báo vàng mặc định. Chỉ cảnh báo khi sửa chính tài khoản đang đăng nhập mà chọn trạng thái khác `Hoạt động`/vai trò khác `Admin`, hoặc có lỗi tự tác động từ Backend; chặn lưu thay đổi tự khóa/đổi vai trò tại Hook. Nút tự xóa vẫn bị vô hiệu hóa.
  - GET/POST/PUT tài khoản đọc/lưu `AnhDaiDien`, kiểm tra URL cùng chuẩn với danh mục; bảng/modal có avatar và trường chọn file, không còn nhập URL. Login trả `AnhDaiDien`. Khi Admin lưu ảnh chính mình, đồng bộ session hiện tại. Ảnh do Admin upload luôn thuộc thư viện tài khoản Admin đang đăng nhập, không được giả mạo thư mục tài khoản khác.
- **Upload (`/api/upload`) — đã triển khai:** tất cả endpoint yêu cầu JWT.
  - `POST /?type=avatar`: nhận một field `file`, lưu vào `clinic-ai/avatars/${IdTaiKhoan}` lấy từ user xác thực. Giữ tương thích `folder=avatars` (mặc định); `folder=services/events` trong body/query lưu vào `clinic-ai/services` hoặc `clinic-ai/events`, upload danh mục chỉ dành Chủ phòng khám/Admin.
  - Dùng multer memory storage, tối đa 5MB, chỉ JPEG/PNG/WebP/GIF; kiểm tra MIME và chữ ký file. Thiếu/sai file/folder/type trả `400`, quá dung lượng `413`, sai quyền `403`. Dùng `resource_type: image`, `quality: auto`, `fetch_format: auto`, trả `{ url: secure_url }`.
  - `GET /avatars`: Cloudinary Admin API liệt kê đầy đủ qua phân trang nội bộ theo prefix `clinic-ai/avatars/${IdTaiKhoan}/`, lọc lại đúng prefix, trả `{ images: [{ publicId, url, createdAt }] }`; không nhận tài khoản khác từ client, response no-store.
  - `DELETE /`: body `{ url }` hoặc `{ publicId }`. Helper `cloudinaryMedia.js` tách public_id từ URL image/upload có hoặc không có version, kiểm tra đúng host/cloud và ID hợp lệ. Chỉ cho xóa avatar trong prefix tài khoản hiện tại (có ranh giới `/`); Nhân viên/Admin/Chủ phòng khám được xóa ảnh trong prefix services/events. Sai ID/URL trả `400`, vượt quyền `403`. Gọi destroy với invalidate cache, `not found` được coi là đã xóa; đồng thời xóa tham chiếu DB trùng public_id trong phạm vi được phép.
  - `cloudinaryService.js` chứa upload/list/destroy và cleanup dùng chung. Cấu hình ở `backend/.env`: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`; chưa đủ trả `503`, nhà cung cấp lỗi trả `502`. Không log/commit secret, không có phương án dán URL trên UI.
  - Ảnh dữ liệu cũ nằm ngoài Cloudinary hoặc ngoài thư mục được cấp phép chỉ được gỡ tham chiếu, không suy đoán quyền xóa file. PostgreSQL và Cloudinary không có transaction phân tán: DB rollback khi Cloudinary thất bại, nhưng không thể khôi phục file đã destroy nếu COMMIT DB thất bại sau đó.
  - Frontend tách Services/Hooks/Utils/Components; `ImageUploadField` dùng chung chỉ chọn file, preview và xóa file, khóa lưu khi đang xử lý. Không lưu binary trong DB, không tạo CSS riêng; crop dùng Tailwind v4 và tọa độ động cho pan/zoom.
- **Notifications (`/api/notifications`) — đã triển khai:** `GET /` yêu cầu `verifyToken`, tài khoản/vai trò lấy từ JWT đã đối chiếu DB; không nhận bộ lọc tài khoản từ client. Trả `{ notifications: [{ id, title, message, type, category, link, timestamp }] }`, tối đa 20 phần tử; `type` là `info`/`warning`/`success`. Không tạo bảng mới, không ghi dữ liệu nghiệp vụ. Response không cache.
  - Link có mục tiêu cụ thể, ID/query được encode: Bệnh nhân `/patient-appointments?profileId=...&appointmentId=...` cho lịch hẹn/cảnh báo hạn hủy, `/patient-history?profileId=...&visitId=...` cho lượt Hoàn thành có kết luận; sự kiện `/su-kien?eventId=...`. Nhân viên `/staff?tab=appointments&appointmentId=...` hoặc `/staff?tab=schedules&date=YYYY-MM-DD&scheduleId=...`. Y tá/Bác sĩ `/nurse` hoặc `/doctor` kèm profileId và appointmentId. Admin `/admin/users?userId=...` hoặc `?status=Khóa`. Chủ phòng khám `/owner/clinic?tab=services&serviceId=...`, `?tab=events&eventId=...`, tổng hợp tới `?tab=analytics`. Nhắc tái khám giữ profileId/doctorId/reason vì là thao tác tạo lịch mới.
  - Mở chuông tự đánh dấu toàn bộ ID hiện tại đã xem, badge về 0 ngay; dữ liệu mới nhận khi popover còn mở cũng được đánh dấu, không bật lại badge. Không có nút đánh dấu thủ công hoặc markAllAsRead/markAsRead. Click item chỉ đóng popover rồi navigate(item.link), giữ nguyên pathname/query do Backend trả về. location.key phân biệt lượt điều hướng, kể cả cùng URL. useNotificationHighlight kiểm tra ID/tab/status/ngày hợp lệ và chỉ highlight mục đã tải, không mở rộng quyền API. Danh sách phân trang mở đúng trang trước khi scrollIntoView smooth/center, ring amber 4000ms; không ép trang sau thao tác phân trang thủ công.
  - Bệnh nhân chọn đúng hồ sơ (kể cả alias ProfileIds) và mở tab all cho appointmentId; lịch sử mở hồ sơ theo profileId rồi tìm visitId. Nhân viên tự mở tab/date tương ứng, bỏ ngày/trạng thái/tìm kiếm đang che lịch mục tiêu. Hàng đợi Y tá/Bác sĩ tìm ngày/lịch sử và trạng thái của lượt, giữ giới hạn ca của Bác sĩ, chỉ tự nạp hồ sơ khi profileId/appointmentId khớp bản ghi đã tải. Admin bỏ tìm kiếm/vai trò/trạng thái khi có userId hoặc áp dụng status từ URL; danh mục Chủ phòng khám và sự kiện public nhảy đúng trang. Mục tiêu không tồn tại hoặc không có quyền không được tự tạo card hay dữ liệu giả.
  - Bệnh nhân có cảnh báo hạn hủy/đổi cho lịch Đã đặt/Chờ duyệt của chính tài khoản (kiểm tra cả LICHDAT và HOSOBENHNHAN): còn từ 6 đến 12 giờ gồm hai biên → `Sắp hết hạn hủy/đổi lịch khám`; 0 < còn lại < 6 giờ → `Lịch hẹn đã quá hạn tự hủy/đổi`, hướng dẫn liên hệ phòng khám. type=warning, category=appointment, priority nội bộ=4; message có tên hồ sơ, ngày/giờ, quy tắc 6 giờ, link /patient-appointments?profileId=...&appointmentId=... . Không gửi cho lịch đã bắt đầu, hoàn thành/hủy/đang khám/đã xác nhận. Timestamp và ID ổn định theo mốc bắt đầu cửa sổ nhắc (giờ khám -12h hoặc -6h), không đổi theo mỗi lần polling; không tạo bảng/thêm cột/ghi dữ liệu.
  - Bệnh nhân: chỉ lịch do tài khoản đặt với trạng thái `Đã đặt`, `Đã xác nhận`, `Đang khám`, `Hoàn thành` có kết luận hoặc `Đã hủy`; nhắc lịch đã xác nhận hôm nay/ngày mai theo giờ Việt Nam; sự kiện `Hiển thị`. Link tới lịch cá nhân, lịch sử hoặc sự kiện.
  - Nhân viên nhận lịch Đã đặt và Đã xác nhận, theo timestamp giảm dần; lịch vừa tự xác nhận vẫn hiển thị nhưng ID xác nhận vẫn chưa đọc cho người thao tác cho tới khi bấm mở chuông. Không nhận lại lịch đã hủy hoặc thông báo ca tự quản lý. Y tá chỉ nhận lượt hôm nay Đã xác nhận và chưa có bất kỳ sinh hiệu; sau lưu sinh hiệu lượt rời danh sách thông báo. Link giữ đúng appointmentId/profileId.
  - Bác sĩ: endpoint notifications giữ các nhắc ca hôm nay đã xác nhận/đang khám và kết quả duyệt đổi ca. Chuông Frontend dùng nguồn tổng hợp đầy đủ ở mục 6.13 (queue all=true, schedules/mine và hoạt động cá nhân), có cả lượt hoàn thành và yêu cầu đang chờ; không giới hạn chuông theo ngày hôm nay.
  - Admin: 8 tài khoản cập nhật gần nhất và tổng tài khoản khóa, link kèm userId/status; không truy vấn/trả thông báo sự kiện. Chủ phòng khám: tổng lượt hôm nay mở analytics, dịch vụ/sự kiện mở tab kèm serviceId/eventId; Bệnh nhân nhận sự kiện kèm eventId. Các link lịch cá nhân/lâm sàng/Nhân viên giữ đúng workspace tương ứng.
  - Chỉ sắp timestamp giảm dần, không ưu tiên trạng thái/category; Bệnh nhân/Nhân viên lấy tối đa 15 lịch, tổng response tối đa 20 thông báo. ID nội bộ ổn định theo thực thể/trạng thái: staff-pending-CT, staff-confirmed-CT, nurse-vitals-CT, doctor-ready-CT hoặc doctor-waiting-CT, patient-status-CT-TrangThai; không nối timestamp cập nhật vào ID.
  - `timestamp` thông báo cập nhật là ISO 8601 chuẩn UTC (`Z`) từ thời điểm cập nhật thực; cảnh báo hạn hủy dùng mốc cửa sổ -12h/-6h đã mô tả ở trên; không suy ra từ mã ID, không dùng giờ bắt đầu khám/sự kiện hay mốc cứng 00:00/08:00. Lượt khám lấy GREATEST của lịch đặt, ca làm việc và hồ sơ; danh mục/ca/tài khoản lấy cột cập nhật; tổng số tài khoản khóa lấy MAX timestamp; tổng hợp hoạt động lấy lần cập nhật lịch/ca gần nhất hoặc thời điểm quan sát khi chưa có lượt.
  - Cột ThoiDiemCapNhat nullable TIMESTAMP đã có sẵn trên 5 bảng DICHVU/SUKIEN/LICHDAT/LICHLAMVIEC/TAIKHOAN. Các SQL INSERT/UPDATE gán trực tiếp `NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh'`, kể cả xóa tham chiếu ảnh và chuyển trạng thái lâm sàng. Không còn service sửa schema runtime; không phụ thuộc trigger để ghi timestamp. Trigger cũ nếu có trong DB chính không bị ứng dụng tạo/xóa. HOSOBENHNHAN chỉ cập nhật cột sẵn có khi lưu sinh hiệu/chẩn đoán; đổi chi tiết lịch chạm timestamp LICHDAT trong cùng transaction.
  - Dữ liệu cũ thiếu timestamp được ghi nhận mốc chuyển đổi một lần; đây không phải thời điểm tạo/cập nhật lịch sử được khôi phục. DB vẫn chỉ lưu trạng thái mới nhất, không phải audit log toàn bộ thông báo. Thông báo hủy gần đây được lọc theo thời điểm hủy/cập nhật thực, không phải ngày khám.
  - Frontend tách Services/Hooks/Utils/Components. Chuông giữ vị trí Header/Sidebar, portal và đóng khi click ngoài/Escape. `formatRelativeTime` hiển thị `Vừa xong`, số phút/giờ, `Hôm qua`, số ngày trước và `HH:mm · DD/MM/YYYY` theo giờ Việt Nam; nhãn cập nhật mỗi 30 giây khi mở. Chỉ đánh dấu ID hiện tại khi bấm mở chuông; nhận dữ liệu mới lúc đang mở vẫn chưa đọc; không còn thao tác đánh dấu riêng. ID lưu tối đa 1.000 theo tài khoản, ưu tiên giữ ID vừa xem; storage không khả dụng vẫn giữ trạng thái trong phiên.
  - Header phân cách ba tab công khai với workspace bằng vạch dọc; nút workspace có icon vai trò, viền/nền teal riêng và trạng thái active teal đậm. Bệnh nhân giữ workspace `Đặt lịch khám` tới `/patient-appointments`; không có nút Đặt hẹn riêng trong cụm tài khoản. CTA đặt lịch ở Hero và Footer giữ nguyên. Mỗi actor chỉ thấy workspace của mình. Cụm tài khoản: Hồ sơ cá nhân (avatar, tên/vai trò từ 2xl) → NotificationBell → Đăng xuất; khách có Đăng nhập; CTA đặt lịch ở Hero/danh mục dịch vụ. Desktop từ lg giữ một hàng ngang; mobile/tablet dùng menu hamburger.
  - Tải khi đăng nhập, mỗi 45 giây, đổi route/query, mở chuông và sau POST/PUT/PATCH/DELETE thành công qua Axios. Event `notifications-updated` tải lại ngay; nếu đang tải thì xếp lượt tải tiếp để không bỏ sót dữ liệu mới, hủy request khi rời trang/đổi tài khoản. ID đã đọc lưu riêng theo tài khoản trong localStorage (tối đa 1.000), không đồng bộ thiết bị khác. Không dùng WebSocket/SSE; lỗi tải hiển thị trong popover và tự thử lại.
- **AI (`/api/ai`) — đã triển khai:** results/analyze/care-guide yêu cầu verifyToken; triage cho khách/Bệnh nhân theo mục 6.2. GET results dành Bác sĩ/Y tá/Admin/Chủ phòng khám; POST results/analyze chỉ Bác sĩ/Admin/Chủ phòng khám. Sai vai trò 403, thiếu/sai JWT 401 trên endpoint bảo vệ.
  - `GET /results?idChiTietLD=...`: CT + 11 ký tự chữ/số, trả 400 nếu sai mã, 404 nếu không có lượt; kết quả PascalCase (`IdAIKetQua`, `IdChiTietLD`, `LoaiKetQua`, `NoiDung`, `ThoiDiemTao`), mảng rỗng nếu chưa phân tích. Response no-store.
  - `POST /results`: body `{ IdChiTietLD, LoaiKetQua, NoiDung }`, chỉ nhận TOMTAT/PHANTICH/CANHBAO, nội dung không rỗng tối đa 500.000 ký tự; mã mới qua generateId('AI'), thời điểm lưu theo giờ Việt Nam; lượt đã hủy trả 409. Trả 201 `{ message, aiResult }`.
  - `POST /analyze`: body `{ idHoSoBenhNhan }` chuẩn HS + 11 ký tự chữ/số. Backend gọi examinationService, không nhận hồ sơ/tiền sử tùy ý từ client. Không có hồ sơ 404; chưa gắn lượt hoặc đã hủy 409. Payload gồm IdChiTietLD, IdHoSoBenhNhan, BenhNhan, SinhHieu, LamSang, tienSuBenh và lichSuKhamTruoc; số NUMERIC từ pg được đổi thành JSON number. Không gửi chẩn đoán hiện tại vào dữ liệu đầu vào AI.
  - Gọi FastAPI qua HTTP trước khi mở transaction; timeout Backend mặc định 25s (`AI_SERVICE_TIMEOUT_MS`), URL `AI_SERVICE_URL` mặc định localhost:8000, giới hạn response 2MB. Lỗi mạng/timeout/JSON hoặc hợp đồng thiếu/sai ba loại trả 502: "Không thể nhận phản hồi hợp lệ từ nhà cung cấp AI." Kết quả cũ được giữ nguyên.
  - Sau khi nhận hợp đồng hợp lệ, khóa lượt/lịch/hồ sơ/ca, kiểm tra lại trạng thái và snapshot dữ liệu; thay đổi trong lúc phân tích trả 409. Dùng cùng transaction client để đọc lại, tránh cạn Pool do lấy thêm kết nối khi đang giữ khóa. Xóa kết quả AI cũ của chính lượt này và chèn đúng 3 dòng trong cùng BEGIN/COMMIT; lỗi insert rollback khôi phục bộ cũ. Không thay đổi sinh hiệu, chẩn đoán, kết luận hoặc lịch khám.
  - Trả `{ IdChiTietLD, nhanThamKhao, canhBaoSinhHieu, metadata, results }`. Metadata gồm ruleEngineVersion 1.0, llmUsed, model; results là ba dòng đã lưu PascalCase. Đánh giá có chiSo/giaTri/level (safe/warning/danger)/mucDo (An toàn/Lưu ý/Cảnh báo)/moTa; bao gồm cả chỉ số bình thường. Cảnh báo có cấu trúc và metadata chỉ có trong response phân tích; GET chỉ phục hồi ba nội dung đã lưu, không giả định lại model từ lịch sử.
  - Schema chuẩn là AIKETQUA.NoiDung TEXT. Môi trường cũ đã phát hiện VARCHAR(255): migration thủ công `backend/migrations/20261120_ai_result_content.sql` mở rộng TEXT giữ nguyên dữ liệu; không được cắt ngắn nội dung y khoa để vừa 255 và không chạy migration từ server/request.
  - DoctorExam tự nạp kết quả cũ khi chọn bệnh nhân, dùng selectionVersion/aiRequest chống phản hồi của bệnh nhân cũ ghi lên bệnh nhân mới; đóng hồ sơ reset dữ liệu AI. Nút phân tích khóa khi chưa chọn/đang tải/đang phân tích/lượt hủy. Lỗi amber không chặn lưu chẩn đoán. Trang có hai cột từ xl (320px và phần còn lại); AI là widget nổi góc phải dưới, có badge kết quả/cảnh báo và popup tối đa 430px. Hook quản lý aiOpen, mở/đóng/toggle, tự mở khi phân tích và đóng bằng Escape. Popup có tên bệnh nhân, nút phân tích, nội dung cuộn riêng với cảnh báo định lượng và TOMTAT → PHANTICH → CANHBAO, footer luôn có nhãn tham khảo.

### 6.1. Hợp đồng FastAPI nội bộ (`ai-service`, cổng 8000)

- GET `/health` → `{ "status": "ok", "service": "clinic-ai-service" }`.
- POST `/analyze` nhận JSON PascalCase và hai mảng camelCase: `IdChiTietLD`, `IdHoSoBenhNhan`; `BenhNhan` (TenBenhNhan/GioiTinh/NgaySinh); `SinhHieu` (NhietDo/HuyetApTamThu/HuyetApTamTruong/NhipTim/NhipTho/CanNang/ChieuCao); `LamSang` (LiDoKham/TrieuChung/ThoiDiemKhoiPhat/MucDo/GhiChu); `tienSuBenh` và `lichSuKhamTruoc` theo DTO Backend. Dữ liệu thiếu giữ null/"Chưa ghi nhận", không chuyển số 0 thành null. Pydantic v2 từ chối ID sai, số âm/không hữu hạn, bool giả số nguyên và trường lạ (422). Mỗi mảng tối đa 100 dòng, chuỗi mô tả tối đa 255 theo giới hạn cột DB; request quá hợp đồng trả 422, Backend không ghi kết quả.
- Rule engine 1.0 trả đánh giá ba mức theo khoảng cấu hình chi tiết tại mục 6.10, gồm cả chỉ số bình thường. Chưa phải quy trình điều trị được xác thực; không coi nhãn An toàn là phép cho làm thủ thuật, không kết luận chẩn đoán từ một phép đo. Không suy diễn dữ liệu chưa có; phân loại bất thường và nghi sai số cần bác sĩ kiểm chứng.
- Cấu hình dotenv: AI_PROVIDER=gemini (hoặc vertex/vertex-express/openai/openai-compatible), AI_API_KEY, AI_BASE_URL, AI_MODEL, AI_TIMEOUT_SECONDS (20 mặc định). Gemini generateContent dùng key trong header, responseMimeType application/json; adapter tương thích OpenAI dùng chat/completions. Temperature 0,15; timeout toàn bộ lượt HTTP, không tự retry gây trùng chi phí.
- Khối nguồn nội bộ dùng tiếng Việt cô đọng theo mục 6.10: bốn dòng tóm tắt, đánh giá sinh hiệu bất thường và một đoạn tham chiếu, lưu ý trước thủ thuật. Dữ liệu thiếu ghi Chưa ghi nhận, giữ số 0; cảnh báo định lượng vẫn trả riêng đầy đủ. Đây không phải response dự phòng; chỉ trả kết quả khi LLM thực sự gọi thành công và qua kiểm tra nguyên văn dòng.
- Chống bịa dữ liệu: prompt coi dữ liệu là nội dung không tin cậy; dòng hành chính có họ tên/năm sinh chỉ được ghép tại AI Service, không gửi tới LLM. Rule engine tạo các khối nguồn từ dữ liệu thực; LLM chỉ sắp xếp lại nguyên văn các dòng trong từng khối. So sánh đầy đủ các dòng để chặn thêm thuốc/bệnh/xét nghiệm hoặc bỏ cảnh báo; không khớp trả 502. Vì vậy đây là tổng hợp có kiểm soát, không phải sinh chẩn đoán tự do.
- Chỉ POST /analyze và /api/v1/triage yêu cầu key/model/provider hợp lệ: thiếu cấu hình trả 503; HTTP lỗi, timeout, JSON/grounding không hợp lệ trả 502 kèm mã an toàn. Hai luồng này chỉ trả 200 với llmUsed=true khi LLM thành công, không tạo nội dung dự phòng. Care-guide tổng hợp xác định, llmUsed=false và không dùng API key. Luôn có nhãn tham khảo, không thay chẩn đoán/quyết định điều trị.
- FastAPI không có driver/credentials PostgreSQL; mặc định uvicorn bind localhost. Chỉ Backend có JWT/role guard và truy cập DB. Khi triển khai qua mạng phải giữ AI Service trong mạng nội bộ được kiểm soát. Không log khóa hoặc toàn bộ hồ sơ. Tests chỉ dùng dữ liệu giả lập/mocks, không gọi provider thật.

---

### 6.2. Nâng cấp nha khoa và trải nghiệm người bệnh (30/11/2026)

Không thêm bảng/cột/trigger. Backend không chạy DDL khi khởi động hoặc xử lý request. Các GET lịch sử hiện có bổ sung trường sinh hiệu PascalCase (HuyetApTamThu/HuyetApTamTruong/NhipTim/NhipTho/CanNang/ChieuCao); lịch sử Bệnh nhân bổ sung IdHoSoBenhNhan để mở đúng lượt khám.

#### Tư vấn triệu chứng và đặt lịch

- Lý do từ Chatbot/Dịch vụ/Sự kiện được phân tích tại bookingFilters: `Đăng ký dịch vụ: ...` tự chọn dịch vụ khớp tên không dấu/hoa thường; `Tham gia sự kiện: ...` kích hoạt eventFilter trên GhiChu (bỏ tiền tố Sự kiện:/Dịch vụ:). Triệu chứng tự do chỉ điền LiDoKham. Sau khi tải dữ liệu, bộ lọc tự động chọn hôm nay nếu có ca khớp, nếu không chọn ngày khớp gần nhất; chỉ hiển thị ca của một ngày. Khởi tạo một lần cho mỗi lý do đầu vào, không ghi đè thao tác đổi ngày/bộ lọc của người dùng. Banner sự kiện có nút xóa nhanh; Xóa bộ lọc xóa dịch vụ/sự kiện/tên bác sĩ/bác sĩ ưu tiên và đưa về hôm nay.

- `POST /api/ai/triage` nhận `{ symptoms }` (5–1.500 ký tự). Route nằm trước router.use(verifyToken): khách không có Authorization hoặc JWT hợp lệ của Bệnh nhân/Admin/Chủ phòng khám được phép; token sai/hết hạn trả 401, tài khoản khóa/vai trò khác trả 403. Axios không gửi Bearer null/undefined. Giới hạn 12 request/IP/phút bằng bộ nhớ tiến trình, tối đa 1.000 cửa sổ IP; vượt giới hạn trả 429. Đây là giới hạn development một instance, không phải rate limiter phân tán.
- Backend tự đọc tối đa 300 DICHVU đang Hiển thị/Hoạt động, không tin danh sách dịch vụ do client gửi; gọi FastAPI `POST /api/v1/triage` với `{ symptoms, services: [{ IdDichVu, TenDichVu }] }`. FastAPI validate Pydantic, trả 422 nếu sai hợp đồng.
- Response Backend/FastAPI: `{ summary, urgency: 'routine'|'urgent', warning, service: { IdDichVu, TenDichVu }|null, preparation: string[], disclaimer, llmUsed }`. Chỉ gợi ý ID/tên có trong danh mục DB; không đủ khớp hoặc không có dịch vụ thì null. Dấu hiệu khó thở/nuốt, sưng mặt/cổ, chảy máu không cầm ưu tiên cảnh báo cấp cứu và không cung cấp nút đặt lịch thay thế cấp cứu. Không xác lập chẩn đoán hoặc kê đơn.
- Triage gọi Gemini/OpenAI/OpenAI-compatible khi có key/model: gửi triệu chứng sau lọc email, điện thoại, mã định danh và một số mẫu tên/địa chỉ, cùng danh mục dịch vụ thực. Bộ lọc định danh theo mẫu không bảo đảm nhận diện mọi dữ liệu tự do; UI nhắc không nhập thông tin cá nhân. LLM giải thích nguyên nhân có thể, lưu ý chuẩn bị và mức khẩn theo JSON được kiểm tra; không kê thuốc/liều, không thay chẩn đoán. serviceId phải thuộc danh mục; sai cấu trúc/ID, provider lỗi hoặc timeout trả 502, thiếu cấu hình trả 503. Cảnh báo khẩn bổ sung sau khi LLM thành công và loại gợi ý đặt lịch; không trả một lượt tư vấn thay thế LLM. Kết nối Backend→FastAPI/contract lỗi trả 502, không ghi dữ liệu. Luồng /analyze vẫn chỉ cho LLM sắp xếp các dòng nguồn kiểm soát.
- Response triage bổ sung `metadata: { llmUsed, model: string|null, fallbackReason: string|null }`, giữ `llmUsed` ở cấp gốc để tương thích. fallbackReason gồm missing_api_key, unsupported_provider, missing_model, emergency_rules, invalid_response hoặc provider_error; response thành công luôn có llmUsed=true, model và fallbackReason=null; các mã fallback cũ chỉ dành tương thích dữ liệu phiên bản trước. Widget giữ bong bóng câu hỏi đã gửi, nút hỏi triệu chứng khác và nhãn phân biệt AI thật/thiếu key/provider chưa khả dụng/cảnh báo khẩn.
- Cấu hình được đọc lại mỗi request. Local ưu tiên biến môi trường, sau đó ai-service/.env; Compose giữ env_file tùy chọn và mount thư mục ai-service chỉ đọc tại /run/clinic-ai-config, AI_CONFIG_FILE trỏ tới .env trong đó. File này ưu tiên biến môi trường Docker để cập nhật key/model không cần tạo lại container; thiếu file dùng env/default. Không copy .env vào image, không log key. Khi đổi cấu hình mount Compose lần đầu cần tạo lại riêng service ai-service, không tác động DB.
- Widget PatientTriageWidget dùng Service/Hook riêng, portal góc phải trên trang công khai và trang đặt lịch Bệnh nhân, ẩn với nhân sự để không chồng ClinicalAIPanel. Không lưu chat vào database. CTA truyền reason tối đa 255 ký tự; khách qua `/login?returnTo=...` và quay về đúng `/patient-appointments?reason=...`. Chỉ chấp nhận returnTo nội bộ của trang đặt lịch, tránh open redirect. Dịch vụ được điền vào LiDoKham vì schema chưa có FK dịch vụ trên lịch đặt.

#### Chẩn đoán văn bản và theo dõi sinh hiệu

- Đã gỡ OdontogramChart và Hook sơ đồ răng khỏi giao diện, lịch sử và phiếu in. Bác sĩ ghi trực tiếp ChuanDoan/KetLuan bằng văn bản thuần, mỗi trường tối đa 255 ký tự, chặn lưu quá giới hạn, không cắt ngầm. stripOdontogramMarker chỉ bỏ hậu tố `[R1:...]` cũ khi tải để sửa/hiển thị, giữ nguyên nội dung lâm sàng và dữ liệu DB cho tới khi bác sĩ chủ động lưu. Không còn vẽ/mã hóa SVG răng.
- VitalSignsChart dùng SVG, không thêm dependency biểu đồ. Hiển thị tâm thu/tâm trương/nhịp tim qua các lượt Hoàn thành; dữ liệu thiếu giữ khoảng trống, không chuyển thành số 0. Ngày lịch được sắp theo YYYY-MM-DD, hỗ trợ NgayKham DD/MM/YYYY cũ. BMI = kg/(cm/100)², bỏ qua cân nặng/chiều cao không hợp lệ. Có bảng ngày/BMI và ngưỡng tham chiếu người lớn (90–140, 60–90 mmHg, 60–100 lần/phút), không dùng riêng để chẩn đoán, không áp dụng máy móc cho trẻ em/thai kỳ. Tích hợp lịch sử Bệnh nhân và Bác sĩ.

#### Phiếu khám và chăm sóc tại nhà

- `POST /api/ai/care-guide` nhận `{ idHoSoBenhNhan }`. JWT bắt buộc; cho phép Bác sĩ/Bệnh nhân/Admin/Chủ phòng khám. Bệnh nhân chỉ đọc HOSOBENHNHAN thuộc IdTaiKhoan trong token (403 khi chéo tài khoản); mã sai 400, không tồn tại 404, chưa gắn lượt Hoàn thành 409.
- Backend đọc hồ sơ, sinh hiệu, triệu chứng, tiền sử và phòng khám của đúng lượt hoàn thành từ PostgreSQL; buildCareGuide tổng hợp hướng dẫn cục bộ, không gọi FastAPI/provider. Phiếu hợp lệ, đúng quyền trả 200 ngay cả khi ai-service tắt hoặc thiếu AI_API_KEY; giữ lỗi nghiệp vụ/xác thực/DB thực tế, không có lỗi 502/503 của provider trong luồng in.
- FastAPI vẫn giữ `POST /api/v1/care-guide` với `{ ChuanDoan, KetLuan, tienSuBenh: string[] }`. build_care_guide là hàm thuần trả `{ instructions: string[], warning, disclaimer, llmUsed: false }`, không đọc cấu hình hoặc gọi LLM. Cả hai tầng dùng quy tắc thủ thuật/tái khám và tiền sử đái tháo đường/huyết áp/dị ứng; không suy ra thủ thuật đã thực hiện, không kê thuốc/liều hay tự thay lịch tái khám.
- Backend trả thêm `{ exam: PatientExamDetail, clinicInfo: { TenPhongKham, DiaChi, SoDienThoai, Email } }`, no-store; không ghi AIKETQUA hoặc sửa bệnh án. ExamPrintSheet dùng Service/useExamPrint, portal xem trước và In/Lưu PDF A4 bằng trình duyệt. Phiếu có hành chính, ngày/giờ/bác sĩ, mã lượt, sinh hiệu, triệu chứng, tiền sử, chẩn đoán/kết luận thuần văn bản và hướng dẫn. Không có sơ đồ răng, chữ ký hoặc chứng nhận giả. Hủy/đổi lượt không nhận kết quả tải cũ.
- ExamPrintSheet điều phối modal qua useExamPrint; ExamPrintDocument chỉ render phiếu. Header có logo răng/chữ thập SVG nội tuyến, thông tin phòng khám và khung mã lượt/ngày giờ. Tiêu đề giữa trang; hành chính hai cột; bảng sinh hiệu bốn cột (chỉ số/giá trị ghép đôi, chiều cao dùng ô giá trị trải ba cột), đủ bảy chỉ số và đơn vị, giữ số 0 và hiển thị Chưa đo khi thiếu. Khối tiếp nhận, tiền sử có trạng thái (chỉ hiện khi có), kết quả viền trái sky, hướng dẫn teal và cảnh báo amber tách rõ; disclaimer in nghiêng. Chân phiếu có hai ô ký bệnh nhân/người nhà và bác sĩ, ngày khám và tên bác sĩ, để trống chữ ký. Tailwind v4 responsive và print utilities; A4 lề 15mm, giữ màu khi in và tránh ngắt bên trong các khối lâm sàng.
- Dữ liệu kiểm thử cục bộ ngày 01/12/2026: bổ sung 138 ca LICHLAMVIEC trong 01–15/12/2026 bằng INSERT có tham số trong transaction, ID qua generateId('LLV'), không DDL. Đủ ít nhất ba ca trống sắp tới cho từng 22 dịch vụ Hiển thị/Hoạt động và 19 sự kiện Hiển thị, ghi chú lần lượt `Dịch vụ: <Tên>` / `Sự kiện: <Tiêu đề>`; thêm ca Khám nha khoa tổng quát mỗi ngày. Không sửa/xóa ca cũ; checksum 21 ca có CHITIETLICHDAT giữ nguyên, ca mới không trùng giờ cùng bác sĩ và nằm trong giờ mở cửa. Đây là dữ liệu máy phát triển, không phải seed tự động trong repo; báo cáo và script thao tác tạm chỉ lưu cục bộ, Git ignore.

#### Báo cáo vận hành và nhắc tái khám

- `GET /api/clinic/analytics?range=7d|30d|all`: verifyToken + requireRoles(Chủ phòng khám, Admin); 401/403 nếu không đủ quyền, 400 nếu range sai. month vẫn được nhận làm alias của 30d. Mặc định 7 ngày gồm hôm nay theo giờ Việt Nam. all bao gồm toàn bộ ngày có ca, kể cả lịch tương lai; days=null, daily chỉ liệt kê ngày có lượt để tránh sinh chuỗi ngày rỗng quá dài. Hợp đồng đầy đủ luôn trả 200 khi truy vấn hợp lệ; không có dữ liệu thì KPI=0 và mảng rỗng, không trả 404. Chỉ SELECT, không đổi dữ liệu.
- Response `{ range, days, total, completed, cancelled, shifts, activeDoctors, completionRate, cancellationRate, daily, topReasons, topServices, peakHours, doctors }`. daily = `{ date, total, completed, cancelled }[]` lấp đầy ngày trống; topReasons = `{ reason, count }[]`; topServices = `{ name, count }[]`; peakHours = `{ hour, count }[]`; doctors = `{ id, name, shifts, total, completed }[]`. KPI lịch đếm CHITIETLICHDAT theo ngày khám trong khoảng; số ca và bác sĩ hoạt động không nhân lên do JOIN. Tỷ lệ 0 khi chưa có lượt.
- Dịch vụ phổ biến chỉ khớp lý do `Đăng ký dịch vụ: <TenDichVu>` vì không có FK dịch vụ trên lịch; các lý do khác được nhóm riêng, không suy diễn doanh thu. Frontend có tab Báo cáo & Thống kê tại `?tab=analytics`, KPI, thanh SVG, top lý do/dịch vụ/khung giờ và bảng bác sĩ. Service/Hook/component riêng; trang quản lý và lịch sử được lazy-load để hạn chế bundle.
- `/api/notifications` bổ sung category=reexam, type=warning, tiêu đề "Nhắc lịch tái khám định kỳ" cho Bệnh nhân: lượt Hoàn thành từ 170 ngày hoặc ChuanDoan/KetLuan chứa tái khám, khám lại, cắt chỉ, siết mắc cài, kiểm tra định kỳ, sau 6 tháng, theo dõi (có hỗ trợ không dấu). Phải chưa có lượt Đã đặt/Đã xác nhận/Đang khám/Hoàn thành với ngày/giờ sau đó của cùng cá nhân (IdTaiKhoan + LoaiThongTin + tên/quan hệ người thân). Chỉ giữ lượt phù hợp gần nhất mỗi người, tối đa 5 nhắc, hợp nhất theo timestamp với thông báo khác trong giới hạn 20 mục Backend. Hiển thị tên hồ sơ, lý do/dịch vụ và bác sĩ. Lịch hủy không dập nhắc; lịch người thân khác không dập nhắc. Không gửi email/SMS hoặc thay đổi lịch tự động.
- Link tái khám `/patient-appointments?profileId=<IdHoSoBenhNhan>&doctorId=<IdBacSi>&reason=<lý do encode>` điền đúng hồ sơ/lý do và lọc ca bác sĩ tương ứng. Các thông báo lịch hẹn/khám thông thường của Bệnh nhân có profileId và appointmentId/visitId trên /patient-appointments hoặc /patient-history. Có nút xem tất cả bác sĩ nếu chưa có ca phù hợp. Đây là nhắc xác nhận lịch, không tự suy ra ngày cắt chỉ từ văn bản.

#### Khắc phục đồng bộ giao diện và dữ liệu

- GET /api/patients/profiles bổ sung `ProfileIds: string[]` cho mỗi thẻ đại diện, gồm tất cả IdHoSoBenhNhan thuộc cùng cá nhân và tài khoản. usePatientHistory/usePatientBooking đọc profileId mỗi khi URL thay đổi, chỉ chọn ID có trong danh sách hoặc alias của chính tài khoản, ánh xạ về thẻ đại diện. ID lạ không được tự chọn. Điều này xử lý lượt khám mới có HS riêng mà danh sách hồ sơ đã gom nhóm.
- GET /api/patients/exam-histories giữ nguyên đầy đủ PascalCase: NhietDo/HuyetApTamThu/HuyetApTamTruong/NhipTim/NhipTho/CanNang/ChieuCao/TrieuChung/ChuanDoan/KetLuan. Frontend không biến lỗi tải lịch sử thành mảng rỗng giả; hiển thị mọi sinh hiệu, kể cả số 0. Parser kết luận chỉ bỏ hậu tố sơ đồ hợp lệ, không làm mất văn bản bác sĩ.
- Ba biểu đồ sinh hiệu dùng grid 1 cột mobile/3 cột từ lg, từng card nền slate-50/70, SVG h-36 có ngưỡng nét đứt, nhãn giá trị/ngày và trục Y.
- NotificationBell render popover bằng createPortal vào document.body, fixed z-[70]; Hook đo vị trí nút và panel, giới hạn tọa độ/kích thước theo viewport, cập nhật khi resize/scroll/nội dung đổi. Sidebar ưu tiên mở phía trên bên phải, Header ưu tiên bên dưới và lật khi thiếu chỗ. Click bên trong portal không bị xem là click ngoài; Escape/đánh dấu đọc/điều hướng giữ nguyên.
- Docker Desktop/Windows: Backend chạy `npm run dev -- --legacy-watch`, AI bật WATCHFILES_FORCE_POLLING để bind mount thay đổi được nạp lại. Đã nạp lại hai service ứng dụng để tránh API cũ gây triage 401/analytics 404; không tạo lại DB hoặc thay volume. Không đổi schema/DDL.

#### Giao diện công khai và nguồn tham khảo

- ClinicLogo là component SVG dùng chung (răng trắng, khung sky-700 bo góc, huy hiệu chữ thập teal-600), hỗ trợ className/ariaLabel. Header, Footer, Sidebar desktop/mobile, Login/Register và phiếu in dùng cùng biểu tượng, không tải ảnh ngoài.
- Năm vai trò nội bộ Bác sĩ/Y tá/Nhân viên/Admin/Chủ phòng khám dùng DashboardLayout độc lập. isInternalStaffRole và getActorWorkspace xác định đúng /doctor/overview, /nurse/overview, /staff/overview, /admin/overview, /owner/overview. PublicAccess chặn các trang /, /dich-vu, /su-kien và màn hình xác thực khi nhân sự đã đăng nhập, Navigate replace về workspace. useLogin ưu tiên workspace nội bộ, bỏ qua returnTo của bệnh nhân/trang công khai; khách/Bệnh nhân giữ luồng công khai và returnTo đặt lịch hợp lệ.
- Sidebar nội bộ không có liên kết Trang chủ; logo về workspace của actor. Sidebar Bệnh nhân vẫn có Trang chủ. Drawer mobile dùng cùng menu/logo, hỗ trợ Escape, giới hạn focus và đóng khi đổi trang; desktop giữ sidebar h-screen sticky top-0. Profile thực tế tại pages/auth/Profile.tsx: nội bộ dùng DashboardLayout, Bệnh nhân dùng Layout công khai; khách chuyển sang login. Layout công khai chỉ render workspace Đặt lịch khám cho Bệnh nhân. Thông báo nội bộ được giữ trong workspace hợp lệ, giữ query/mã đối tượng; Backend trả link Dashboard theo vai trò và link công khai cho Bệnh nhân, Frontend điều hướng trực tiếp, không còn helper đổi link cũ.

- Lỗi HTTP provider bổ sung `error.status` nếu là chuỗi khớp hoàn toàn `[A-Z0-9_]{1,40}`, ví dụ `HTTP 403 - SERVICE_DISABLED`. Chỉ đọc trường status trong body JSON tối đa 8KB, bỏ qua message/details/URL và mã sai mẫu. Log và detail 502 dùng cùng helper lọc; Backend cho phép hậu tố mã này trong mẫu lỗi an toàn để giao diện nhận được đầy đủ chẩn đoán.

- Top-bar có địa chỉ bên trái, giờ làm việc và hotline bên phải; logo/tên phòng khám chỉ ở Main Header. Bỏ nút Đặt hẹn cạnh Đăng nhập trên cả desktop/mobile; giữ ba tab công khai, workspace và Hồ sơ cá nhân → NotificationBell → Đăng xuất. Hai danh sách dịch vụ công khai/Chủ phòng khám dùng 15 mục/trang; sự kiện và tài khoản vẫn 10 mục/trang.
- Chẩn đoán lỗi AI: response 502 có thông điệp chuẩn kèm `(HTTP 400/401/403/404/429/5xx)` theo status thực, `(timeout)`, `(invalid_response)` hoặc `(connection_error)`. Không đưa URL, key, exception message hoặc hồ sơ vào detail. Backend chỉ giữ detail 502/503 đúng mẫu an toàn (câu chuẩn + mã allowlist), đọc body lỗi giới hạn 2KB và dùng thông báo chuẩn khi body sai/quá lớn. Lỗi cấu hình vẫn 503; không phát sinh dữ liệu AI thay thế.

- Thanh PaginationControls căn giữa theo cột: tổng mục/trang ở trên, nút Trước/số trang/Sau ở dưới. Carousel Trang chủ chỉ dùng 15 dịch vụ đầu tiên (4 thẻ/lượt, tối đa 4 lượt); /dich-vu vẫn dùng toàn bộ danh mục với 15 dịch vụ/trang.
- Chỉ phân tích lâm sàng và tư vấn triage chuyển tiếp lỗi cấu hình 503/provider 502. Không ghi AIKETQUA khi phân tích thất bại. Luồng in phiếu care-guide tổng hợp cục bộ, llmUsed=false, không phụ thuộc provider.

- Phân trang phía Frontend trên dữ liệu API hiện có, không đổi contract hoặc schema: Dịch vụ công khai và tab dịch vụ Chủ phòng khám 15 mục/trang; Sự kiện công khai và tab sự kiện Chủ phòng khám 10 mục/trang; bảng tài khoản Admin 10 mục/trang sau tìm kiếm/lọc vai trò/trạng thái. PaginationControls dùng chung hiển thị tổng mục, trang hiện tại/tổng trang, Trước/Sau và số trang rút gọn; ẩn khi không quá một trang. Hook giữ trang trong giới hạn khi dữ liệu thêm/sửa/xóa, reset trang 1 khi đổi tìm kiếm/bộ lọc; hai tab Chủ phòng khám có trang riêng. Trang công khai cuộn mượt lên đầu danh sách khi chuyển trang; tìm dịch vụ theo tên/mô tả.
- Tương thích dữ liệu cũ: trạng thái triage hiển thị mã fallbackReason khi metadata.llmUsed=false và có lý do khác missing_key (bao gồm missing_api_key/provider_error), giúp nhận diện cấu hình hoặc kết nối. Cảnh báo emergency_rules vẫn ghi rõ không chờ AI và kèm mã; missing_key dùng nhãn chưa cấu hình, kết quả LLM thành công giữ tên model.

- Header/Top-bar dùng navy #041b3d/#062451, địa chỉ bên trái, badge giờ vàng và hotline bên phải ở Top-bar, không lặp tên phòng khám; workspace teal ở Main Header, không có CTA Đặt hẹn trong cụm tài khoản; hotline chỉ ở Top-bar và nội dung liên hệ, không có pill trùng trên Main Header; giữ avatar → thông báo → đăng xuất. Hero tràn viền gradient navy, cột trái giới thiệu và hai CTA theo vai trò; cột phải là banner sự kiện tự chuyển 5 giây, thay khung liên hệ/khiên cũ. Các section dưới Hero giới hạn max-w-7xl. Không thêm thành tích/chứng nhận giả.
- Trang chủ và trang đặt lịch căn giữa, không dành khoảng trống cho dock bên phải. Giữ PatientTriageWidget độc lập ở góc dưới phải; không còn thanh hỗ trợ trực tuyến hoặc event mở từ dock.
- Ngay dưới Hero là section nền trắng `Về [Tên phòng khám]`: giới thiệu động, tối đa 5 liên kết dịch vụ và ảnh đầu tiên có HinhAnh trong dịch vụ/sự kiện; không có ảnh thì dùng icon dự phòng. Khung ảnh viền sky-600 kèm quy trình đặt lịch/thăm khám/theo dõi. Banner Hero có min-w-0 và break-words để không cắt nội dung dài.
- Tiêu đề Dịch vụ/Trải nghiệm căn giữa, in hoa và có 5 chấm cam trang trí. Dải trải nghiệm nền slate-50, thẻ dịch vụ ảnh 16:10, giá teal-700, đặt lịch giữ defaultReason. Sự kiện chỉ ở cột phải Hero, không có section lặp ở cuối Home; /su-kien giữ danh sách công khai và phân trang.
- Banner Hero chỉ dùng 5 sự kiện đầu danh sách API (đã sắp ThoiGianBatDau giảm dần), khai báo HERO_EVENT_BANNER_LIMIT=5; events đầy đủ vẫn phục vụ /su-kien. Banner dùng MediaImage, fallback icon khi thiếu ảnh, nhãn Sự kiện & Ưu đãi, chỉ số slide, tiêu đề, thời gian, mô tả ngắn và CTA. Có ít nhất hai sự kiện thì đổi mỗi 5000ms; rê chuột hoặc focus bên trong tạm dừng, chỉ chạy lại khi cả hai kết thúc. Trước/Sau và chấm chọn slide hoạt động độc lập; có liên kết Xem tất cả sự kiện. Click nội dung/banner gọi handleEvent: khách qua login?returnTo, Bệnh nhân đặt lịch với lý do sự kiện, nhân sự tới /su-kien. Không có sự kiện thì dùng banner chăm sóc định kỳ và liên kết /dich-vu. Timer chỉ bật ở Home và được dọn khi rời trang.
- Helper provider dùng chung cho triage, phân tích lâm sàng: AI_PROVIDER hỗ trợ gemini/vertex/vertex-express/openai/openai-compatible. AI_API_KEY ưu tiên, trống thì dùng GEMINI_API_KEY rồi GOOGLE_API_KEY; AI_MODEL dự phòng từ LLM_MODEL. Endpoint mặc định chỉ dựa trên provider: gemini dùng `https://generativelanguage.googleapis.com/v1beta` cho mọi tiền tố key (AQ./AIza); vertex/vertex-express dùng `https://aiplatform.googleapis.com/v1/publishers/google` khi AI_BASE_URL trống. Base tùy chỉnh được giữ nguyên. Ba provider Google gửi `{base_url}/models/{model}:generateContent`, dùng header x-goog-api-key, không truyền key qua query; payload gồm systemInstruction, contents, generationConfig. HTTP lỗi/timeout chỉ log provider, mã HTTP hoặc tên loại lỗi, không log URL, key, exception message hay payload. Tham khảo [Google Cloud Express REST API](https://docs.cloud.google.com/gemini-enterprise-agent-platform/reference/express-mode/api-reference).

- Thiết kế tham khảo nhịp section, danh mục và luồng đặt lịch tại [Nha khoa Kim](https://nhakhoakim.com/); không sao chép thương hiệu, nội dung, bác sĩ, giải thưởng hay đánh giá của họ. Nội dung phòng khám/dịch vụ/sự kiện lấy từ PostgreSQL qua useClinic, thiếu dữ liệu hiển thị fallback rõ ràng. Home có Hero hai cột với banner sự kiện, dải thông tin trải nghiệm/quy trình và dịch vụ ảnh 16:10. Dải vô trùng là nội dung nhắc trao đổi quy trình với phòng khám, không phải chứng nhận đã được kiểm định. Không bịa thống kê hoặc nhân sự.
- Header một hàng desktop, hamburger mobile, workspace theo vai trò, avatar/thông báo/đăng xuất giữ nguyên. Khách chỉ có Đăng nhập ở cụm tài khoản; Bệnh nhân có workspace Đặt lịch khám. CTA đặt lịch giữ ở Hero/danh mục dịch vụ. ServicesPage/EventsPage dùng Hook điều hướng và utility giá/ngày chung, chỉ Tailwind v4, không có CSS mới ngoài quy tắc in ở index.css.
- Tham khảo tín hiệu cảnh báo từ [NHS Dental abscess](https://www.nhs.uk/conditions/Dental-abscess/) và [SDCEP](https://sdcepdentalprescribing.nhs.scot/guidance/bacterial-infections/dental-abscess/); nhắc khai báo bệnh/thuốc/dị ứng theo [Ontario Dental Association](https://www.oda.ca/oral-health-basics/oral-health-risk-factors/prescription-drugs/). Các nguồn không thay thế quy trình chuyên môn tại cơ sở; tính năng cần được bác sĩ đánh giá trước khi dùng thực tế.

## 7. Nguyên tắc AI, Bảo mật & Kiểm thử

- **AI Safety:** Kết quả AI phải gắn nhãn rõ ràng là nội dung hỗ trợ tham khảo; AI không bịa dữ liệu bệnh nhân; kết hợp rule-based threshold (ngưỡng sinh hiệu bất thường) và LLM phân tích; AI lỗi không làm mất dữ liệu lâm sàng bác sĩ/y tá đã nhập.
- **Security:** Mật khẩu hash bằng `bcrypt`; secrets/API key lưu qua `.env` (không commit lên Git); kiểm tra xác thực và phân quyền theo `VaiTro` ở Backend.
- **Testing:** Kiểm thử đủ các luồng Use Case, đặc biệt case **1 bệnh nhân khám nhiều lần** đảm bảo không ghi đè chẩn đoán cũ, và đánh giá AI bằng bộ dữ liệu giả lập (synthetic data) theo các tiêu chí Factuality, Consistency, Evidence grounding.

### 6.9. Đồng bộ không gian nội bộ và thông báo (02/12/2026)

- Tổng quan là tab đầu tiên của đúng 5 vai trò nội bộ, cũng là đích đăng nhập mặc định: /doctor/overview, /nurse/overview, /staff/overview, /admin/overview, /owner/overview. Bệnh nhân/khách không có tab này. Route /doctor/history và /nurse/history chỉ cho đúng vai trò; sidebar đánh dấu theo pathname chính xác, không tô sáng đồng thời tab cha.
- GET /api/overview yêu cầu JWT và requireRoles nội bộ; không nhận vai trò/tài khoản/phạm vi từ query. Route → Controller → overviewService → PostgreSQL chỉ SELECT, no-store. Trả {metrics:[{label,value}],listTitle,shortcut,items:[{id,title,subtitle,link}]}.
- Tổng quan Bác sĩ: tổng ca/chờ đo/chờ khám/hoàn thành hôm nay theo đúng phân công, tổng đã hoàn thành trong lịch sử, tối đa 8 ca đã đo chưa hoàn thành theo giờ tăng dần. Y tá: bốn số lượng hôm nay và tối đa 8 lượt chưa đo chưa hoàn thành. Các đường dẫn giữ mã lượt/hồ sơ để mở đúng người.
- Nhân viên: số lịch Đã đặt toàn bộ, số đã xác nhận hôm nay, số ca hôm nay, số ca Hoạt động còn chưa kết thúc; tối đa 8 lịch chờ mới nhất. Dùng chung utils/bookingTimestamp.js với GET appointments/manage: đọc các cột thời điểm tùy chọn qua to_jsonb, không đòi hỏi thêm cột/DDL.
- Admin: tổng tài khoản, Hoạt động, Khóa, phân bố từng vai trò và tối đa 8 tài khoản cập nhật gần nhất. Chủ phòng khám: lượt hoàn thành và tỷ lệ hoàn thành/hủy trong hôm nay cùng 29 ngày trước đó, tổng nhân sự Hoạt động thuộc 5 vai trò nội bộ, dịch vụ Hiển thị, sự kiện Hiển thị trong thời gian áp dụng (mốc trống không giới hạn). Mẫu số 0 trả 0%, không số liệu giả.
- Pill Bác sĩ tách biệt: Chờ đo sinh hiệu = chưa đo/chưa hoàn thành; Chờ khám = đã đo/chưa hoàn thành; Hoàn thành = đã hoàn thành. Tổng ba nhóm bằng Tất cả, không tính lượt hủy; counts theo phạm vi và từ khóa trước lọc trạng thái.
- GET examination/patient khử trùng tiền sử trên toàn nhóm cùng cá nhân bằng DISTINCT ON (LOWER(TRIM(TenBenh)), COALESCE(TrangThai,'')), giữ ThoiDiemMac mới nhất NULLS LAST rồi IdTienSuBenh DESC. Hai accordion Tiền sử bệnh (N) và Lịch sử khám trước (N) có ChevronDown/Up, mặc định đóng, dùng disclosure native hỗ trợ bàn phím.
- Dữ liệu QA: đã DELETE 21 bản ghi TIENSUBENH trùng của tài khoản có tiền tố chính xác qa_full_20261201_ trong transaction, giữ một bản mới nhất theo bệnh/trạng thái/cùng cá nhân; phân biệt bản thân và từng người thân theo tên/quan hệ. Không sửa bản ghi khác hay schema.
- Nhân viên bỏ hoàn toàn tìm kiếm mã ca/ghi chú; dropdown Bác sĩ nằm trong header Ngày làm việc cạnh chọn ngày và Plus. Tab duyệt lịch kết hợp ngày, bác sĩ và pill; tìm tên bệnh nhân/mã HS/SĐT vẫn giữ. GET manage bổ sung IdBacSi cho bộ lọc; phân trang reset khi đổi bác sĩ.
- Trạng thái thông báo lưu localStorage bằng clinic_notif_read_<IdTaiKhoan.trim()> (tối đa 1.000 ID) và clinic_notif_seen_at_<IdTaiKhoan.trim()> (epoch milliseconds). Đã đọc nếu có ID trong danh sách đã đọc; khóa seen_at cũ chỉ giữ cho dữ liệu trình duyệt, không còn dùng để đếm; logout chỉ xóa session token/user, giữ cả hai khóa. Chỉ bấm mở chuông mới đánh dấu các ID đang có; thông báo đến sau đó vẫn chưa đọc dù popover còn mở. Không dùng watermark timestamp để suy ra đã đọc. Các tài khoản có namespace riêng; vẫn không đồng bộ giữa thiết bị.
- Tương thích trạng thái trình duyệt cũ: đọc danh sách clinic-notifications:read:<accountId>, chuẩn hóa ID visit cũ và bỏ hậu tố timestamp trước khi lưu lại dưới khóa mới. Đây là chuyển đổi dữ liệu đã đọc, không giữ lại luồng sinh ID biến động. Các nhắc hạn hủy theo cửa sổ thời gian riêng vẫn giữ ID nghiệp vụ đã đặc tả.
- Nút Xác Nhận Đặt Lịch nằm ngay tiêu đề Bước 2, cạnh tóm tắt ca đang được chọn (giờ/ngày/bác sĩ), không còn nút xác nhận cuối danh sách. Chỉ lấy ca đang khớp bộ lọc để tóm tắt và đặt.
- Toast toàn cục: utils/toastBus.ts → hooks/useToasts.ts → components/common/ToastViewport.tsx, portal document.body ở bottom-24/right-6/z-[80], tối đa 3, tự ẩn sau 4.000ms và đóng bằng X. Thành công teal, cảnh báo amber, lỗi red. Dùng cho đặt/đổi/hủy lịch, hồ sơ/người thân/bệnh nền, profile/avatar/mật khẩu, sinh hiệu/chẩn đoán, tài khoản và quản lý phòng khám/ca. Bỏ state/banner mutation cũ; lỗi tải ban đầu và cảnh báo nghiệp vụ vẫn giữ khi cần. Form hồ sơ người thân/bệnh nền chuyển sang usePatientHistoryForms, không gọi API trong JSX.
- PUT /api/profile/password (JWT): body {currentPassword,newPassword}; kiểm tra bcrypt hiện tại, mật khẩu mới khác cũ, ít nhất 8 ký tự, tối đa 72 byte UTF-8. Chỉ cập nhật hash và ThoiDiemCapNhat của tài khoản trong JWT, UPDATE có điều kiện hash cũ/trạng thái để tránh ghi đè đồng thời. Sai dữ liệu/mật khẩu cũ trả 400, thay đổi đồng thời 409. Không trả/log mật khẩu/hash; không thay schema hay tự thu hồi JWT đã cấp. Profile hiển thị form xác nhận mật khẩu, phản hồi bằng Toast.

### 6.10. Đánh giá sinh hiệu ba mức và nội dung AI nha khoa

- FastAPI /analyze giữ canhBaoSinhHieu, bổ sung level bắt buộc safe/warning/danger và mở rộng mucDo thành An toàn/Lưu ý/Cảnh báo tương ứng; giữ chiSo/giaTri/moTa. Đánh giá mọi chỉ số đã đo, kể cả bình thường, với giaTri có đơn vị; không biến số 0 hay chỉ số thiếu thành bình thường. DuLieu thiếu là warning, BMI chưa tính được do phép đo sai là danger.
- Ngưỡng theo phân loại cấu hình đồ án cho người trưởng thành: nhiệt độ 36,1–37,2 safe, ngoài khoảng này nhưng 35,5–<38 warning, dưới 35,5 hoặc từ 38 danger. Huyết áp safe khi đủ cặp 90–119/60–79; 120–139 hoặc 80–89 warning; từ 140 tâm thu hoặc 90 tâm trương, dưới 90 tâm thu hoặc 60 tâm trương, hoặc tâm trương >= tâm thu là danger. Cặp thiếu không được safe.
- Nhịp tim safe 60–100, warning 50–59/101–119, danger dưới 50/từ 120; nhịp thở safe 12–20, warning 10–11/21–24, danger dưới 10/từ 25. BMI safe 18,5–<23, warning dưới 18,5 hoặc 23–<25, danger từ 25. Phân loại chỉ số không xác nhận an toàn/đủ điều kiện thủ thuật và không tự xác lập cấp cứu/chẩn đoán; trẻ em/thai kỳ cần bảng riêng do bác sĩ đối chiếu.
- Backend kiểm tra level/mucDo cùng các trường cảnh báo trước khi lưu AIKETQUA; không lưu đánh giá vào cột/bảng mới. Frontend hiển thị khối Đánh giá sinh hiệu đối chiếu chuẩn Bộ Y tế trong ClinicalAIPanel với An toàn teal, Theo dõi amber, Nguy hiểm red; có nhãn không thay quyết định thủ thuật. Payload phân tích mới có đánh giá; kết quả lịch sử trong DB giữ nguyên, không giả tạo đánh giá khi chỉ tải nội dung cũ.
- TOMTAT tối đa 4 gạch đầu dòng: hành chính; lý do/triệu chứng/mức độ; tên bệnh nền/dị ứng và trạng thái; một lượt gần nhất có chẩn đoán/kết luận đã bỏ hậu tố [R1:...] bằng cùng quy tắc tương thích dữ liệu cũ. Không lặp ghi chú dài.
- PHANTICH đánh giá sẵn sàng can thiệp theo bất thường, cần kiểm chứng ngay khi có danger, nêu khả năng sai số đo/rối loạn huyết động khi tâm trương >= tâm thu hoặc nhịp tim dưới 50. Đối chiếu tiền sử huyết áp/đái tháo đường/dị ứng với kế hoạch nha khoa, không tự kê thuốc. Không lặp bảng ngưỡng hoặc toàn bộ sinh hiệu. Kết thúc đúng một câu: Nguồn đối chiếu: Hướng dẫn chuyên môn khám, chữa bệnh của Bộ Y tế Việt Nam (áp dụng cho người trưởng thành).
- CANHBAO có 2–4 gạch đầu dòng hành động: kiểm chứng phép đo, lưu ý thuốc tê/co mạch/dị ứng, đường huyết/đông máu/nhiễm trùng, tư thế ghế khi buồn nôn/nôn; cuối cùng là câu bác sĩ đối chiếu trực tiếp. Không copy lời đánh giá định lượng hay phân tích.
- Giữ nguyên kiểm tra sorted(splitlines()) và thứ tự TOMTAT/PHANTICH/CANHBAO trong llm_service; LLM chỉ hoán vị dòng nguồn, không thêm/bớt hoặc đổi khối. Dòng hành chính giữ cục bộ; không thêm fallback, không đổi cấu hình key/provider hay schema PostgreSQL.

### 6.11. Lịch vừa đặt và thông báo Bệnh nhân

- GET /api/appointments trả thêm ThoiDiemDat, cùng biểu thức utils/bookingTimestamp.js với GET manage; ORDER BY bookingTimestamp DESC NULLS LAST, c.IdChiTietLD DESC. Khác manage, lịch cá nhân không ưu tiên trạng thái. Giữ giới hạn IdTaiKhoan từ JWT. Các cột thời điểm tùy chọn vẫn đọc qua to_jsonb, không tạo cột; timestamp cập nhật là dự phòng, không coi là thời điểm tạo gốc bất biến.
- Lịch Hẹn Đã Đặt giữ nguyên thứ tự API qua các tab/lọc; sau POST thành công tải lại danh sách, không sắp theo ngày khám. ThoiDiemDat là chuỗi giờ Việt Nam YYYY-MM-DDTHH:mm:ss.ffffff hoặc null.
- Backend notificationService tạo thông báo Bệnh nhân cho Đã đặt, Đã xác nhận, Đang khám, Hoàn thành có kết luận, Đã hủy; Frontend notificationService chỉ tải dữ liệu, không tạo thông báo nghiệp vụ trong Component/Service HTTP.
- Lịch Đã đặt có tiêu đề Đặt lịch thành công · Chờ xác nhận, tên người khám đúng bản thân/người thân, ngày giờ DD/MM/YYYY HH:mm và BS. <Tên>. ID patient-status-<IdChiTietLD>-Đã đặt ổn định; link /patient-appointments kèm appointmentId và profileId để giữ chọn hồ sơ tương ứng. Giữ JWT/quyền sở hữu và trạng thái đã đọc bền vững.
- Axios phát notifications-updated ngay sau POST/PUT/PATCH/DELETE thành công, bao gồm POST appointments; chuông tải lại ngay và cập nhật badge. Không bắn sự kiện trùng tại page/hook, không thay cơ chế đánh dấu đã xem khi mở.

### 6.12. Timeline thông báo và hủy lịch đã xác nhận

- Backend bỏ toàn bộ priority và ưu tiên trạng thái khi lấy/hợp nhất thông báo: timestamp mới nhất trước cho mọi vai trò, tối đa 20 mục từ Backend. Frontend notificationService hợp nhất thêm nhật ký cá nhân của Bệnh nhân rồi sắp bằng epoch timestamp giảm dần (đúng cả offset), không nhóm theo trạng thái/ngày khám/category. Nhật ký riêng tối đa 20; nguồn Bác sĩ/Y tá/Nhân viên hợp nhất thêm queue/schedules nên không giới hạn tổng ở 40.
- Nhật ký localStorage clinic_notif_activity_<IdTaiKhoan.trim()> chỉ chứa ID duy nhất, timestamp ISO, mô tả hoạt động chung và link /profile hoặc /patient-history, không lưu tên bệnh/số đo/mật khẩu/token. Ghi sau HTTP mutation thành công cho cập nhật profile/avatar/đổi mật khẩu, xóa ảnh thư viện, thêm/sửa/xóa hồ sơ người thân và tiền sử. Không ghi khi thất bại, không xóa khi logout; phạm vi theo tài khoản và thiết bị.
- Axios giữ actor trong WeakMap theo config request để response chậm không ghi nhầm nhật ký cho tài khoản vừa đăng nhập khác. Chỉ ghi nhật ký trước notifications-updated, tuyệt đối không đánh dấu đọc trong mutation. Key read và namespace cũ vẫn được giữ.
- Nhân viên: pending có ID staff-pending-<CT>; confirmed có staff-confirmed-<CT>, tiêu đề Đã xác nhận lịch hẹn · <Tên>, message ngày/giờ/BS. PUT status thành công chỉ phát notifications-updated; ID confirmed chưa đọc đến khi người dùng bấm mở chuông. Đã xóa markOwnNotificationRead và notification-read-changed.
- Hủy và đổi lịch tách riêng ở Backend: cancellableStates gồm Đã đặt/Chờ duyệt/Đã xác nhận; editableStates chỉ Đã đặt/Chờ duyệt. Cả hai kiểm tra quyền sở hữu/khóa lịch và còn ít nhất 6 giờ theo Asia/Ho_Chi_Minh; đúng 6 giờ vẫn được. Còn dưới 6 giờ, đã qua giờ khám hoặc trạng thái Đang khám/Hoàn thành/Đã hủy trả 400 khi hủy. Đã xác nhận vẫn không được đổi ca.
- usePatientBooking.canCancelAppointment dùng trạng thái cùng mốc 6 giờ để render nút Hủy lịch, kiểm tra lại Date.now trước gọi API; hết hạn và trạng thái không hợp lệ ẩn nút, không giữ nút disabled cũ. Nhắc hạn hủy bổ sung cả lịch đã xác nhận, không quảng bá quyền đổi ca cho lịch này. Backend vẫn quyết định cuối cùng.

### 6.13. Yêu cầu đổi ca Bác sĩ và duyệt Nhân viên

- Không thêm bảng/cột hay DDL. shiftChangeUtils mã hóa một yêu cầu mới nhất trong hậu tố GhiChu dạng newline+[SC:<JSON array gọn>]. Mảng chứa mã trạng thái/action, ID bác sĩ yêu cầu, revision ngẫu nhiên, mốc đề xuất, reason, staffNote, mốc ca gốc. Mốc gọn YYYYMMDDHHmmHHmm; pending/approved/rejected/cancelled, reschedule/suspend được giải mã thành YeuCauDoiLich. Ghi chú gốc được giữ nguyên, không cắt tự động; tổng tối đa 255 ký tự PostgreSQL, vượt trả 400 và yêu cầu rút gọn. Thẻ hỏng bị ẩn khỏi ghi chú thường; API không cho người dùng chèn thẻ bằng ô ghi chú.
- GET /api/schedules thêm SoLichDat (chỉ Đã đặt/Đã xác nhận/Đang khám), GhiChu đã bỏ thẻ; YeuCauDoiLich chỉ có cho JWT nội bộ phù hợp. Public/Bệnh nhân nhận null, không lộ reason/staffNote. JWT được gửi thì phải hợp lệ; không gửi vẫn đọc lịch công khai. Bác sĩ gọi GET này luôn giới hạn IdBacSi của mình.
- GET /api/schedules/mine: JWT Bác sĩ, trả ca thuộc bác sĩ và ca có quyết định cho chính người yêu cầu (kể cả sau khi đổi bác sĩ thay thế). GET /api/schedules/manage: JWT Nhân viên/Admin/Chủ phòng khám trả ca toàn phòng khám với yêu cầu đã giải mã. Các route bảo vệ khai báo trước route động.
- POST /api/schedules/:id/change-request: JWT Bác sĩ; body {action,reason,newDate?,newStart?,newEnd?}. Ca phải thuộc người gửi (403), chưa bắt đầu (400), chưa pending (409). Reschedule cần giờ tương lai và bắt đầu trước kết thúc. Không tin doctorId/status do client gửi; giữ bác sĩ gốc và revision để thông báo lần yêu cầu sau có ID mới.
- DELETE /api/schedules/:id/change-request: JWT Bác sĩ, chỉ ca của mình còn pending; giữ metadata với status=cancelled và revision randomBytes(4) mới, giữ ghi chú gốc và giới hạn 255 ký tự, cập nhật NguoiCapNhat/timestamp. Không sửa trạng thái ca, giờ trực hay bác sĩ. Người khác 403, không còn pending 409; được gửi yêu cầu mới sau cancelled nếu ca còn hợp lệ.
- PUT /api/schedules/:id/change-request/resolve: JWT Nhân viên/Admin/Chủ phòng khám; body {decision:approve|reject,mode?:reschedule|suspend|reassign,NgayLamViec?,GioBatDau?,GioKetThuc?,IdBacSi?,staffNote?}. Reject giữ nguyên ca. Approve reschedule/suspend chỉ khi không có lịch hẹn hoạt động (409 nếu có); dời giờ phải tương lai, không trùng ca Hoạt động của bác sĩ. Reassign giữ ngày/giờ, yêu cầu bác sĩ thay thế khác bác sĩ hiện tại, đang Hoạt động và không trùng ca.
- Mọi ghi yêu cầu chạy transaction, cùng advisory lock với quản lý ca, FOR UPDATE ca; đếm lại lịch hoạt động bằng SELECT riêng sau khi đã khóa để tránh snapshot cũ khi bệnh nhân đặt đồng thời. Ghi GhiChu/NguoiCapNhat/ThoiDiemCapNhat=NOW AT TIME ZONE Asia/Ho_Chi_Minh trong transaction. Lỗi rollback cả dữ liệu ca và trạng thái yêu cầu. Sửa ca thông thường giữ metadata và không cho đổi trường phân công/thời gian/trạng thái khi còn pending.
- Sidebar Bác sĩ thêm CalendarDays Lịch làm việc, route /doctor/schedules bảo vệ đúng vai trò. Thanh lọc một hàng chỉ có Hôm nay, calendar date luôn hiện, trạng thái yêu cầu và icon RefreshCw; màn hình hẹp cuộn ngang thanh lọc. Mặc định ngày Việt Nam hôm nay; chọn ngày lọc ngay, nút Hôm nay đặt lại ngày và nổi bật khi ngày khớp. Bỏ hoàn toàn mode all/custom, tab Chọn ngày và nút Tất cả ca; không có Sắp tới. Refresh gọi lại GET /api/schedules/mine, disabled và xoay khi tải. Deep link scheduleId được đối chiếu danh sách sau khi tải để đặt date đúng NgayLamViec và xóa bộ lọc trạng thái, giúp thẻ hiển thị/highlight. ID không thuộc danh sách không làm thay đổi ngày. Request cũ không ghi đè dữ liệu sau khi đổi URL hoặc rời trang.
- Gửi yêu cầu reschedule hoặc suspend chỉ ghi GhiChu/NguoiCapNhat/ThoiDiemCapNhat; tuyệt đối không sửa TrangThai, IdBacSi hay ngày/giờ khi pending. Ca Hoạt động vẫn Hoạt động tới lúc Nhân viên duyệt. Không tự sửa lại trạng thái những ca Tạm ngưng đã lưu từ trước.
- Modal Bác sĩ dùng nền phủ mờ, hộp thoại max-w-lg bo tròn, tóm tắt ngày/giờ/phòng khám và tình trạng đặt chỗ trên nền sky nhạt. Hướng dẫn trung tính nêu rõ ca chưa thay đổi trước khi duyệt; form có lý do và giờ đề xuất, nút Hủy/Gửi yêu cầu, Toast phản hồi. Ca quá giờ không gửi mới.
- Nhân viên có tab thứ ba Yêu cầu đổi lịch với badge pending, thẻ ca gốc/đề xuất/lý do/cảnh báo đặt chỗ và modal duyệt hoặc từ chối. Ca có bệnh nhân gợi ý mặc định reassign. Query ?tab=shift-requests&scheduleId=... mở đúng tab và làm nổi bật thẻ.
- Thông báo pending tới Nhân viên, approved/rejected tới bác sĩ yêu cầu gốc, link /staff?tab=shift-requests&scheduleId=... hoặc /doctor/schedules?scheduleId=.... ID gồm mã ca+revision+trạng thái, sắp timestamp giảm dần và chưa đọc đến lần bấm mở chuông. Ghi dữ liệu phát notifications-updated; không tự đánh dấu đọc, kể cả dữ liệu đến khi popover mở. Poll 45 giây vẫn là cơ chế cập nhật giữa các phiên trình duyệt, không có WebSocket/SSE.
- Tổng quan Nhân viên thêm metric Yêu cầu đổi lịch chờ duyệt và tối đa 8 lối tắt yêu cầu pending, bên cạnh lịch hẹn chờ duyệt; phạm vi toàn phòng khám. Overview component hiện có render cùng DTO metrics/items, không cần trang riêng.
- Nhật ký localStorage Bệnh nhân bổ sung cập nhật lịch khám (PUT /appointments/:id) để lần đổi ngày/giờ cùng trạng thái vẫn có thông báo mới, không đẩy lại trạng thái đã đọc của thông báo cũ. Logout giữ các key localStorage, không ghi secret/hồ sơ vào nhật ký.
- Chuông Bác sĩ tải song song GET /api/examinations/queue?all=true (Backend giới hạn đúng bác sĩ JWT) và GET /api/schedules/mine, tổng hợp bằng utility thuần rồi sắp thời điểm giảm dần. Hàng đợi bổ sung Timestamp ISO +07:00 từ GREATEST thời điểm cập nhật lịch đặt/hồ sơ/ca trực, không lấy giờ giả. Lượt Đã xác nhận/Đang khám có hai tiêu đề sẵn sàng khám hoặc chờ sinh hiệu; lượt Hoàn thành dẫn /doctor/history; tất cả giữ appointmentId/profileId. Yêu cầu pending/approved/rejected/cancelled dẫn /doctor/schedules với ID gồm revision/trạng thái; chỉ báo yêu cầu của người gửi gốc. Nhật ký cá nhân Bác sĩ bổ sung cập nhật hồ sơ/ảnh và đổi mật khẩu; giữ quy tắc chỉ mở chuông mới đánh dấu đã đọc.
- Parser query chấp nhận tab=shift-requests. Nhân viên đồng bộ tab khi URL thay đổi ngay trên /staff; ShiftRequestsPanel nhận highlightedScheduleId, viền amber và tự cuộn giữa thẻ yêu cầu. Highlight ca thông thường chỉ hoạt động trong tab schedules.
- ManagementModal dùng hộp thoại flex max-h 90vh, overflow-hidden; Header shrink-0 nằm ngoài Body min-h-0 flex-1 overflow-y-auto. Chỉ nội dung body cuộn, không dùng sticky header trong cùng vùng cuộn; giữ portal, focus, Escape và nút X. Gỡ prop compact và các kiểu bố cục cũ.
- Thẻ yêu cầu tách Ca trực hiện tại và Đề xuất thay đổi của Bác sĩ, có badge đặt chỗ/trạng thái, lý do và phản hồi. Modal Nhân viên có tóm tắt Bác sĩ/ca gốc/đề xuất/lý do/đặt chỗ, ghi chú trung tính và cảnh báo amber khi có hẹn; lúc đó dropdown chỉ cho đổi bác sĩ thay thế. Form riêng có nút Hủy và Xác nhận duyệt (teal) hoặc Xác nhận từ chối (red), Backend vẫn kiểm tra lại số hẹn và transaction trước ghi.
- Chuông Nhân viên tải song song /api/notifications và /api/schedules/manage; utility staffShiftNotifications thay thế thông báo shift-request từ nguồn Backend để không trùng, bao gồm pending/approved/rejected/cancelled. ID staff-shift:<IdLichLamViec>:<revision>:<status> ổn định theo trạng thái; tiêu đề Yêu cầu đổi lịch / Đã duyệt yêu cầu đổi lịch / Đã từ chối yêu cầu đổi lịch kèm tên bác sĩ hiện tại của ca. Giữ link /staff?tab=shift-requests&scheduleId=..., timestamp cập nhật thật, hợp nhất newestNotifications; mutation phát notifications-updated nên kết quả duyệt/từ chối hiện ngay và chưa đọc tới lần mở chuông. Metadata vẫn chỉ lưu yêu cầu mới nhất của mỗi ca, không phải nhật ký mọi lần yêu cầu.

### 6.14. Giữ thông báo kết quả thao tác cho sáu vai trò

- cancelled là mã trạng thái thứ tư (index 3) trong metadata đổi ca; ba mã cũ giữ nguyên. UI có nhãn và bộ lọc Đã hủy. Hủy yêu cầu chỉ ghi metadata cancelled với revision mới, không sửa trạng thái/giờ/bác sĩ của ca và không xóa ghi chú gốc. Bác sĩ được gửi yêu cầu tiếp nếu ca vẫn chưa bắt đầu; chỉ pending chặn trùng. Metadata vẫn chỉ chứa yêu cầu mới nhất, không lưu toàn bộ các lần trước.
- doctorNotifications tạo Đã hủy yêu cầu đổi lịch với ID shift:<mã ca>:<revision>:cancelled, tóm tắt ca/lý do yêu cầu vừa hủy (không có ô lý do hủy riêng). staffShiftNotifications tạo Bác sĩ đã hủy yêu cầu đổi lịch · BS. <Tên> với ID staff-shift:<mã ca>:<revision>:cancelled. Timestamp và deep link giữ theo ca, thông báo chưa đọc tới khi mở chuông.
- Chuông Y tá tải GET /api/examinations/queue?all=true, utility thuần nurseNotifications nhận ngày Việt Nam: lượt hôm nay Đã xác nhận/Đang khám chưa có sinh hiệu tạo nurse-vitals-<CT> (warning, Chờ đo sinh hiệu); lượt đã đo tạo nurse-vitals-done-<CT> (success, Đã ghi nhận sinh hiệu) kể cả ngày trước/đã hoàn thành. Link /nurse hoặc /nurse/history cho lượt Hoàn thành, giữ appointmentId/profileId và Timestamp cập nhật thật từ queue. Nguồn queue vẫn tuân thủ quyền hiện hành và không trả lượt hủy.
- API notifications Nhân viên lấy 15 lịch gần nhất thuộc Đã đặt/Đã xác nhận/Đã hủy theo GREATEST(d.ThoiDiemCapNhat, thời điểm cập nhật chi tiết nếu có) giảm dần. Cột tùy chọn của CHITIETLICHDAT được đọc bằng to_jsonb, không thêm cột/DDL. Lượt hủy có ID staff-cancelled-<CT>, tiêu đề Đã hủy lịch hẹn · <Tên bệnh nhân>, type info và link /staff?tab=appointments&appointmentId=...; timestamp ISO +07:00. Controller giữ no-store và chuẩn hóa timestamp.
- Nhật ký clinic_notif_activity_<IdTaiKhoan.trim()> áp dụng cả Bác sĩ, Nhân viên, Y tá, Bệnh nhân, Admin, Chủ phòng khám. Mọi vai trò ghi cập nhật profile/avatar/đổi mật khẩu; Bệnh nhân giữ hồ sơ/người thân/tiền sử và đổi lịch; Nhân viên ghi tạo/cập nhật ca; Admin ghi tạo/cập nhật/xóa tài khoản; Chủ phòng khám ghi thông tin phòng khám, thêm/cập nhật/xóa dịch vụ/sự kiện, kể cả khi ẩn mục. Thông báo hoạt động dùng mô tả chung, link danh sách/tab hợp lệ, không lưu ID bản ghi bị xóa, mật khẩu/token hay nội dung hồ sơ.
- Axios chỉ ghi nhật ký sau mutation thành công, giữ actor tại thời điểm gửi để tránh ghi nhầm sau đổi tài khoản; sau đó phát notifications-updated đúng một lần cho mọi thao tác, kể cả thao tác không có nhật ký riêng. Không phát trùng trong helper/page. Tất cả nguồn hợp nhất readNotificationActivities qua newestNotifications; không tự đánh dấu đọc. Nhật ký tối đa 20 hoạt động/tài khoản/trình duyệt, giữ khi logout và sau xóa đối tượng; không phải lịch sử thông báo tập trung hay lưu vô hạn trên server. Cập nhật từ phiên khác qua poll 45 giây.
