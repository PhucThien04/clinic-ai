# Hệ thống Quản lý Phòng Khám Nha Khoa Đức Tín

Đặc tả nghiệp vụ, schema và API: [PROJECT_SPEC.md](./PROJECT_SPEC.md). Quy ước phát triển: [AGENTS.md](./AGENTS.md).

## Công nghệ và kiến trúc

ClinicLogo SVG nha khoa được dùng đồng nhất trên Header/Footer, Sidebar Dashboard, Login/Register và phiếu khám in. Biểu tượng hiển thị độc lập với ảnh ngoài, rõ nét trên nền sáng/tối.

Bác sĩ, Y tá, Nhân viên, Admin và Chủ phòng khám làm việc trong DashboardLayout riêng; đăng nhập hoặc mở trang công khai sẽ chuyển về workspace tương ứng /doctor, /nurse, /staff, /admin/users, /owner/clinic. Sidebar nội bộ không có Trang chủ, logo về workspace; Profile vẫn ở Dashboard. Khách và Bệnh nhân dùng giao diện công khai, Bệnh nhân giữ liên kết Trang chủ và Profile công khai. Sidebar mobile có drawer đóng/mở; thông báo nhân sự giữ điều hướng trong workspace chuyên môn.

React 19, TypeScript, Vite 8 và Tailwind CSS v4 ở Frontend; Node.js/Express 5, JWT và pg ở Backend; PostgreSQL 15; Python/FastAPI với rule engine và adapter LLM. AI chỉ hỗ trợ tham khảo cho bác sĩ và không truy cập database trực tiếp.

```text
Trình duyệt localhost:5173 -> frontend (Vite)
Trình duyệt localhost:5000/api -> backend -> db:5432 (PostgreSQL 15)
                                   |
                                   +-> ai-service:8000 -> External AI API
```

Compose gồm bốn service/container: `db`, `backend`, `frontend`, `ai-service`. Backend giữ kiến trúc Route → Middleware → Controller → Service/pg; chưa có tầng models riêng. Frontend tách Services/Hooks/Utils/Pages/Components; chỉ dùng utility Tailwind v4 trong JSX, entry là src/index.css.

## Cấu trúc triển khai

```text
clinic-ai/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   ├── package.json, package-lock.json
│   ├── src/ (config, controllers, middlewares, routes, services, utils)
│   ├── scripts/ (seed_month_schedules.sql — DML chạy thủ công)
│   └── migrations/ (SQL thủ công, không chạy tự động)
├── frontend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json, package-lock.json
│   ├── vite.config.ts, tsconfig*.json, eslint.config.js, index.html
│   ├── public/
│   └── src/ (services, hooks, utils, pages, components)
├── ai-service/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example, requirements.txt
│   └── app/ (main, config, schemas, prompts, rules, services)
├── AGENTS.md
├── PROJECT_SPEC.md
└── README.md
```

Dependency, build output, .env, .venv, cache và các tests/ cục bộ được lược bỏ khỏi sơ đồ. Các Docker build context loại trừ chúng; không có secrets trong image.

## Chạy bằng Docker Compose

Cần Docker Desktop Linux containers và Docker Compose 2.24+ (env_file.required). Từ thư mục gốc:

