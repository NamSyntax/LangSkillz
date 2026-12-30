# LearnSkillz · Kiến trúc và kế hoạch chuyển đổi

> Đây là tài liệu thiết kế ban đầu. Xem [bản v2 đã triển khai](../README.md) và [cách chạy trên Linux](trien-khai.md) để đối chiếu chức năng, lệnh chạy và giới hạn hiện tại.

[Bản định hướng](huong-di-v2.md) · [Tình huống kiểm thử](vi-du/bai-giam-gia.json)

**Đề xuất** — Xây một web app mới trong cùng kho mã, chia mã theo nghiệp vụ và triển khai một ứng dụng SvelteKit cùng một cơ sở dữ liệu PostgreSQL. Giữ mã cũ làm mốc tham chiếu. Đưa trọn một bài học qua cả giao diện, API và cơ sở dữ liệu trước khi đầu tư thêm vào hạ tầng.

## 1. Những gì đã kiểm tra ở bản cũ

Phân tích tĩnh mã Web Forms trong [LangSkillz/](../LangSkillz/). Các liên kết dùng tên solution và project đã đổi thành LearnSkillz. Thư mục và namespace nội bộ của Web Forms vẫn giữ tên cũ. Chưa chạy IIS, DevExpress, SQL Server hay mở hai tệp dữ liệu nhị phân bằng SQL Server. Những mô tả dưới đây phản ánh mã và DDL trong kho. Chưa có số liệu tải, dữ liệu người dùng hoặc kết quả kiểm thử trên môi trường triển khai.

