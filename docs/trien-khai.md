# Triển khai LearnSkillz trên Linux

Các lệnh bên dưới chạy từ thư mục gốc của kho mã. Ứng dụng nằm trong `web/`.
Dockerfile cần cả tệp bài học `docs/vi-du/bai-giam-gia.json` nên thư mục gốc là ngữ cảnh build.

## Phát triển trên máy cá nhân

Dùng [Node.js 26 LTS](https://nodejs.org/en/about/previous-releases) và pnpm 11.25.0.
Trên Linux x64 dùng glibc, chạy bằng tài khoản thường để khởi tạo PostgreSQL 18 cục bộ.

```bash
npm install -g pnpm@11.25.0
cd web
pnpm install --frozen-lockfile
pnpm dev
```

Mở địa chỉ localhost do Vite in ra. `pnpm dev` khởi động PostgreSQL qua Unix socket,
chạy migration rồi nạp khóa học mẫu. Dừng Vite bằng Ctrl+C và dừng cơ sở dữ liệu
bằng `pnpm db:stop`. Dữ liệu và khóa phiên được giữ trong `web/.local/`.
Nếu xóa thư mục này, bạn mất cả dữ liệu cục bộ và các phiên khách.

Trên Linux ARM64 hoặc khi đã có PostgreSQL riêng, xuất biến môi trường `DATABASE_URL`
trước khi chạy `pnpm dev` theo [mẫu](../web/.env.example).
Lệnh khởi động sẽ bỏ qua PostgreSQL nhúng.

## Chạy bằng Docker Compose

Cần Docker Compose hỗ trợ [đợi dịch vụ hoàn tất](https://docs.docker.com/compose/how-tos/startup-order/).
Nếu dùng Podman, [podman compose](https://docs.podman.io/en/latest/markdown/podman-compose.1.html)
cần một trình Compose tương thích được cài riêng.

Tạo tệp cấu hình **một lần**. Đoạn lệnh từ chối ghi đè tệp đã có. Mật khẩu cơ sở dữ liệu
dùng dạng hex để chèn an toàn vào URL kết nối.

```bash
(
  set -eC
  umask 077
  {
    printf 'POSTGRES_PASSWORD=%s\n' "$(openssl rand -hex 32)"
    printf 'APP_DB_PASSWORD=%s\n' "$(openssl rand -hex 32)"
    printf 'BETTER_AUTH_SECRET=%s\n' "$(openssl rand -hex 32)"
    printf 'ORIGIN=http://127.0.0.1:3000\n'
  } > web/.env.compose
)
docker compose --env-file web/.env.compose up --build -d
docker compose --env-file web/.env.compose ps -a
```

Mở [LearnSkillz](http://127.0.0.1:3000). Đường dẫn [kiểm tra dịch vụ](http://127.0.0.1:3000/api/health) trả HTTP 200 khi ứng dụng đọc được bảng mục tiêu trên PostgreSQL và HTTP 503 khi chưa sẵn sàng. Thao tác này không tạo phiên khách. Nếu trang chưa sẵn sàng, xem
`docker compose --env-file web/.env.compose logs setup web`.

| Dịch vụ | Điều kiện sẵn sàng |
| --- | --- |
| `db` | PostgreSQL 18 nhận kết nối trong mạng riêng. Volume `pgdata` gắn tại [`/var/lib/postgresql`](https://hub.docker.com/_/postgres). |
| `setup` | Chạy migration, thêm khóa học mẫu còn thiếu và cấp quyền cho tài khoản ứng dụng. Trạng thái `Exited (0)` là thành công. |
| `web` | Khởi động sau khi `setup` hoàn tất. Chạy bằng người dùng `node` và tài khoản DB `learnskillz_app`, chỉ mở cổng trên loopback. |

Để dừng, chạy `docker compose --env-file web/.env.compose down`. Giữ lại volume và
tệp cấu hình khi nâng cấp. PostgreSQL chỉ dùng `POSTGRES_PASSWORD` để tạo mật khẩu
ban đầu khi volume còn trống.

## Trước khi mở cho người học

- Cấu hình HTTPS ở reverse proxy và sửa `ORIGIN` thành đúng địa chỉ công khai,
  ví dụ `https://hoc.example.org`. Giữ nguyên tên miền, giao thức và cổng khi truy cập.
  Nếu dùng proxy, cấu hình [địa chỉ máy khách cho adapter-node](https://svelte.dev/docs/kit/adapter-node#Environment-variables)
  để giới hạn tần suất đăng nhập theo IP. Chỉ tin header mà proxy của bạn tự ghi đè.
- Giữ `BETTER_AUTH_SECRET` ổn định giữa các lần phát hành và các bản sao ứng dụng.
  Bản phát hành yêu cầu tối thiểu 32 ký tự. Khi dùng HTTPS, cookie phiên có cờ Secure.
- Để bật đăng nhập OIDC, đặt cả `OIDC_ISSUER`, `OIDC_CLIENT_ID` và `OIDC_CLIENT_SECRET`.
  Đăng ký đường dẫn trả về `https://hoc.example.org/api/auth/callback/oidc` với nhà cung cấp.
  Cần discovery, JWKS và email đã xác minh. Đăng ký email mới chuyển tiến độ khách
  vào tài khoản. Đăng nhập tài khoản có sẵn hoặc qua OIDC sẽ kết thúc phiên khách
  mà không gộp tiến độ. Bản này chưa tích hợp dịch vụ gửi email khôi phục mật khẩu.
- Với nhiều bản sao, chạy một tác vụ `setup` cho cả đợt phát hành trước khi bật các
  tiến trình web. Giới hạn tần suất của Better Auth nằm trong bộ nhớ mỗi tiến trình.
  Nên đặt thêm giới hạn tại reverse proxy khi mở rộng.
- Trước khi nâng cấp, sao lưu ra ngoài volume. Dùng `pg_restore` trên cơ sở dữ liệu
  thử nghiệm để kiểm tra khôi phục. Khi thay đổi cấu trúc, thêm migration mới vì
  hệ thống kiểm tra checksum của từng tệp đã áp dụng.

```bash
umask 077
docker compose --env-file web/.env.compose exec -T db \
  pg_dump -U postgres -d learnskillz -Fc > "$HOME/learnskillz-$(date +%Y%m%d-%H%M%S).dump"
```

## Kiểm thử trên Linux

[Workflow](../.github/workflows/web.yml) chạy Prettier, svelte-check, TypeScript, Vitest, build và Playwright trên Ubuntu với PostgreSQL 18. Các bài kiểm thử trình duyệt khởi động bản Node ở `127.0.0.1:4173` và dùng một schema mới với dữ liệu mẫu riêng. Khi tiến trình kết thúc bình thường, schema được dọn tự động.

| Từ thư mục gốc | Tác dụng |
| --- | --- |
| `make check` | Kiểm tra định dạng và kiểu. |
| `make test` | Chạy Vitest. Các ca cần PostgreSQL sẽ bỏ qua nếu thiếu `PRACTICE_TEST_DATABASE_URL`. |
| `make test-db` | Chạy cả kiểm thử tích hợp bằng kết nối thử nghiệm hoặc socket riêng trên Linux x64. |
| `make build` | Tạo bản chạy Node.js trong `web/build`. |
| `make e2e` | Kiểm tra bản vừa build với Chromium. |
| `make verify` | Chạy tuần tự kiểm tra kiểu, kiểm thử đầy đủ, build và kiểm thử Chromium. |

Với cơ sở dữ liệu ngoài, xuất `PRACTICE_TEST_DATABASE_URL` trỏ đến một DB thử nghiệm có quyền tạo schema, tách khỏi `DATABASE_URL`. Bộ kiểm thử trình duyệt bỏ qua cấu hình OIDC thật.

Để thử cả ba engine trình duyệt như CI, chạy trên máy có [thư viện hệ thống phù hợp](https://playwright.dev/docs/intro#system-requirements). Trên các bản phân phối khác Ubuntu hoặc Debian, WebKit có thể yêu cầu phiên bản thư viện riêng.

```bash
cd web
pnpm exec playwright install chromium firefox webkit
pnpm build
pnpm db:start
pnpm test:e2e
pnpm exec playwright test --browser=firefox
pnpm exec playwright test --browser=webkit
```
