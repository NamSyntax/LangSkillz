# LearnSkillz

LearnSkillz là dự án học trực tuyến phát triển từ đồ án LangSkillz. Hướng đi mới là luyện tập đa môn, giúp người học hiểu nguyên nhân sai và tự kiểm tra lại bằng bài mới.

## Đề xuất v2

- [Định hướng sản phẩm và lộ trình thử nghiệm](docs/huong-di-v2.md)
- [Kiến trúc TypeScript, SvelteKit và PostgreSQL](docs/kien-truc-v2.md)
- [Bài mẫu kết hợp Toán và tiếng Anh](docs/vi-du/bai-giam-gia.json) dành cho người biên soạn, có đáp án.

Đây là thiết kế đề xuất. Mã ứng dụng hiện có vẫn là ASP.NET Web Forms, C#, .NET Framework 4.8.1, DevExpress Web 22.2.5 và SQL Server.

## Chạy phiên bản Web Forms trên Windows

1. Cài Visual Studio với bộ công cụ phát triển web, .NET Framework 4.8.1 và các thư viện DevExpress tương ứng.
2. Kiểm tra đường dẫn tệp dữ liệu trong `Database_LangSkillz_Script.sql` trước khi chạy bằng SQL Server Management Studio trên môi trường thử nghiệm. Script tạo cấu trúc cơ sở dữ liệu, chưa có nội dung khóa học mẫu.
3. Mở `LearnSkillz.sln`, khôi phục các gói NuGet và kiểm tra kết nối `LangSkillzConnectionString` trong `LangSkillz/Web.config`.
4. Kiểm tra vai trò `Students` và `Instructors` trong Membership trước khi thử đăng ký. Chạy bằng IIS Express từ Visual Studio.

Thư mục `LangSkillz/`, namespace C#, tên assembly nội bộ, DataSet và catalog SQL Server vẫn giữ tên gốc để tương thích với mã và dữ liệu cũ. Solution và project hiển thị tên **LearnSkillz**.