| Bằng chứng | Tác động và cách xử lý |
| --- | --- |
| [Project](../LangSkillz/LearnSkillz.csproj#L18) dùng .NET Framework 4.8.1, IIS Express và [DevExpress Web 22.2.5](../LangSkillz/LearnSkillz.csproj#L73). [README](../README.md) mô tả cách chạy bằng Visual Studio và SQL Server. | Đây là website Web Forms. [Microsoft](https://learn.microsoft.com/en-us/aspnet/core/conceptual-overview/choosing-the-right-dotnet) xác nhận ASP.NET Core không chạy Web Forms. Có thể giữ mô hình web đa nền tảng khi thay lớp giao diện và máy chủ. |
| Bốn trang [học viên](../LangSkillz/Students/) và một trang [giảng viên](../LangSkillz/Instructors/) có tổng 549 dòng `.aspx.cs` kể cả chú thích và dòng trống. Hai tệp DataSet Designer chiếm hơn 21.000 dòng, [project](../LangSkillz/LearnSkillz.csproj#L536) tham chiếu một tệp sinh từ XSD. | Phạm vi viết lại tập trung vào hành vi người dùng. Không coi số dòng sinh tự động là khối lượng nghiệp vụ. Chưa thấy dự án kiểm thử tự động hay cấu hình CI trong kho. |
| [Đăng ký](../LangSkillz/Account/Register.aspx.cs#L39) cho chọn vai trò. [Đăng nhập](../LangSkillz/Account/Login.aspx.cs#L25) dùng Membership và Forms. [Quên mật khẩu](../LangSkillz/Account/Forgot.aspx.cs#L22) dùng OWIN Identity và phần gửi thư bị chú thích. | Chọn một cơ chế định danh. Một người có thể học ở khóa A và soạn ở khóa B. Quyền soạn được cấp theo khóa. |
| [Xem khóa](../LangSkillz/Students/ViewCourses.aspx.cs#L25) và [mở bài](../LangSkillz/Students/CourseDetail.aspx.cs#L36) dùng Session để chuyển ID. [Khóa của tôi](../LangSkillz/Students/MyCourses.aspx.cs#L19) lấy danh sách rồi truy vấn thêm từng khóa. | Dùng URL có ID ổn định để chia sẻ và mở nhiều tab. Truy vấn danh sách theo tập hợp với phân trang. |
| [Thao tác xóa](../LangSkillz/Instructors/AddCourses.aspx.cs#L83) tra ID từ [tên khóa](../LangSkillz/App_Start/LangSkillz_DataSet.xsd#L162) hoặc [tên bài](../LangSkillz/App_Start/LangSkillz_DataSet.xsd#L361). | Hai khóa có bài “Giới thiệu” có thể trỏ nhầm. Luôn truy cập theo ID và kiểm tra quyền trên đúng tài nguyên. |
| [Soạn bài](../LangSkillz/Instructors/AddCourses.aspx#L153) có quản lý câu và bốn phương án. [Trang bài học](../LangSkillz/Students/LessonDetail.aspx.cs#L90) khóa câu đã trả lời. [Nộp bài](../LangSkillz/Students/LessonDetail.aspx.cs#L122) lưu chuỗi A–D và vị trí hiển thị. | Giữ khả năng chọn nhiều đáp án. Dùng ID phương án, mỗi lần thử một bản ghi, gắn phiên bản và thời gian. Tách chấm điểm khỏi giao diện. |
| [DDL](../Database_LangSkillz_Script.sql) dòng 346–459 và 698–769 định nghĩa 10 bảng nghiệp vụ và 3 view nghiệp vụ. Không thấy khóa ngoại giữa các bảng `tbl_*` hay lệnh chèn bản ghi vào chúng. | Kiểm tra tính toàn vẹn trước khi nhập. Có bảng điểm và đáp án tự luận nhưng chưa thấy luồng chấm tự luận hoàn chỉnh trong năm trang kể trên. |

**Nên giữ** các hành trình tìm khóa, ghi danh hoặc rời khóa, xem khóa của tôi, học bài, làm câu hỏi và soạn bài. Bổ sung bước duyệt và phát hành theo phiên bản. Lưu từng hành trình thành một kịch bản nghiệm thu. Trang giới thiệu ở bản gốc có mô tả thêm nhiều khả năng ngoài các luồng này. Chỉ chuyển các hành vi đã kiểm chứng hoặc đã chọn cho v2.

<a name="chon-cong-nghe"></a>
## 2. Chọn công nghệ

| Hướng | Khi nào đáng chọn | Chi phí cần tính |
| --- | --- | --- |
| **TypeScript xuyên suốt với SvelteKit** | Một người phát triển web, thay đổi luồng học thường xuyên, cần tương tác ngay trong trình duyệt. | Cần kiểm tra dữ liệu khi chạy và tách nghiêm ngặt dữ liệu người học được phép xem. Đây là hướng đề xuất. |
| [ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/overview?view=aspnetcore-10.0) trên [.NET 10 LTS](https://dotnet.microsoft.com/en-us/platform/support/policy) | Đội phát triển có thế mạnh C# hoặc phải tiếp tục dùng SQL Server với [EF Core](https://learn.microsoft.com/en-us/ef/core/providers/sql-server/). Chạy được trên Linux. | Vẫn cần thay giao diện Web Forms. Nếu dùng thêm TypeScript cho trình soạn bài và luyện tập, phải kiểm thử hợp đồng dữ liệu giữa hai ngôn ngữ. |
| TypeScript cho web và API tách riêng | Có nhiều ứng dụng khách hoặc đội làm backend độc lập cần chu kỳ triển khai riêng. | Tăng khối lượng triển khai, xác thực, xử lý lỗi và kiểm thử tích hợp. Có thể tách về sau nếu đã giữ ranh giới mô-đun. |

**Vì sao chọn TypeScript?** Phần C# đặc thù của đồ án chủ yếu điều khiển trang, Session và TableAdapter. Chi phí thay giao diện vẫn tồn tại khi chuyển sang ASP.NET Core. Trong LearnSkillz, thay đổi thường xuyên nhất sẽ nằm ở cấu trúc câu, công cụ tác giả và trải nghiệm giải bài. Dùng cùng kiểu dữ liệu công khai cho phần xem trước và phần học giúp kiểm thử một bộ quy tắc hiển thị. Phần đáp án và giao dịch ghi điểm chỉ chạy trên máy chủ. Chưa có số liệu cho thấy chấm câu hỏi cần tối ưu tốc độ ở cấp ngôn ngữ.

### Cấu hình khởi điểm

- **Giao diện và máy chủ** dùng [TypeScript](https://svelte.dev/docs/svelte/typescript) ở chế độ strict, SvelteKit với [adapter-node](https://svelte.dev/docs/kit/adapter-node) trên [Node.js 26 LTS](https://nodejs.org/en/about/previous-releases). Dựng HTML trên máy chủ cho trang khóa học. Dùng [form actions](https://svelte.dev/docs/kit/form-actions) cho ghi danh và soạn bài, nâng cấp tương tác khi có JavaScript. Một dịch vụ Node chạy trên Linux. Chốt phiên bản và lockfile trên CI.
- **Hợp đồng dữ liệu** dùng [Zod 4](https://zod.dev/) để xác thực đầu vào, tệp biên soạn và dữ liệu công khai. Dùng [mô-đun chỉ dành cho máy chủ](https://svelte.dev/docs/kit/server-only-modules) cho chấm điểm, đáp án và DB. Ranh giới import chưa bảo đảm dữ liệu trả từ `load` hay action là an toàn. Chỉ chọn trường được phép cho từng bước, kiểm thử cả HTML lẫn dữ liệu tải trang.
- **Lưu trữ** dùng [PostgreSQL](https://www.postgresql.org/support/versioning/) và [Drizzle ORM với node-postgres](https://orm.drizzle.team/docs/get-started-postgresql). Có thể bắt đầu bằng 18.x với bản vá mới nhất của nhà cung cấp, dòng 18 còn được hỗ trợ đến 2030. Chọn 19.x nếu môi trường đích đã kiểm chứng sao lưu và phục hồi trên dòng đó. Duyệt migration SQL và dùng [transaction](https://orm.drizzle.team/docs/transactions) cho thao tác nộp bài.
- **Biên soạn** bắt đầu bằng nhập JSON có kiểm tra và xem trước. Khi có người biên soạn thường xuyên, cân nhắc [Tiptap trên Svelte](https://tiptap.dev/docs/editor/getting-started/install/svelte) cho khối văn bản. Dùng biểu mẫu riêng cho đáp án và lời giải.
- **Máy người dùng** truy cập bằng trình duyệt. Chỉ cân nhắc [Tauri](https://v2.tauri.app/start/) khi có nhu cầu thực về tệp cục bộ, tích hợp hệ điều hành hay học ngoại tuyến dài ngày. Visual Studio và Windows không còn là điều kiện để phát triển v2.

## 3. Một ứng dụng với ranh giới rõ

```mermaid
flowchart LR
  Browser["Web trên máy tính và điện thoại"] -->|"HTTPS"| HTTP
  subgraph App["LearnSkillz trên Node.js"]
    HTTP["SvelteKit · Trang và thao tác"] --> Access["Danh tính và quyền"]
    HTTP --> Catalog["Khóa học và ghi danh"]
    HTTP --> Author["Soạn và phát hành"]
    HTTP --> Practice["Lượt làm và chấm"]
    Practice --> Review["Lịch ôn và tiến độ"]
    Author --> Repository["Truy vấn và giao dịch"]
    Catalog --> Repository
    Practice --> Repository
    Review --> Repository
    Access --> Repository
  end
  Access --> OIDC["Nhà cung cấp đăng nhập"]
  Repository --> DB[("PostgreSQL")]
```

Cấu trúc đề xuất khi tạo v2, giữ nguyên thư mục `LangSkillz/` của Web Forms trong giai đoạn đối chiếu.

```text
web/
  src/routes/             trang, load, actions, endpoint cần JSON
  src/lib/ui/             trình xem và các thành phần nhập đáp án
  src/lib/contracts/      cấu trúc công khai của câu và dữ liệu nộp
  src/lib/server/
    access/               người dùng, phiên, chính sách quyền
    catalog/              môn, khóa, bài, ghi danh
    authoring/            bản nháp, kiểm tra, phát hành
    practice/             cấp câu, chấm, phản hồi, lịch sử
    review/               chọn bài tiếp theo, lý do, chỉ số
    db/                   schema, kết nối và giao dịch
  drizzle/                các phiên bản migration SQL
  tests/                  kiểm thử tích hợp và trình duyệt
```

Trong mỗi mô-đun, route xử lý HTTP, hàm nghiệp vụ quyết định và lớp truy vấn thực hiện SQL. Hàm chấm thuần nhận phiên bản câu, câu trả lời và trả kết quả. Nó không biết cookie, HTML hay kết nối DB. Không lưu người dùng hay bài đang làm trong biến toàn cục của tiến trình. Kiểm tra quyền trong thao tác máy chủ ở từng lượt đọc và ghi.

### Các thực thể và điều kiện bắt buộc

| Nhóm | Thiết kế ban đầu |
| --- | --- |
| Danh tính | `users`, `identities` duy nhất theo `(issuer, subject)`, `course_authors` và `enrollments` duy nhất theo `(user_id, course_id)` trong từng bảng. Rời khóa chuyển trạng thái ghi danh và giữ lịch sử theo chính sách lưu trữ. |
| Nội dung | `subjects`, `courses`, `lessons`, `skills`, `skill_prerequisites`. Môn dùng để phân loại. Bài có thể vận dụng nhiều kỹ năng qua các câu. Từ chối chu trình phụ thuộc lúc phát hành. |
| Câu hỏi | `items` giữ định danh lâu dài. `item_revisions` bất biến sau khi phát hành, duy nhất theo `(item_id, revision)`. Có một kỹ năng chính, kiểu câu, cấu hình hiển thị, gợi ý và lời giải riêng. `scenarios` giữ ID tình huống duy nhất theo `scenario_key`. Mỗi bản trong `scenario_revisions` cố định cấu trúc nhánh và phiên bản các câu trong một tình huống. |
| Lượt học | `runs` gắn người học với phiên bản tình huống. `presentations` ghi câu đã cấp, thời điểm, mục đích, thứ tự phương án và thời điểm mở gợi ý. `attempts` gắn duy nhất một bản nộp với một lượt cấp câu. Thử lại có lượt cấp mới. |
| Ôn tập | `reviews` lưu người học, tình huống, mốc đầu, hạn, trạng thái và lý do. Duy nhất theo `(user_id, scenario_id)` trong đợt thử, giữ tham chiếu tới bản tình huống ban đầu. Sổ lỗi là truy vấn trên lịch sử, có thể tạo lại. |

Dùng khóa ngoại và cột quan hệ cho quyền, định danh, thời gian, trạng thái và dữ liệu thường lọc. Dùng [JSONB](https://www.postgresql.org/docs/current/datatype-json.html) cho nội dung thay đổi theo kiểu câu, có `schema_version` và kiểm tra khi nhập. Không đưa đáp án vào kiểu dữ liệu trả về trước lúc nộp.

**Hai kiểu là đủ.** `choice` hỗ trợ chọn một hoặc nhiều phương án, so sánh hai tập ID sau khi kiểm tra số lượng, ID lạ và lặp. `integer` nhận số nguyên và hiển thị đơn vị cố định. Khi có môn cần số thập phân, thêm quy tắc về độ chính xác, đơn vị và sai số vào phiên bản đề. Tránh tự động chấm tự luận bằng cách so chuỗi.

### Hợp đồng tối thiểu cho một lượt làm

Các đường dẫn dưới đây là giao diện HTTP đề xuất cho luồng tương tác. Dùng [`+server.ts`](https://svelte.dev/docs/kit/routing) cho các thao tác JSON của trình luyện tập. Với một màn hình chỉ cần biểu mẫu, dùng `+page.server.ts` gọi thẳng cùng hàm nghiệp vụ. Tránh để máy chủ tự gọi HTTP đến chính mình hoặc xây hai cách nộp cho một màn hình.

| Yêu cầu | Hành vi mong đợi |
| --- | --- |
| `POST /api/v1/lessons/{id}/runs` | Kiểm tra ghi danh và bản phát hành, trả lượt học với câu đầu. Chỉ gồm ID lượt cấp, đề, kiểu, lựa chọn hoặc đơn vị. |
| `GET /api/v1/runs/{id}` | Mở lại đúng bước còn dang dở. Trả 404 khi người gọi không có quyền xem lượt này. |
| `POST /api/v1/presentations/{id}/hint` | Ghi lần mở hỗ trợ đầu tiên trên máy chủ, trả gợi ý hoặc lời giải theo bước. Khi xem lại lời giải cũ trong lượt ôn, áp dụng cùng quy tắc ghi trợ giúp. Nếu xem lời giải trước khi trả lời, ghi đã bỏ qua và loại khỏi kết quả tự giải đúng. |
| `POST /api/v1/presentations/{id}/attempts` | Nhận câu trả lời và `Idempotency-Key`. Trả kết quả, phản hồi được phép ở bước này và hành động kế tiếp. Khi sai ở câu đầu, giữ lời giải đầy đủ đến sau câu phụ hoặc khi người học bỏ qua. |
| `POST /api/v1/reviews/{id}/start` | Kiểm tra chủ sở hữu và hạn ôn. Khóa hàng lịch ôn trong giao dịch, cấp đúng một lượt hoặc trả lại lượt đang làm kể cả khi mở hai tab. |
| `GET /api/v1/today` và `GET /api/v1/mistakes` | Chỉ đọc dữ liệu của người gọi. Danh sách chỉ gồm tóm tắt và trạng thái. Muốn xem lời giải cũ trong lúc ôn phải dùng thao tác mở trợ giúp. |

Ví dụ, với ID lượt cấp đã có trên URL, phần thân chỉ cần `{"kind":"choice","ids":["j1"]}`. Máy chủ lấy danh tính từ phiên, lấy đề và đáp án từ DB. Không tin điểm, người học, thời điểm hoặc trạng thái gợi ý mà trình duyệt tự báo.

**Một giao dịch khi nộp** khóa bản ghi lượt cấp, kiểm tra quyền và trạng thái, xác nhận dữ liệu, chấm, ghi kết quả, cập nhật bước và tạo lịch ôn nếu đến mốc. Cùng người, cùng khóa chống gửi trùng, cùng yêu cầu thì trả lại kết quả cũ. Dùng lại khóa cho nội dung khác hoặc gửi một bản trả lời khác cho lượt đã nộp thì trả 409. Đáp án không hợp lệ trả 422, chưa tiêu lượt. Khóa duy nhất trong DB là lớp bảo vệ cuối khi hai tab nộp đồng thời.

**Lịch ôn ban đầu** lấy ngày của lần nộp câu đầu theo múi giờ học viên, cộng 7 ngày lịch và lưu hạn quy đổi sang UTC. Bài thử ngay không lùi hạn. Chọn câu dự phòng có cùng mục tiêu và `item_id` chưa từng cấp cho người đó. Chỉ tạo lượt cấp khi họ bắt đầu ôn. Nếu đã cấp mà chưa nộp thì tiếp tục cùng lượt. Khi không còn câu phù hợp, báo thiếu cho tác giả. Bài lặp chỉ tính là luyện. Truy vấn theo chỉ mục `(user_id, status, due_at)` khi mở Hôm nay, chưa cần hàng đợi.

## 4. Chuyển đổi theo giá trị dữ liệu

[Web.config](../LangSkillz/Web.config#L18) cấu hình catalog `LangSkillz`. [IdentityModels](../LangSkillz/Models/IdentityModels.cs#L33) lại dùng tên `DefaultConnection`. Hai tệp `.mdf` và `.ldf` trong `App_Data` mang tên thứ hai. Chưa thể xác nhận chúng chứa khóa học hay người dùng nào. Bản SQL lưu UTF-16, cần mở đúng bảng mã khi đối chiếu dòng.

**Nếu đây chỉ là đồ án và không có dữ liệu cần giữ**, tạo PostgreSQL trống, nhập [bài mẫu](vi-du/bai-giam-gia.json), dùng tài khoản thử. Đây là hướng mặc định. Có thể dành toàn bộ thời gian nhập liệu cho chất lượng bài mới.

**Nếu có dữ liệu thực**, tìm bản sao lưu catalog đúng từ môi trường cũ, xác nhận quyền sử dụng, phục hồi vào môi trường cô lập và xuất dữ liệu bằng công cụ SQL Server. Chạy thử toàn bộ trên bản sao. Giữ bảng ánh xạ duy nhất theo nguồn, tên bảng và khóa gốc. Không dùng email hoặc tên khóa như khóa chuyển đổi.

| Nguồn trong Database_LangSkillz_Script.sql | Xử lý khi nhập |
| --- | --- |
| `tbl_Students`, `tbl_Instructors`, Membership | Tạo hồ sơ chờ xác minh. Tách các trường hợp cùng email, cần xác minh trước khi gộp. Liên kết danh tính mới sau xác nhận, không chép mật khẩu, băm cũ hay cookie. |
| `tbl_Courses`, `tbl_Lessons` (346–356, 730–739) | Tra chủ sở hữu bằng ID. Chuyển HTML từ [trình soạn cũ](../LangSkillz/Instructors/AddCourses.aspx.cs#L160) thành các khối được hỗ trợ, lọc nội dung và URL, giữ nháp tới khi duyệt. |
| `tbl_Questions`, `tbl_QuizAns` (389–416) | Nhập cặp ID câu và bộ phương án. Ánh xạ A–D sang ID ổn định, giữ tập đáp án đúng. Cách ly đề thiếu đáp án, trùng ký tự, tham chiếu lựa chọn rỗng hoặc nhiều bộ chưa rõ ý nghĩa. |
| `tbl_Subscriptions` (761–769) | Đây là đường ghi danh của [mã đang có](../LangSkillz/Students/CourseDetail.aspx.cs#L43). Loại trùng cặp học viên và khóa. Báo riêng trường hợp xung đột với `tbl_Courses.student_ID`. |
| `tbl_StudentsAns` (435–459) | Đối chiếu cả `question_ID` và `quizAns_ID` từ bảng gốc. View `vw_studentResults` nối câu trả lời chỉ theo `question_ID`, có thể ghép sai khi một câu có nhiều bộ đáp án. Bỏ `VisibleIndex`. Do thiếu thời gian và phiên bản đề, lưu riêng nguồn gốc và kết quả chưa xác minh, không tạo lịch ôn từ dữ liệu này. |
| `tbl_EssayAns`, `tbl_Grades` (698–723) | Kiểm kê, lưu riêng nếu có nội dung cần bảo tồn. Chỉ chuyển thành kết quả chính thức sau khi xác minh được quy tắc tính và ý nghĩa. |

**Điều kiện chuyển hẳn** — Đếm từng bảng nguồn theo các nhóm loại trừ nhau gồm đã nhận, trùng, cách ly và chủ động bỏ có lý do. Tổng phải bằng số dòng nguồn. Chạy lại cùng bản xuất không tạo bản ghi mới. Đối chiếu mẫu theo từng học viên và môn, kiểm tra liên kết mồ côi và diễn tập phục hồi. Nếu còn người dùng đang hoạt động, thông báo thời gian bảo trì, dừng ghi bản cũ, nhập phần cuối, kiểm tra trước khi mở ghi v2. Nếu lỗi lúc này, quay lại bản cũ. Khi v2 đã nhận lượt làm mới, phải sao lưu và đối soát phần phát sinh trước mọi quyết định quay lui.

Trước khi công khai bản mới, rà soát tệp DB, log, cấu hình cá nhân đang được Git theo dõi và lịch sử liên quan. Nếu phát hiện thông tin truy cập còn hiệu lực, thu hồi và thay mới. Kiểm tra quyền tái sử dụng GIF, ảnh và thành phần thương mại. Kho hiện tại chưa cho thấy giấy phép chung ở thư mục gốc. Việc xóa hay viết lại lịch sử cần một quyết định riêng.

## 5. Điều kiện phát hành thử

- **Đăng nhập và phân quyền.** Dùng [Better Auth cho SvelteKit](https://better-auth.com/docs/integrations/svelte-kit) với [nhà cung cấp OpenID Connect](https://better-auth.com/docs/plugins/generic-oauth), Authorization Code và [PKCE](https://www.rfc-editor.org/rfc/rfc9700.html). Máy chủ quản lý phiên, cookie Secure, HttpOnly, SameSite phù hợp và bảo vệ CSRF cho thao tác ghi. Kiểm tra chủ sở hữu hoặc quyền theo từng tài nguyên. Tham chiếu OWASP về [phiên](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), [CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) và [phân quyền](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).
- **Nội dung và dữ liệu riêng.** Phân biệt dữ liệu biên soạn với phản hồi API. Giới hạn kích thước đầu vào. [Lọc HTML cũ và mã hóa đầu ra theo ngữ cảnh](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html). Nhật ký chỉ ghi ID kỹ thuật, thời gian và mã lỗi. Không ghi token, email hoặc toàn văn câu trả lời. Cho người dùng biết dữ liệu nào được lưu, thời hạn và cách yêu cầu xóa.
- **Chất lượng.** CI trên Linux chạy kiểm tra kiểu TypeScript và Svelte, [Vitest](https://vitest.dev/guide/) cho quy tắc chấm, migration từ DB rỗng, thử giao dịch song song trên PostgreSQL thật, build và [Playwright](https://playwright.dev/docs/intro) kiểm tra hành trình học. Thử bàn phím, phóng to, trình đọc màn hình và điện thoại. Phản hồi cần chữ và ký hiệu, ngoài màu sắc. Mục tiêu [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/).
- **Vận hành.** Phát hành một ảnh container chứa máy chủ cùng tệp web, PostgreSQL có backup, TLS và cấu hình bí mật ngoài repo. Gắn ID yêu cầu, theo dõi tỷ lệ nộp lỗi, thời gian phản hồi và số tình huống thiếu đề. Kiểm tra phục hồi backup trên DB tách biệt trước khi nhận dữ liệu thật. Đo chi phí dựa trên lưu lượng thử, lưu trữ và phí định danh. Không giả định cần cụm máy hay GPU.

### Ca nghiệm thu cần viết trước

| Trường hợp | Kết quả cần có |
| --- | --- |
| Chọn `j1` rồi `b1` | Nhận giải thích *by/to* trước lời giải giá áo. Bỏ qua câu Toán phụ, mở câu túi. |
| Chọn `j1`, `b2`, nhập 80 | Thấy số tiền giảm khác giá phải trả. Không gắn nhãn yếu môn. Nhập 60 ở câu túi là đúng ở bước luyện. |
| Chọn `j2` | Bỏ qua cả hai câu phụ, thử câu túi. Cả ba đường đi đều có cùng mốc ôn cho thẻ tháng. |
| Đảo thứ tự lựa chọn, câu nhiều đáp án, đáp án trống | Đúng theo tập ID. Từ chối tập rỗng, lặp, chứa ID từ câu khác. |
| Hai tab, mạng gửi lại, sửa đề sau khi làm | Một kết quả mỗi lượt cấp. Phiên bản mới không thay điểm cũ. |
| Hai tác giả có bài cùng tên, học viên mở URL người khác | Chỉ chủ thể được cấp quyền đọc hoặc sửa đúng tài nguyên. |
| Đồng hồ giả đi từ ngày 6 sang ngày 7 | Câu dự phòng chỉ mở từ ngày 7. Kết quả đúng tự làm tăng tử số một lần. Mở gợi ý hay lời giải của cùng tình huống trước khi nộp thì có trợ giúp. Chỉ mở danh sách lỗi không ảnh hưởng. Đề lặp bị loại. |
| Chạy lại nhập liệu khi có DB cũ | Không thêm bản sao, mọi dòng nguồn có kết luận đối soát. |

### Khi nhu cầu tăng

Đo trước khi tối ưu. Khi truy vấn chậm, xem kế hoạch thực thi và chỉ mục trước khi thêm cache. Khi có tác vụ kéo dài như nhập học liệu hàng loạt, tách worker có thể thử lại. Khi đối tác cần trao đổi ngân hàng câu hỏi, đánh giá [QTI](https://www.1edtech.org/standards/qti). Khi cần mở bài từ LMS của trường, đánh giá [LTI](https://www.1edtech.org/standards/lti). Chỉ tách dịch vụ khi có tải, yêu cầu cô lập hoặc nhịp triển khai riêng đã quan sát được.
