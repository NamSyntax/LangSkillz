# Các phiên bản LearnSkillz

## [v2.0.0](https://github.com/NamSyntax/LearnSkillz/tree/v2.0.0)

Bản đầu tiên của LearnSkillz trên Linux. Từ một đồ án học ngôn ngữ, ứng dụng đã mở rộng thành 6 môn với 12 bài luyện tập ngắn bằng tiếng Việt.

### Dành cho người học

- Học thử ngay, đăng ký để lưu mục tiêu và tiến độ trên nhiều thiết bị.
- Nhận phản hồi theo từng lựa chọn. Câu phụ giúp phân biệt lỗi đọc đề với lỗi vận dụng kiến thức. Có thể mở lời giải khi cần.
- Gặp lại kỹ năng đã học trong một tình huống mới sau 7 ngày. Xem lịch ôn, sổ lỗi sai, chuỗi ngày học và kết quả tự giải.
- Dùng bàn phím hoặc màn hình cảm ứng. Tắt âm báo bằng nút loa hoặc giảm chuyển động qua tùy chọn hệ điều hành.

### Dành cho người soạn bài

- Tạo khóa, soạn qua biểu mẫu hoặc nhập JSON, xem trước các nhánh và lưu nháp riêng.
- Mỗi lần xuất bản tạo một phiên bản mới. Các lượt học cũ giữ nguyên đề và đáp án gắn với phiên bản lúc bắt đầu.

### Khi nâng cấp

- Đọc [cách chạy](README.md#chạy-trên-linux) và [hướng dẫn triển khai](docs/trien-khai.md). Ứng dụng dùng SvelteKit, Node.js và PostgreSQL 18. Một lần khởi động có thể tạo cơ sở dữ liệu cục bộ, áp dụng bốn migration và nạp nội dung mẫu.
- Web Forms được giữ lại để đối chiếu. V2 dùng cơ sở dữ liệu riêng và không tự chuyển dữ liệu SQL Server hay tài khoản Membership.
- Phạm vi hiện tại là một lượt ôn bằng câu mới cho mỗi bài, cùng các lượt luyện lại tự do. Cần cấu hình nhà cung cấp OIDC nếu muốn đăng nhập tổ chức. Chưa tích hợp email đặt lại mật khẩu.
