# LangSkillz - Nền Tảng Học Trực Tuyến

LangSkillz là một nền tảng e-learning trực tuyến được xây dựng để giúp học viên cải thiện và nâng cao kỹ năng ngôn ngữ của mình.

## Công nghệ sử dụng
- **Nền tảng/Framework:** ASP.NET Web Forms (C#)
- **Cơ sở dữ liệu:** Microsoft SQL Server

## Hướng dẫn chạy dự án
1. **Khởi tạo Database:** 
   Mở SQL Server Management Studio (SSMS), mở và chạy file script `Database_LangSkillz_Script.sql` nằm ở thư mục gốc để tự động tạo cơ sở dữ liệu cho dự án.
   
2. **Mở dự án:**
   Mở file solution `LangSkillz.sln` bằng phần mềm **Visual Studio**.

3. **Cấu hình kết nối:**
   Kiểm tra và cập nhật lại chuỗi kết nối (Connection String) trong file `Web.config` để đảm bảo hệ thống trỏ đúng đến database vừa tạo trên máy của bạn.

4. **Khởi chạy:**
   Nhấn **F5** hoặc nút **Start** trên Visual Studio để chạy trang web.

## Cấu trúc thư mục sơ bộ
- **`/LangSkillz/`**: Chứa toàn bộ mã nguồn của trang web.
- **`Database_LangSkillz_Script.sql`**: Chứa kịch bản khởi tạo Data.
- **`.gitignore`**: Đã được cấu hình chuẩn cho dự án sơ bộ Visual Studio.