```powershell
docker compose up --build -d
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000 (API dưới /api)
- FastAPI health: http://localhost:8000/health
- PostgreSQL: localhost:5432; Backend trong Docker kết nối db:5432.

Giữ nguyên backend/.env và ai-service/.env hiện có. Chỉ sao chép từ .env.example tương ứng nếu chưa có file cục bộ; cấu hình JWT_SECRET, tài khoản/mật khẩu database và Cloudinary theo môi trường. AI cần key/model/provider hợp lệ: thiếu cấu hình trả 503, provider lỗi trả 502 kèm mã an toàn; không tạo nội dung dự phòng. Không commit .env hoặc đưa secrets vào Dockerfile. env_file.required=false cho phép thiếu tệp, nhưng Backend vẫn cần credentials/JWT hợp lệ để thực hiện đầy đủ nghiệp vụ.

### Cấu hình AI và trải nghiệm Trang chủ

AI_API_KEY chỉ phục vụ tư vấn đặt lịch `/api/ai/triage` và phân tích lâm sàng `/api/ai/analyze`. In / Xuất PDF qua `/api/ai/care-guide` đọc dữ liệu lượt khám Hoàn thành và tổng hợp hướng dẫn ngay tại Backend, không gọi LLM; vẫn dùng được khi ai-service tắt hoặc chưa có key. FastAPI care-guide cũng tổng hợp xác định và trả llmUsed=false. Quyền truy cập hồ sơ và trạng thái lượt khám vẫn được kiểm tra.

Đặt lịch từ Chatbot/Dịch vụ/Sự kiện tự nhận lý do để lọc dịch vụ/sự kiện và chọn ngày có ca khớp gần nhất nếu hôm nay chưa có ca. Lý do triệu chứng tự do không khóa bộ lọc. Người dùng có thể đổi ngày hoặc xóa bộ lọc; danh sách chỉ hiển thị ca của một ngày đã chọn.

Đã gỡ sơ đồ răng SVG khỏi trang bác sĩ, lịch sử và phiếu in. ChuanDoan/KetLuan được nhập văn bản thuần, tối đa 255 ký tự mỗi trường. Hậu tố sơ đồ `[R1:...]` cũ được bỏ khi hiển thị/chỉnh sửa, không chạy chuyển đổi dữ liệu hay DDL.

Lỗi Google có thể hiển thị `HTTP 403 - SERVICE_DISABLED` hoặc mã `error.status` hợp lệ khác (chỉ chữ hoa, số, gạch dưới, tối đa 40 ký tự). Không log/trả message dài, URL, key hoặc dữ liệu bệnh nhân. Danh sách /su-kien vẫn đầy đủ; giới hạn 5 chỉ áp dụng banner Hero.

- AI_PROVIDER hỗ trợ gemini, vertex, vertex-express, openai và openai-compatible. AI_API_KEY được ưu tiên; nếu trống dùng GEMINI_API_KEY rồi GOOGLE_API_KEY. AI_MODEL có thể lấy dự phòng từ LLM_MODEL. Xem cấu hình mẫu trong ai-service/.env.example; không thay .env đang có.
- Base mặc định chỉ phụ thuộc AI_PROVIDER: gemini dùng `https://generativelanguage.googleapis.com/v1beta` cho cả khóa AQ. và AIza; vertex/vertex-express dùng `https://aiplatform.googleapis.com/v1/publishers/google` khi AI_BASE_URL trống. Base tùy chỉnh được giữ nguyên. Hai luồng analyze/triage dùng `{base}/models/{model}:generateContent` với header x-goog-api-key, không đưa key vào URL. HTTP/mạng/timeout chỉ ghi/trả mã lỗi an toàn, không log key, URL hay hồ sơ.
- Cấu hình được đọc mỗi request. Compose mount thư mục cấu hình AI chỉ đọc qua AI_CONFIG_FILE; thay giá trị .env có hiệu lực ở request sau khi mount đã được thiết lập. Không cần tạo lại DB hoặc chạy DDL.
- Top-bar hiển thị địa chỉ bên trái, giờ làm việc và hotline bên phải. Cột phải Hero là banner Sự kiện & Ưu đãi từ dữ liệu phòng khám: chỉ lấy tối đa 5 sự kiện đầu danh sách đã sắp mới nhất theo thời gian diễn ra; tự chuyển mỗi 5 giây khi có ít nhất hai sự kiện, dừng khi rê chuột/focus, có nút trước/sau và chấm chọn slide. Bấm banner đi theo luồng đặt lịch của vai trò hiện tại; không có sự kiện thì hiển thị banner khám phá dịch vụ. Trang chủ không lặp section sự kiện bên dưới.

Compose ghi đè PORT=5000, DB_HOST=db, DB_PORT=5432, AI_SERVICE_URL=http://ai-service:8000 của Backend; các giá trị khác giữ từ backend/.env. Các biến POSTGRES_* fallback trong Compose không đổi mật khẩu/role/database đã tồn tại trong volume. Nội suy ${DB_PASSWORD:-postgres} đọc shell/.env ở gốc, không tự đọc DB_PASSWORD trong env_file; không dùng fallback này làm mật khẩu của database hiện hữu. Khi dùng volume đã có dữ liệu, Backend phải dùng credentials hiện tại của chính database đó.

Frontend Axios vẫn gọi localhost:5000/api từ trình duyệt trên máy chạy Docker. Không đổi thành http://backend:5000 vì DNS nội bộ này không khả dụng trong trình duyệt host. Cấu hình này phục vụ development cục bộ.

### Dữ liệu PostgreSQL và chuyển từ datn

Service db dùng image postgres:15 và external volume:

```text
38f4822e157da812e7944c92878531210ee60ca166140bb67c891b8b62a63e67
```

Đây là chính volume đã gắn tại /var/lib/postgresql/data của datn, được gắn lại vào cùng đường dẫn của db. Việc chuyển không export/import schema, không reset/seed và không thay đổi dữ liệu. Chỉ xóa vỏ container datn sau khi db được kiểm tra. Không khởi động datn và db cùng lúc trên volume này. Không dùng docker rm -v, docker volume rm hoặc volume prune với volume dữ liệu.

