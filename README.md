<p align="center">
  <img src="docs/images/learnskillz-cover.png" alt="LearnSkillz v2 · Học đa môn · Sai một câu. Hiểu thêm một điều." width="100%">
</p>

<p align="center">
  <a href="https://github.com/NamSyntax/LearnSkillz/actions/workflows/web.yml"><img alt="Kiểm thử Linux" src="https://github.com/NamSyntax/LearnSkillz/actions/workflows/web.yml/badge.svg?branch=master"></a>
  <a href="https://github.com/NamSyntax/LearnSkillz/tree/v2.0.0"><img alt="Phiên bản 2.0.0" src="https://img.shields.io/badge/version-2.0.0-6955E9"></a>
  <img alt="SvelteKit 3" src="https://img.shields.io/badge/SvelteKit-3-FF3E00?logo=svelte&amp;logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&amp;logoColor=white">
  <img alt="PostgreSQL 18" src="https://img.shields.io/badge/PostgreSQL-18-336791?logo=postgresql&amp;logoColor=white">
</p>

<p align="center">
  <a href="#chạy-trên-linux"><b>Chạy trên Linux</b></a> &nbsp; · &nbsp;
  <a href="#học-thử">Học thử</a> &nbsp; · &nbsp;
  <a href="#soạn-bài">Soạn bài</a> &nbsp; · &nbsp;
  <a href="#kiến-trúc">Kiến trúc</a> &nbsp; · &nbsp;
  <a href="docs/trien-khai.md">Triển khai</a>
</p>

**Chiếc áo 150 USD giảm 20%. Bạn chọn 30 USD.** Bạn đã tính đúng số tiền được giảm. Nhưng đề hỏi số tiền phải trả. Vậy chỗ dễ nhầm nằm ở cụm *fell by*, ở phép tính phần trăm, hay ở cách đọc câu hỏi?

**LearnSkillz** giúp bạn tìm ra điều đó qua những câu hỏi ngắn. Mỗi lựa chọn có thể dẫn sang một câu phụ khác. Bạn được giải thích, thử lại với dữ kiện mới, rồi quay lại sau một tuần để xem mình còn nhớ cách làm không.

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/phan-hoi.png">
    <img src="docs/images/hoc-thu.gif" width="880" alt="Demo chọn 30 USD, nhận phản hồi, phân biệt fell by với fell to rồi trả lời đúng câu phụ">
  </picture>
  <br>
  <sub>Ghi trực tiếp từ bài “Giảm bao nhiêu, còn bao nhiêu?” · <a href="docs/images/hoc-thu.gif">Mở GIF</a> · <a href="docs/images/phan-hoi.png">Xem ảnh tĩnh</a></sub>
</p>

| 6 môn học | 12 tình huống | 60 câu hỏi |
| :--- | :--- | :--- |
| Tiếng Anh, Toán, Vật lý, Tin học, Địa lý và Ngữ văn | Tính tiền thuê xe, đọc bản đồ, theo dấu vòng lặp và nhiều bài khác | Chọn một, chọn nhiều hoặc nhập số nguyên. Mỗi bài dành riêng một câu cho lần ôn |

## Chạy trên Linux

Dùng Node.js 26 và pnpm 11.25.0. Nếu máy chưa có pnpm, cài bằng `npm install -g pnpm@11.25.0` trong môi trường Node của người dùng. Dùng các lệnh sau để lấy mã nguồn và chạy lần đầu.

```bash
git clone https://github.com/NamSyntax/LearnSkillz.git
cd LearnSkillz/web
pnpm install --frozen-lockfile
pnpm dev
```

Đã có mã nguồn? Chạy `make install && make dev` từ thư mục gốc.