Bản pg_dump trước khi chuyển và checksum dữ liệu nằm cục bộ trong .local-backups/ (Git ignore); chứa dữ liệu nhạy cảm, không chia sẻ/commit. Volume external không được Compose tạo tự động. Trên máy khác, cần có volume đã phục hồi từ backup và sửa name trong Compose theo volume thực tế. Compose không tự tạo schema 11 bảng; không tự chạy migration hoặc reset_and_seed_db.sql.

### Theo dõi và dừng

```powershell
docker compose ps
docker compose logs --tail 50 backend
docker compose stop
docker compose start
# Gỡ container/network khi cần; giữ external volume:
docker compose down
```

Backend bind mount src/ và chạy nodemon; Frontend mount src/ và index.html cho Vite HMR; AI mount app/ và chạy uvicorn --reload. Thay package/requirements hoặc cấu hình build cần chạy lại docker compose up --build -d. Dừng các server dev trên host đang dùng cổng 5000/5173/8000 trước khi khởi động Compose. Không xóa tiến trình hoặc dữ liệu ngoài dự án để giải phóng cổng.

## Chạy trực tiếp trên host (tùy chọn)

Ở Bước 2 đặt lịch, calendar được thu gọn tối đa 260px; ba ô tìm tên bác sĩ, chọn bác sĩ và chọn dịch vụ dùng lưới đồng nhất. Dịch vụ dùng select native (không datalist), vẫn lọc ghi chú ca và chỉ tự điền lý do khi phù hợp.

Dùng Node.js 22.14+ và Python 3.11+; container AI dùng Python 3.12. Dừng các service ứng dụng Compose cần thay thế trước để tránh xung đột cổng; giữ db chạy. Backend host dùng DB_HOST=localhost và AI_SERVICE_URL=http://localhost:8000 trong .env cục bộ. Chạy npm ci rồi npm run dev ở backend/ và frontend/; AI cài requirements vào .venv rồi chạy python -m uvicorn app.main:app --reload --port 8000. PowerShell chặn npm.ps1 thì dùng npm.cmd.

## Kiểm thử

### Ca làm việc mẫu tháng 12/2026

Script thủ công [backend/scripts/seed_month_schedules.sql](./backend/scripts/seed_month_schedules.sql) chỉ INSERT DML, không chạy từ startup/request. Tạo tối đa 124 ca trong 01–31/12/2026, bốn khung 08:00–08:30, 09:30–10:00, 14:00–14:30, 16:00–16:30; xoay vòng bác sĩ Hoạt động và dịch vụ Hiển thị/Hoạt động của phòng khám đầu tiên. Ghi chú dùng tên dịch vụ để thử dropdown; không có dịch vụ thì ghi Khám tổng quát. NguoiCapNhat lấy chủ phòng khám. Cần có phòng khám và ít nhất một bác sĩ hoạt động, nếu thiếu sẽ không chèn dòng nào.

ID cố định LLV2612DD000N đúng 13 ký tự; ON CONFLICT bỏ qua ID đã tồn tại, đồng thời bỏ ca trùng giờ bác sĩ đang hoạt động. Không sửa/xóa ca hoặc lịch hẹn hiện có. Chạy lại không làm tăng dữ liệu trùng. Các ngày/giờ đã qua vẫn nằm trong dữ liệu kiểm thử nhưng giao diện không cho đặt.

Từ gốc dự án, với container db đang chạy (đổi user/database trong lệnh nếu môi trường dùng tên khác):

```powershell
docker cp backend/scripts/seed_month_schedules.sql db:/tmp/clinic-ai-seed-month-schedules.sql
docker compose exec -T db psql -U postgres -d clinic_duc_tin -v ON_ERROR_STOP=1 -f /tmp/clinic-ai-seed-month-schedules.sql
```

Hoặc dùng psql trên host, nhập mật khẩu khi được hỏi, không ghi mật khẩu vào lệnh:

```powershell
psql -h localhost -p 5432 -U postgres -d clinic_duc_tin -v ON_ERROR_STOP=1 -f backend/scripts/seed_month_schedules.sql
```

Khi tests/ cục bộ có sẵn: backend chạy npm test và npm run test:integration; frontend chạy npm run lint, npm run build và node --test tests/patientActions.test.cjs; ai-service chạy python -m pytest. Integration dùng schema patient_test_*/clinical_test_* cách ly; không reset DB chính. Clone mới không chứa tests/ theo quy ước Git. Không dùng git add -f. Thay đổi thuần Docker cần kiểm tra compose config --quiet, build image, HTTP/health và bảo toàn volume/dữ liệu.