Mở [localhost:5173](http://localhost:5173) hoặc địa chỉ Vite in ra. Trên Linux x64 dùng glibc, tài khoản thường có thể chạy ngay. Lệnh phát triển tự khởi động PostgreSQL 18 qua Unix socket riêng, chạy migration và nạp nội dung mẫu. Toàn bộ v2 nằm trong [web/](web/) cùng một tệp bài mẫu ở [docs/vi-du/](docs/vi-du/). Bạn có thể phát triển, kiểm thử và đóng gói từ terminal Linux.

- Dừng Vite bằng Ctrl+C. Trong `web/`, chạy `pnpm db:stop` nếu muốn dừng cả PostgreSQL. Dữ liệu còn trong `web/.local/` cho lần chạy tiếp theo.
- Nếu dùng ARM64, hệ thống khác glibc hoặc PostgreSQL có sẵn, cấu hình `DATABASE_URL` theo [tệp mẫu](web/.env.example). Chọn cơ sở dữ liệu riêng cho ứng dụng vì lệnh phát triển áp dụng migration và thêm dữ liệu mẫu.
- Xem [hướng dẫn triển khai](docs/trien-khai.md) để chạy bản đóng gói với Docker Compose, cấu hình OIDC, phân quyền DB và sao lưu.

## Học thử

**01 · Chọn bài hôm nay** &nbsp; Trang chủ ưu tiên bài đến hạn ôn, sau đó đến lượt đang học dở. Khi mới bắt đầu, hãy thử bài giảm giá hoặc chọn môn bạn thích trong **Khám phá**.

![Trang Hôm nay trên máy tính, với gợi ý học, mục tiêu hằng ngày và các khóa học](docs/images/learnskillz.png)

**02 · Thử sai và sửa lại** &nbsp; Chọn **30 USD** trong bài chiếc áo. Trả lời câu phụ về *fell by* rồi tính giá chiếc túi ở lượt vận dụng. Nếu chọn đúng ngay từ đầu, bạn đi thẳng đến câu vận dụng. Thử tải lại trang, ứng dụng sẽ mở đúng câu hoặc phản hồi đã lưu.

<p align="center">
  <img src="docs/images/hom-nay.png" width="31%" alt="Học tiếp trên điện thoại, mục tiêu đã đạt 3 trong 5 câu">
  &nbsp;
  <img src="docs/images/thu-lai.png" width="31%" alt="Phản hồi khi chọn sai, ứng dụng mời thử một câu ngắn">
  &nbsp;
  <img src="docs/images/tra-loi-dung.png" width="31%" alt="Chọn đúng 120 USD, xem cách tính và pháo giấy">
</p>

**03 · Tự kiểm tra sau một tuần** &nbsp; **Sổ lỗi sai** lưu lựa chọn, cách giải và kết quả lần thử lại. Lời giải tạm ẩn khi đang có lượt làm dở của cùng bài. **Tiến độ** cho biết số câu đã trả lời, chuỗi ngày học và tỷ lệ tự giải đúng khi ôn.

| Ngày 0 | Ngày 7 đến hết ngày 9 | Từ ngày 10 |
| --- | --- | --- |
| Lần nộp câu đầu tiên đặt lịch ôn theo giờ Việt Nam. | Một câu chưa gặp được mở. Xem lời giải vẫn tính là quay lại, nhưng được ghi nhận là có trợ giúp. | Chốt thống kê cho bài này, kể cả khi bạn chưa quay lại. Bạn vẫn có thể ôn muộn hoặc luyện lại. |

<details>
<summary><b>Xem cả sáu khóa học và các phím tắt</b></summary>

![Danh mục khóa học theo môn và bộ lọc](docs/images/kham-pha.png)

- Nhấn <kbd>Ctrl</kbd> + <kbd>K</kbd> hoặc <kbd>⌘</kbd> + <kbd>K</kbd> để tìm tên khóa, môn hoặc bài học. Thử gõ `do duong tren ban do`.
- Dùng phím <kbd>1</kbd> đến <kbd>8</kbd> để chọn phương án, <kbd>Enter</kbd> để kiểm tra hoặc chuyển câu.
- Nút loa bật hoặc tắt âm báo. Hiệu ứng tuân theo thiết lập giảm chuyển động của hệ điều hành.

</details>

> [!TIP]
> Học ngay bằng phiên khách. Đăng ký email mới trên cùng trình duyệt để mang theo tiến độ, mục tiêu và lịch ôn. Nếu đăng nhập tài khoản có sẵn hoặc qua OIDC, bạn sẽ chuyển sang dữ liệu của tài khoản đó. Xóa cookie trước khi đăng ký có thể khiến bạn mất quyền truy cập phiên khách.

## Soạn bài

Đăng nhập, mở **Soạn bài**, tạo khóa và soạn một tình huống bằng biểu mẫu hoặc [JSON mẫu có đáp án](docs/vi-du/bai-giam-gia.json). Trình biên soạn kiểm tra cấu trúc câu hỏi, kỹ năng, đáp án và các nhánh trước khi cho phép xuất bản.

![Minh Anh xem trước các nhánh bài Vật lý qua tiếng Anh trong trình soạn bài](docs/images/soan-bai.png)

- **Soạn** một câu mở đầu, hai câu phụ, một câu vận dụng và một câu dự phòng để ôn.
- **Xem trước** đường đi khi trả lời đúng, trả lời sai hoặc cần xem lời giải.
- **Xuất bản** sau khi duyệt nội dung. Chỉ tác giả truy cập được bản nháp. Nếu hai tab sửa cùng một bài, ứng dụng sẽ báo xung đột. Lượt đang học tiếp tục sử dụng phiên bản đã mở.

## Kiến trúc

Một ứng dụng SvelteKit chạy trên Node.js với TypeScript strict. Các trang, biểu mẫu và API cùng dùng phiên Better Auth. PostgreSQL lưu nội dung, lượt học và lịch ôn. Drizzle và node-postgres thực hiện truy vấn có tham số và giao dịch. Zod kiểm tra dữ liệu gửi vào.

| Khu vực | Điểm bắt đầu |
| --- | --- |
| Giao diện, minh họa SVG và chuyển động | [Trang SvelteKit](web/src/routes/) và [thành phần chung](web/src/lib/ui/) |
| Đăng nhập, phiên khách và quyền truy cập | [Hooks](web/src/hooks.server.ts) và [Better Auth](web/src/lib/server/auth.ts) |
| Nội dung, kiểm tra cấu trúc và phát hành | [Mô-đun biên soạn](web/src/lib/server/content/) |
| Cấp câu, chấm, chống nộp trùng và tính kết quả ôn | [Mô-đun luyện tập](web/src/lib/server/practice/) và [API](web/src/routes/api/practice/+server.ts) |
| Dữ liệu công khai theo từng bước | [Kiểu dữ liệu](web/src/lib/contracts.ts) |
| Cấu trúc PostgreSQL và vận hành | [Migration SQL](web/drizzle/), [script](web/scripts/) và [Compose](compose.yaml) |

Đọc [định hướng sản phẩm](docs/huong-di-v2.md) và [phân tích kiến trúc ban đầu](docs/kien-truc-v2.md) để hiểu các quyết định, giả thuyết và tiêu chí thử nghiệm. Bản hiện tại có một lần ôn bằng câu mới cho mỗi bài. Bản này chưa có dịch vụ gửi email khôi phục mật khẩu. Hiệu quả học tập cần được đánh giá với người học thật.

## Kiểm thử

Nếu có GNU Make, chạy các lệnh sau tại thư mục gốc. Lệnh cài Chromium chỉ cần thực hiện khi chưa có trình duyệt tương ứng với phiên bản Playwright đã khóa.

```bash
make install
(cd web && pnpm exec playwright install chromium)
make verify
```

`make verify` kiểm tra định dạng, kiểu Svelte và TypeScript, chạy Vitest với PostgreSQL thật, build bản Node và chạy Playwright trên cổng 4173. Mỗi bộ kiểm thử DB tạo và dọn schema riêng. Để dùng máy chủ PostgreSQL bên ngoài, xuất `PRACTICE_TEST_DATABASE_URL` trỏ tới cơ sở dữ liệu thử nghiệm cho phép tạo schema. Chi tiết ở [hướng dẫn Linux](docs/trien-khai.md#kiểm-thử-trên-linux) và [workflow CI](.github/workflows/web.yml).

## Nguồn gốc dự án

LearnSkillz phát triển từ đồ án LangSkillz. Xem [ghi chú v2.0.0](CHANGELOG.md) và [hướng dẫn đóng góp](CONTRIBUTING.md).

<details>
<summary><b>Mở lại bản Web Forms trên Windows</b></summary>

Mã đồ án được giữ lại để đối chiếu. V2 khởi tạo dữ liệu riêng. Chưa có bước nhập tài khoản, mật khẩu hay kết quả từ SQL Server. Các bước dưới đây chỉ dùng khi cần mở lại bản cũ.

1. Cài Visual Studio với bộ công cụ phát triển web, .NET Framework 4.8.1 và các thư viện DevExpress tương ứng.
2. Kiểm tra đường dẫn tệp dữ liệu trong `Database_LangSkillz_Script.sql` trước khi chạy bằng SQL Server Management Studio trên môi trường thử nghiệm. Script tạo cấu trúc cơ sở dữ liệu, chưa có nội dung khóa học mẫu.
3. Mở `LearnSkillz.sln`, khôi phục các gói NuGet và kiểm tra kết nối `LangSkillzConnectionString` trong `LangSkillz/Web.config`.
4. Kiểm tra vai trò `Students` và `Instructors` trong Membership trước khi thử đăng ký. Chạy bằng IIS Express từ Visual Studio.

Thư mục `LangSkillz/`, namespace C#, tên assembly nội bộ, DataSet và catalog SQL Server vẫn giữ tên gốc để tương thích với mã và dữ liệu cũ. Solution và project hiển thị tên **LearnSkillz**.

</details>
